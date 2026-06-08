from django.http import HttpResponse
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from authentication.models import User, VerificationCode, Store
from authentication.email_utils import send_verification_email, generate_code
from authentication.jwt_utils import decode_invite_token, generate_access_token_user, generate_refresh_token_user  
import random
from django.contrib.auth.hashers import make_password, check_password

class SignupRequestView(APIView):
    authentication_classes = []  # ⛔ No JWT authentication required
    permission_classes = []  
    def post(self, request):
        invite_token = request.data.get("invite_token")
        try:
            payload = decode_invite_token(invite_token)
            email = payload["email"]
            if User.objects.filter(email=email):
                return Response({"error": "User with this email already exists"}, status=400)
            # generate 6-digit code
            code = code = generate_code()

            VerificationCode.objects(email=email, purpose="signup").delete()  # delete old

            # send by email
            send_verification_email(email, code, "signup")
            VerificationCode(email=email, code=code, purpose="signup").save()

            return Response({"message": "Verification code sent."}, status=200)
        except Exception as e:
            return Response({"error": "Invalid invite token"}, status=400)

class SignupVerifyView(APIView):
    authentication_classes = []  # ⛔ No JWT authentication required
    permission_classes = [] 
    def post(self, request):
        print(request.data)
        invite_token = request.data.get("invite_token")
        code = request.data.get("code")
        first_name = request.data.get("first_name")
        last_name = request.data.get("last_name")
        phone = request.data.get("phone_number")
        password = request.data.get("password")
        print("hello1")


        try:
            payload = decode_invite_token(invite_token)
            email = payload["email"]
            role = payload["role"]
            user_location_name = payload["location_name"]
            user_store_name= payload["store_name"] 
            code = request.data.get("code", "").strip()
            print(user_location_name)
            print(user_store_name)
            try:
                store = Store.objects.get(
                    store_name=user_store_name,
                    location_name=user_location_name
                )
            except Store.DoesNotExist:
                print("hello2")
                return Response({
                    "message": "Store not found for your account",
                    "error": "store_not_found",
                    "details": f"Store: {user.store_name}, Location: {user.location_name}"
                }, status=status.HTTP_404_NOT_FOUND)

            print(email)
            print(code)
            verification = VerificationCode.objects(email=email, code=code, purpose="signup").first()
            if not verification:
                return Response({"error": "Invalid code."}, status=400)
            if verification.is_expired():
                return Response({"error": "Code expired."}, status=400)
            if verification:
                # delete used code
                verification.delete()
                # create user
                user = User(
                    store= store,
                    email=email,
                    first_name=first_name,
                    last_name=last_name,
                    phone_number=phone,
                    role=role,
                    location_name=user_location_name,
                    store_name=user_store_name,
                    password=make_password(password),
                )
                user.save()
                print('user saved')
                # tokens
                access = generate_access_token_user(user)
                refresh = generate_refresh_token_user(user)                
                response = Response({"message": "Signup successful"}, status=200)
                
                response.set_cookie(
                    key='access_token',
                    value=access,
                    httponly=True,
                    secure=True,           # False for localhost, True for HTTPS
                    samesite='None',        # 'None' needed for cross-site requests
                )
                response.set_cookie(
                    key='refresh_token',
                    value=refresh,
                    httponly=True,
                    secure=True,
                    samesite='None',
                )
                print("wselna lena")
                return response

        except Exception as e:
            return Response({"error": str(e)}, status=400)

class LoginRequestView(APIView):
    authentication_classes = []  # ⛔ No JWT authentication required
    permission_classes = [] 
    def post(self, request):
        print(request.data)
        invite_token = request.data.get("invite_token")
        password = request.data.get("password")

        if not invite_token or not password:
            return Response({"error": "Password is required."}, status=400)

        try:
            payload = decode_invite_token(invite_token)
            email = payload.get("email") 
            role = payload.get("role")

            if not email or not role:
                return Response({"error": "Invalid invite token."}, status=401) 

        except Exception as e:
            return Response({"error": f"Invalid token: {str(e)}"}, status=401)

        user = User.objects(email=email).first()
        if not user or not check_password(password, user.password):
            return Response({"error": "Invalid credentials"}, status=401)

        # Remove old verification codes for login
        VerificationCode.objects(email=email, purpose="login").delete()

        # Generate a new code
        code = generate_code()
        VerificationCode(email=email, code=code, purpose="login").save()

        # Send email with the verification code
        send_verification_email(email, code,"login")

        return Response({"message": "Verification code sent to your email."}, status=200)



class LoginVerifyView(APIView):
    authentication_classes = []  # ⛔ No JWT authentication required
    permission_classes = [] 
    def post(self, request):
        email = request.data.get("email")
        code = request.data.get("code")

        if not email or not code:
            return Response({"error": "Email and code are required"}, status=400)

        try:
            verification = VerificationCode.objects.get(email=email, code=code, purpose="login")
        except VerificationCode.DoesNotExist:
            return Response({"error": "Invalid code."}, status=400)

        if verification.is_expired():
            return Response({"error": "Code expired."}, status=400)

        user = User.objects(email=email).first()
        if not user:
            return Response({"error": "User not found"}, status=404)

        # Delete used code
        verification.delete()

        access = generate_access_token_user(user)
        refresh = generate_refresh_token_user(user)

        response = HttpResponse({"Login successful"}, status=200)
                
                # Set access token cookie
        response.set_cookie(
            key='access_token',
            value=access,
            httponly=True,
            secure=True,           # False for localhost, True for HTTPS
            samesite='None',        # 'None' needed for cross-site requests
        )
        response.set_cookie(
            key='refresh_token',
            value=refresh,
            httponly=True,
            secure=True,
            samesite='None',
        )
        return response