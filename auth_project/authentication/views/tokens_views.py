from rest_framework.views import APIView
from rest_framework.response import Response
from authentication.auth_manager import AuthManager
from authentication.authentication import JWTAuthentication
from authentication.jwt_utils import decode_token, generate_access_token, generate_access_token_user
from rest_framework.response import Response
from authentication.models import Admin, BlacklistedToken, User
from rest_framework import exceptions
auth_manager = AuthManager()  # Singleton instance used across views


class RefreshTokenView(APIView):
    authentication_classes = [JWTAuthentication]  # This will check access token from headers if needed, you might want to customize

    def post(self, request):
        # Read refresh token from cookies
        refresh_token = request.COOKIES.get("refresh_token")

        if not refresh_token:
            return Response({"error": "Refresh token is required."}, status=400)

        try:
            payload = decode_token(refresh_token)
            print(payload)

            if payload.get("type") != "refresh":
                return Response({"error": "Invalid token type."}, status=400)

            # Determine user type
            if "admin_id" in payload:
                try:
                    user = Admin.objects.get(id=payload["admin_id"])
                    new_access = generate_access_token(user)
                except Admin.DoesNotExist:
                    raise exceptions.AuthenticationFailed("Admin user not found")
            elif "user_id" in payload:
                try:
                    user = User.objects.get(id=payload["user_id"])
                    new_access = generate_access_token_user(user)
                except User.DoesNotExist:
                    raise exceptions.AuthenticationFailed("User not found")

            # Check blacklist
            if BlacklistedToken.objects(token=refresh_token).first():
                return Response({"error": "Token is blacklisted."}, status=401)

            # Set new access token as HttpOnly cookie
            response = Response({"message": "Access token refreshed"}, status=200)
            response.set_cookie(
                key='access_token',
                value=new_access,
                httponly=True,
                secure=True,  # Set True in production with HTTPS
                samesite='None',
            )
            return response

        except Exception as e:
            return Response({"Refresh Token invalid or expired:": str(e)}, status=401)


class ProtectedTestView(APIView):
    authentication_classes = [JWTAuthentication]

    def get(self, request):
        return Response({"message": "You are authenticated!"})


class LogoutView(APIView):
    authentication_classes = [JWTAuthentication]

    def post(self, request):
        # Read tokens from cookies
        refresh_token = request.COOKIES.get("refresh_token")
        access_token = request.COOKIES.get("access_token")

        if not access_token or not refresh_token:
            return Response({"error": "Access and refresh tokens required."}, status=400)

        try:
            if not isinstance(request.user, Admin):
                user = request.user
                email = user.email
                role = user.role
                response = Response({
                "message": "Successfully logged out.",
                "email": email,
                "role": role
            }, status=200)
            auth_manager.validate_token(access_token, verify_exp=False)
            auth_manager.validate_token(refresh_token, expected_type="refresh", verify_exp=False)

            auth_manager.blacklist_token(access_token)
            auth_manager.blacklist_token(refresh_token)

            # Include email and role in the response
            response = Response({
                "message": "Successfully logged out.",
            }, status=200)

            # Delete the cookies on logout
            response.delete_cookie(
                'access_token',
                path='/',
                samesite='None',
            )
            response.delete_cookie(
                'refresh_token',
                path='/',
                samesite='None',
            )


            return response

        except Exception as e:
            return Response({"error": str(e)}, status=400)

