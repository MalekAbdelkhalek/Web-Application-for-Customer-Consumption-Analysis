from django.http import HttpResponse
from rest_framework.views import APIView
from rest_framework.response import Response
from authentication.serializers import AdminLoginSerializer
from authentication.auth_manager import AuthManager
from authentication.models import VerificationCode
from authentication.email_utils import send_verification_email_admin, generate_code  # You'll create this
import random
from authentication.serializers import VerifyCodeSerializer
from authentication.models import Admin
from django.contrib.auth.hashers import make_password
from rest_framework import status


auth_manager = AuthManager()  # Singleton instance used across views

class AdminSignupRequestView(APIView):
    authentication_classes = []
    def post(self, request):
        data = request.data
        email = data.get("email")

        if not email:
            return Response({"error": "Email is required"}, status=400)
        # ✅ Check if admin already exists
        if Admin.objects.filter(email=email):
            return Response({"error": "Admin with this email already exists"}, status=400)

        # Delete old codes
        VerificationCode.objects(email=email, purpose="signup").delete()

        code = generate_code()
        VerificationCode(email=email, code=code, purpose="signup").save()

        try:
            send_verification_email_admin(email, code, purpose="signup")
            return Response({"message": "Verification code sent"}, status=200)
        except Exception as e:
            return Response({"error": str(e)}, status=500)

class AdminSignupVerifyView(APIView):
    authentication_classes = []
    def post(self, request):
        data = request.data
        print(data)
        email = data.get("email")
        code = data.get("code")
        first_name = data.get("first_name")
        last_name = data.get("last_name")
        phone_number = data.get("phone_number")
        password = data.get("password") 
        profession = data.get("profession")
        photo = request.FILES.get("photo")
        if not all([email, phone_number, code, first_name, last_name, password]):
            return Response({"error": "Missing required fields"}, status=400)
        try:
            verification = VerificationCode.objects.get(
                email=email, code=code, purpose="signup"
            )
        except VerificationCode.DoesNotExist:
            return Response({"error": "Invalid code."}, status=400)

        if verification.is_expired():
            verification.delete()
            return Response({"error": "Code expired."}, status=400)

        if Admin.objects(email=email).first():
            return Response({"error": "Admin with this email already exists"}, status=400)

        hashed_password = make_password(password)

        admin = Admin(
            email=email,
            password=hashed_password,
            first_name=first_name,
            last_name=last_name,
            profession=profession,
            phone_number=phone_number,
            photo=photo
        )
        admin.save()

        verification.delete()

        tokens = auth_manager.generate_tokens(admin)
        # Create response with cookies
        response = HttpResponse({"Login successful"}, status=200)
                
                # Set access token cookie
        response.set_cookie(
            key='access_token',
            value=tokens["access"],
            httponly=True,
            secure=True,           # False for localhost, True for HTTPS
            samesite='None',        # 'None' needed for cross-site requests
        )
        response.set_cookie(
            key='refresh_token',
            value=tokens["refresh"],
            httponly=True,
            secure=True,
            samesite='None',
        )
        return response

class LoginRequestAView(APIView):
    def post(self, request):
        serializer = AdminLoginSerializer(data=request.data)
        if serializer.is_valid():
            email = serializer.validated_data["email"]
            password = serializer.validated_data["password"]
            print("EMAIL:", email)
            print("PASSWORD:", password)
            # ✅ Print all admins
            all_admins = Admin.objects.all()
            print("---- All Admins ----")
            for adm in all_admins:
                print(f"ID: {adm.id}, Email: {adm.email}, Name: {getattr(adm, 'name', 'N/A')}")

            try: 
                admin = Admin.objects.get(email=email)
            except Admin.DoesNotExist:
                return Response({"error": "Invalid credentials"}, status=400)

            if not admin.check_password(password):
                return Response({"error": "Invalid credentials"}, status=400)

            # Delete old codes
            VerificationCode.objects(email=email, purpose="login").delete()

            code = generate_code()
            VerificationCode(email=email, code=code, purpose="login").save()
            send_verification_email_admin(admin.email, code, "login")

            return Response({"message": "Verification code sent to your email."}, status=200)

        return Response(serializer.errors, status=400)


class VerifyLoginCodeView(APIView):
    def post(self, request):
        print(request.data)
        serializer = VerifyCodeSerializer(data=request.data)
        print(serializer)
        if serializer.is_valid():
            admin = serializer.validated_data["admin"]

            # Generate tokens
            tokens = AuthManager().generate_tokens(admin)
            if tokens:
                # Delete the verification code (used)
                VerificationCode.objects(email=admin.email).delete()

                # Create response with cookies
                response = HttpResponse({"Login successful"}, status=200)
                
                # Set access token cookie
                response.set_cookie(
                    key='access_token',
                    value=tokens["access"],
                    httponly=True,
                    secure=True,           # False for localhost, True for HTTPS
                    samesite='None',        # 'None' needed for cross-site requests
                )
                response.set_cookie(
                    key='refresh_token',
                    value=tokens["refresh"],
                    httponly=True,
                    secure=True,
                    samesite='None',
                )

                return response

        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
    
GOOGLE_TOKEN_INFO_URL = "https://oauth2.googleapis.com/tokeninfo"

'''class GoogleLoginView(APIView):
    def post(self, request):
        token = request.data.get("token")

        if not token:
            return Response({"error": "Token is required"}, status=400)

        # 1. Verify token with Google
        response = requests.get(GOOGLE_TOKEN_INFO_URL, params={"id_token": token})
        if response.status_code != 200:
            return Response({"error": "Invalid Google token"}, status=401)

        payload = response.json()
        email = payload.get("email")

        if not email:
            return Response({"error": "Email not found in Google payload"}, status=400)

        # 2. Find or create the admin
        admin = Admin.objects(email=email).first()
        if not admin:
            admin = Admin(email=email)
            admin.set_password("")  # optional: random password
            admin.save()

        # 3. Return your app's JWT tokens
        tokens = AuthManager().generate_tokens(admin)
        return Response(tokens, status=200)'''
        
class AdminLoginView(APIView):
    def post(self, request):
        print("DATA:", request.data)       # for JSON
        print("POST:", request.POST)       # for form-data
        serializer = AdminLoginSerializer(data=request.data)
        if serializer.is_valid():
            admin = serializer.validated_data['admin']  # we’ll fix this in the serializer below
            tokens = auth_manager.generate_tokens(admin)
            return Response(tokens, status=status.HTTP_200_OK)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)