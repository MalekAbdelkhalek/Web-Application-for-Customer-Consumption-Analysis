from rest_framework.authentication import BaseAuthentication
from rest_framework import exceptions
from .jwt_utils import decode_token,  generate_access_token, generate_access_token_user, is_token_blacklisted
from .models import Admin, User,BlacklistedToken
import jwt
from rest_framework.response import Response
from datetime import timedelta
import datetime

def refreshToken(request):
    """
    Helper function to refresh the access token using the refresh token
    """
    # Read refresh token from cookies
    refresh_token = request.COOKIES.get("refresh_token")
    
    if not refresh_token:
        raise exceptions.AuthenticationFailed("Refresh token is required")
    
    try:
        payload = decode_token(refresh_token)
        # Check if token is expired or about to expire (within 1 minute)
        exp_timestamp = payload.get('exp')
        if exp_timestamp:
                exp_time = datetime.datetime.utcfromtimestamp(exp_timestamp)
                current_time = datetime.datetime.utcnow()
                time_until_expiry = exp_time - current_time
                print("🔐 refresh Token expiration time (UTC):", exp_time)
                print("⏰ Current server time (UTC):", current_time)
                print("🕒 Time until expiration:", time_until_expiry)
        
        if payload.get("type") != "refresh":
            raise exceptions.AuthenticationFailed("Invalid token type")
        
        # Check blacklist
        if BlacklistedToken.objects.filter(token=refresh_token):
            raise exceptions.AuthenticationFailed("Token is blacklisted")
        
        # Determine user type and generate new access token
        if "admin_id" in payload:
            try:
                user = Admin.objects.get(id=payload["admin_id"])
                new_access_token = generate_access_token(user)
            except Admin.DoesNotExist:
                raise exceptions.AuthenticationFailed("Admin user not found")
        elif "user_id" in payload:
            try:
                user = User.objects.get(id=payload["user_id"])
                new_access_token = generate_access_token_user(user)
            except User.DoesNotExist:
                raise exceptions.AuthenticationFailed("User not found")
        else:
            raise exceptions.AuthenticationFailed("Token does not contain user information")
        
        return new_access_token
        
    except jwt.ExpiredSignatureError:
        print('hereee')
        raise exceptions.AuthenticationFailed("Refresh token expired")
    except jwt.InvalidTokenError:
        raise exceptions.AuthenticationFailed("Invalid refresh token")
    except Exception as e:
        raise exceptions.AuthenticationFailed(f"Token refresh failed: {str(e)}")
    
class JWTAuthentication(BaseAuthentication):
    def authenticate(self, request):
        print("=======================================")
        # Get token from cookie instead of Authorization header
        token = request.COOKIES.get("access_token")
        print("token lena: ", token)
        '''refresh_token = request.COOKIES.get("refresh_token")
        payload = decode_token(refresh_token)
        # Check if token is expired or about to expire (within 1 minute)
        exp_timestamp = payload.get('exp')
        if exp_timestamp:
                exp_time = datetime.datetime.utcfromtimestamp(exp_timestamp)
                current_time = datetime.datetime.utcnow()
                time_until_expiry = exp_time - current_time
                print("🔐 refresh Token expiration time (UTC):", exp_time)
                print("⏰ Current server time (UTC):", current_time)
                print("🕒 Time until expiration:", time_until_expiry)'''

        if token:
            print("old token: " + token)
        
        if not token:
            print('hereeeee')
            raise exceptions.AuthenticationFailed("Access token cookie missing")
        
        if is_token_blacklisted(token):
            raise exceptions.AuthenticationFailed("Token has been blacklisted")
        
        try:
            print("trying to decode token...")
            # Decode the token without verification to check expiration
            payload = decode_token(token)
            # Check if token is expired or about to expire (within 1 minute)
            print("payload:", payload)
            exp_timestamp = payload.get('exp')
            #print(exp_timestamp)
            if exp_timestamp:
                exp_time = datetime.datetime.utcfromtimestamp(exp_timestamp)
                current_time = datetime.datetime.utcnow()
                time_until_expiry = exp_time - current_time
                print("🔐 Token expiration time (UTC):", exp_time)
                print("⏰ Current server time (UTC):", current_time)
                print("🕒 Time until expiration:", time_until_expiry)
                
                # If token is expired or will expire in less than 1 minute, refresh it
                if time_until_expiry < timedelta(minutes=1):
                    print("access token 9riba youfa")
                    new_access_token = refreshToken(request)
                    #print(new_access_token)
                    
                    # Set the new access token in cookies
                    request.META['NEW_ACCESS_TOKEN'] = new_access_token
                    print("new token:   "+request.META.get('NEW_ACCESS_TOKEN'))
                    
                    # Decode the new token for authentication
                    payload = decode_token(new_access_token)
                else:
                    # Token is still valid, verify it properly
                    payload = decode_token(token)
            else:
                # Token doesn't have expiration, verify it
                payload = decode_token(token)
                
        except jwt.ExpiredSignatureError:
            # Token is expired, try to refresh it
            print("acces token expired")
            try:
                new_access_token = refreshToken(request)
                request.META['NEW_ACCESS_TOKEN'] = new_access_token
                print("new token:   "+request.META.get('NEW_ACCESS_TOKEN'))
                payload = decode_token(new_access_token)
            except exceptions.AuthenticationFailed as e:
                if "Refresh token expired" in str(e):
                    # Both tokens expired
                    response = Response(
                        {"error": "Session expired. Please log in again."},
                        status=401
                    )
                    response.delete_cookie('access_token')
                    response.delete_cookie('refresh_token')
                    raise exceptions.AuthenticationFailed("Session expired") from e
                else:
                    raise e
        except Exception as e:
            print('here')
            raise exceptions.AuthenticationFailed(f"Token invalid: {str(e)}")

        if payload.get("type") != "access":
            raise exceptions.AuthenticationFailed("Invalid token type: not an access token")

        user = None

        if "admin_id" in payload:
            try:
                user = Admin.objects.get(id=payload["admin_id"])
            except Admin.DoesNotExist:
                raise exceptions.AuthenticationFailed("Admin user not found")
        elif "user_id" in payload:
            try:
                user = User.objects.get(id=payload["user_id"])
            except User.DoesNotExist:
                raise exceptions.AuthenticationFailed("User not found")
        else:
            raise exceptions.AuthenticationFailed("Token does not contain user information")

        return (user, None)


'''class JWTAuthentication(BaseAuthentication):
    def authenticate(self, request):
        # Get token from cookie instead of Authorization header
        token = request.COOKIES.get("access_token")
        print("token lena: ", token)

        if not token:
            raise exceptions.AuthenticationFailed("Access token cookie missing")

        if is_token_blacklisted(token):
            raise exceptions.AuthenticationFailed("Token has been blacklisted")

        try:
            payload = decode_token(token)
        except Exception as e:
            raise exceptions.AuthenticationFailed(f"Token invalid or expired: {str(e)}")

        if payload.get("type") != "access":
            raise exceptions.AuthenticationFailed("Invalid token type: not an access token")

        user = None

        if "admin_id" in payload:
            try:
                user = Admin.objects.get(id=payload["admin_id"])
            except Admin.DoesNotExist:
                raise exceptions.AuthenticationFailed("Admin user not found")
        elif "user_id" in payload:
            try:
                user = User.objects.get(id=payload["user_id"])
            except User.DoesNotExist:
                raise exceptions.AuthenticationFailed("User not found")
        else:
            raise exceptions.AuthenticationFailed("Token does not contain user information")

        return (user, None)'''
