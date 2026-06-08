#reset_test_view.py
from django.http import JsonResponse, HttpResponse
from django.contrib.auth.hashers import make_password
from django.conf import settings
from authentication.models import Admin, User, Camera, CameraLog, Store  # adjust path if needed
import jwt
import uuid
import datetime
from authentication.auth_manager import AuthManager
from django.views.decorators.csrf import csrf_exempt
from authentication.jwt_utils import generate_access_token_user, generate_refresh_token_user  

auth_manager = AuthManager()
def reset_test_password(request):
    """
    Test-only endpoint to reset a test admin's or user's password.
    Only available when settings.TYPE == 'test'
    """
    if getattr(settings, "TYPE", None) != "test":
        return JsonResponse({"error": "Forbidden"}, status=403)

    email = request.GET.get("email")
    new_password = request.GET.get("newPassword")

    if not email or not new_password:
        return JsonResponse({"error": "Missing parameters"}, status=400)

    # Try admin first
    try:
        admin = Admin.objects.get(email=email)
        admin.password = make_password(new_password)
        admin.save()
        return JsonResponse({"message": "Admin password reset successful"})
    except Admin.DoesNotExist:
        pass  # not an admin, check for user

    # Try normal user
    try:
        user = User.objects.get(email=email)
        user.password = make_password(new_password)
        user.save()
        return JsonResponse({"message": "User password reset successful"})
    except User.DoesNotExist:
        return JsonResponse({"error": "No account found with that email"}, status=404)

def get_test_invite_token(request):
    email = request.GET.get('email')
    role = request.GET.get('role')
    location_name = request.GET.get('location_name')
    store_name = request.GET.get('store_name')
    issuer_email = request.GET.get('issuer_email')

    now = datetime.datetime.utcnow()
    exp = now + datetime.timedelta(hours=24)
    payload = {
        "email": email,
        "role": role,
        "location_name": location_name,
        "store_name": store_name,
        "exp": int(exp.timestamp()),
        "iss": issuer_email, 
        "jti": str(uuid.uuid4())
    }
    print("Payload for token generation:", payload)

    token = jwt.encode(payload, settings.SECRET_KEY, algorithm="HS256")
    return JsonResponse({"token": token})

def delete_test_user(request):
    """
    Deletes a test user or admin account by email.
    Only active when settings.TYPE == 'test'
    """
    if getattr(settings, "TYPE", None) != "test":
        return JsonResponse({"error": "Forbidden"}, status=403)

    email = request.GET.get("email")
    if not email:
        return JsonResponse({"error": "Missing email parameter"}, status=400)

    # Try deleting from both collections
    deleted = False
    try:
        user = User.objects.get(email=email)
        user.delete() 
        deleted = True
    except User.DoesNotExist:
        pass

    try: 
        admin = Admin.objects.get(email=email)
        admin.delete()
        deleted = True
    except Admin.DoesNotExist:
        pass

    if deleted:
        return JsonResponse({"message": f"Account '{email}' deleted successfully"})
    else:
        return JsonResponse({"error": "No user or admin found with this email"}, status=404)

def get_expired_test_invite_token(request):
    """
    Generates an already expired invite token for testing the 'expired token' flow.
    Only available in test mode.
    """
    if getattr(settings, "TYPE", None) != "test":
        return JsonResponse({"error": "Forbidden"}, status=403)

    email = request.GET.get('email')
    role = request.GET.get('role')
    location_name = request.GET.get('location_name')
    store_name = request.GET.get('store_name')
    issuer_email = request.GET.get('issuer_email')

    now = datetime.datetime.utcnow()
    exp = now - datetime.timedelta(hours=1)  # already expired

    payload = {
        "email": email,
        "role": role,
        "location_name": location_name,
        "store_name": store_name,
        "exp": int(exp.timestamp()),
        "iss": issuer_email,
        "jti": str(uuid.uuid4()),
    }

    print("Payload for expired token generation:", payload)
    token = jwt.encode(payload, settings.SECRET_KEY, algorithm="HS256")
    return JsonResponse({"token": token})

def set_test_tokens(request):
    """
    Test-only endpoint: Sets access and refresh tokens in cookies for Admin or User.
    """
    if getattr(settings, "TYPE", None) != "test":
        return JsonResponse({"error": "Forbidden"}, status=403)

    email = request.GET.get("email")
    user_type = request.GET.get("type")  # "admin" or "user"
    if not email or not user_type:
        return JsonResponse({"error": "Missing parameters (email, type)"}, status=400)

    try:
        if user_type == "admin":
            admin = Admin.objects.get(email=email)
            tokens = auth_manager.generate_tokens(admin)
            response = HttpResponse("Admin tokens stored in cookies", status=200)
            print("access token:", tokens["access"])
            print("refresh token:", tokens["refresh"])
            response.set_cookie(
                key="access_token",
                value=tokens["access"],
                httponly=True,
                secure=False,  # True only for HTTPS
                samesite="Lax",
            )
            response.set_cookie(
                key="refresh_token",
                value=tokens["refresh"],
                httponly=True,
                secure=False,
                samesite="Lax",
            )
            return response

        elif user_type == "user":
            user = User.objects.get(email=email)
            access = generate_access_token_user(user) 
            refresh = generate_refresh_token_user(user)
            response = HttpResponse("User tokens stored in cookies", status=200) 
            response.set_cookie(
                key="access_token",
                value=access,
                httponly=True,
                secure=False,
                samesite="Lax",
            )
            response.set_cookie(
                key="refresh_token",
                value=refresh,
                httponly=True,
                secure=False,
                samesite="Lax",
            )
            return response
        else:
            return JsonResponse({"error": "Invalid type value"}, status=400)

    except (Admin.DoesNotExist, User.DoesNotExist):
        return JsonResponse({"error": f"{user_type.capitalize()} not found"}, status=404)

def reset_profile(request):
    """
    Resets the profile info (first_name, last_name, phone_number)
    for a test Admin or User based on email and type.
    Example:
    /api/reset-profile/?email=test@gmail.com&type=admin&first_name=Test&last_name=Admin&phone_number=12345678
    """
    email = request.GET.get("email")
    user_type = request.GET.get("type")  # "admin" or "user"
    first_name = request.GET.get("first_name")
    last_name = request.GET.get("last_name")
    phone_number = request.GET.get("phone_number")

    if not email or not user_type:
        return JsonResponse({"error": "Missing email or type parameter"}, status=400)

    try:
        if user_type == "admin":
            admin = Admin.objects.get(email=email)
            admin.first_name = first_name
            admin.last_name = last_name
            admin.phone_number = phone_number
            admin.save()
        elif user_type == "user":
            print("Resetting user profile for:", email)
            user = User.objects.get(email=email)
            user.first_name = first_name
            user.last_name = last_name
            user.phone_number = phone_number
            user.save()
        else:
            return JsonResponse({"error": "Invalid type, must be 'admin' or 'user'"}, status=400)
    except (Admin.DoesNotExist, User.DoesNotExist):
        return JsonResponse({"error": f"{user_type.capitalize()} not found"}, status=404)

    return JsonResponse({"message": f"{user_type.capitalize()} profile reset successful"}, status=200)

@csrf_exempt
def create_test_user(request):
    """
    Test-only endpoint to create a user for Cypress testing.
    Expects: email, first_name, last_name, phone_number, password
    """
    if getattr(settings, "TYPE", None) != "test":
        return JsonResponse({"error": "Forbidden"}, status=403)

    email = request.GET.get("email")
    first_name = request.GET.get("first_name", "Test") 
    last_name = request.GET.get("last_name", "User")
    phone_number = request.GET.get("phone_number", "12345678")
    password = request.GET.get("password", "Test@123")
    role = request.GET.get("role", "Technical Manager")
    store_name = request.GET.get("store_name", "Test Store")
    location_name = request.GET.get("location_name", "Test Location")

    if not email:
        return JsonResponse({"error": "Missing email"}, status=400)

    user = User.objects.create(
        email=email,
        first_name=first_name,
        last_name=last_name,
        phone_number=phone_number,
        password=make_password(password),
        role=role,
        store_name=store_name,
        location_name=location_name)

    return JsonResponse({
        "message": "Test user created",
        "email": user.email,
        "first_name": user.first_name,
        "last_name": user.last_name,
        "phone_number": user.phone_number,
    })

def create_test_log(request):
    """
    Test-only endpoint to create a log entry.
    Only available when settings.TYPE == 'test'
    """
    if getattr(settings, "TYPE", None) != "test":
        return JsonResponse({"error": "Forbidden"}, status=403)
    user = User.objects.get(email="testTechnicalMan@example.com")
    print("user store name:", user.store_name, " location name:", user.location_name)
    print("useeer", user)
    try:
        
        user_store = Store.objects.get(
            store_name=user.store_name,
            location_name=user.location_name
        )
    except (AttributeError, Store.DoesNotExist):
        return JsonResponse({"error": "Could not determine your store. Please contact administrator."}, status=400)

    camera_ip1 = request.GET.get("camera_ip1")
    event_type1 = request.GET.get("event_type1")
    description1 = request.GET.get("description1")
    camera_ip2 = request.GET.get("camera_ip2")
    event_type2 = request.GET.get("event_type2")
    description2 = request.GET.get("description2")
    camera_ip3 = request.GET.get("camera_ip3")
    event_type3 = request.GET.get("event_type3")
    description3 = request.GET.get("description3")

    if not camera_ip1 or not event_type1 or not description1 or not camera_ip2 or not event_type2 or not description2 or not camera_ip3 or not event_type3 or not description3:
        print("missing parameters: ", camera_ip1, event_type1, description1, camera_ip2, event_type2, description2, camera_ip3, event_type3, description3)
        return JsonResponse({"error": "Missing parameters"}, status=400)

    try:
        camera = Camera.objects.get(ip_address=camera_ip1)
        log1 = CameraLog.objects.create(
            store=user_store,
            camera=camera,
            event_type=event_type1,
            description=description1,
        )
        log2 = CameraLog.objects.create(
            store=user_store,
            camera=camera,
            event_type=event_type2,
            description=description2,
        )
        log3 = CameraLog.objects.create(
            store=user_store,
            camera=camera,
            event_type=event_type3,
            description=description3,
        )
        return JsonResponse({
            "message": "Log created successfully",
            "log1_id": str(log1.id),
            "log2_id": str(log2.id),
            "log3_id": str(log3.id)
        })
    except Camera.DoesNotExist:
        return JsonResponse({"error": "Camera not found"}, status=404)


