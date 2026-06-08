from rest_framework.views import APIView
from rest_framework.response import Response
from authentication.authentication import JWTAuthentication
from authentication.models import User, VerificationCode
from authentication.email_utils import send_verification_email_admin, generate_code, send_verification_email
from authentication.serializers import ChangePasswordSerializer
from authentication.models import Admin

class ChangePasswordView(APIView):
    authentication_classes = [JWTAuthentication]

    def post(self, request):
        user = request.user  

        serializer = ChangePasswordSerializer(data=request.data, context={"user": user})
        if serializer.is_valid():
            new_password = serializer.validated_data["new_password"]
            user.set_password(new_password)
            user.save()
            return Response({"message": "Password updated successfully."}, status=200)

        return Response(serializer.errors, status=400)

class ForgotPasswordRequestView(APIView):
    def post(self, request):
        email = request.data.get("email")
        if not email:
            return Response({"error": "Email is required."}, status=400)

        user = Admin.objects(email=email).first() or User.objects(email=email).first()
        if not user:
            return Response({"error": "User with this email does not exist"}, status=404)

        code = generate_code()
        VerificationCode.objects(email=email, purpose="forgot_password").delete()
        VerificationCode(email=email, code=code, purpose="forgot_password").save()

        if isinstance(user, Admin):
            send_verification_email_admin(email,code,"forgot_password")
        if isinstance(user, User):
            send_verification_email(email,code,"forgot_password")

        return Response({"message": "Verification code sent to email."}, status=200)

class ForgotPasswordVerifyCodeView(APIView):
    def post(self, request):
        email = request.data.get("email")
        code = request.data.get("code")

        print(request.data)

        if not all([email, code]):
            return Response({"error": "Email and code are required."}, status=400)

        try:
            verification = VerificationCode.objects.get(
                email=email, code=code, purpose="forgot_password"
            )
            if verification.is_expired():
                verification.delete()
                return Response({"error": "Code expired."}, status=400)
        except VerificationCode.DoesNotExist:
            return Response({"error": "Invalid code."}, status=400)

        # Delete the verification code to mark it as verified
        verification.delete()

        return Response({"message": "Code verified successfully. You may now change your password."}, status=200)
    
class ForgotPasswordChangeView(APIView):
    def post(self, request):
        email = request.data.get("email")
        new_password = request.data.get("new_password")

        if not all([email, new_password]):
            return Response({"error": "Email and new password are required."}, status=400)

        # Since the code is deleted after verification, we just check that it's gone
        existing_verification = VerificationCode.objects(email=email, purpose="forgot_password").first()
        if existing_verification:
            return Response({"error": "You must verify your code before changing your password."}, status=403)

        user = Admin.objects(email=email).first() or User.objects(email=email).first()
        if not user:
            return Response({"error": "User not found."}, status=404)

        user.set_password(new_password)
        user.save()

        return Response({"message": "Password updated successfully."}, status=200)
