import jwt
from datetime import datetime, timedelta, timezone
import uuid
from django.conf import settings
from .models import BlacklistedToken
import datetime
from django.conf import settings


ALGORITHM = "HS256"
ACCESS_TOKEN_LIFETIME = settings.SIMPLE_JWT["ACCESS_TOKEN_LIFETIME"]
REFRESH_TOKEN_LIFETIME = settings.SIMPLE_JWT["REFRESH_TOKEN_LIFETIME"]
def generate_access_token(admin):
    exp_time = datetime.datetime.now(datetime.timezone.utc) + ACCESS_TOKEN_LIFETIME
    #print("🕒 Access token expires at (UTC):", exp_time)

    payload = {
        "admin_id": str(admin.id),
        "email": admin.email,
        "exp": exp_time,
        "type": "access",
        "role": "admin"
    }
    return jwt.encode(payload, settings.SECRET_KEY, algorithm=ALGORITHM)


def generate_refresh_token(admin):
    exp_time = datetime.datetime.now(datetime.timezone.utc) + REFRESH_TOKEN_LIFETIME
    #print("🕒 Refresh token expires at (UTC):", exp_time)

    payload = {
        "admin_id": str(admin.id),
        "exp": exp_time,
        "type": "refresh"
    }
    return jwt.encode(payload, settings.SECRET_KEY, algorithm=ALGORITHM)


import datetime
import jwt

def decode_token(token, verify_exp=True):
    # Decode the token without verifying expiration first, so we can access `exp` safely
    unverified_payload = jwt.decode(
        token,
        settings.SECRET_KEY,
        algorithms=[ALGORITHM],
        options={"verify_exp": False}  # temporarily ignore expiration check
    )

    exp_timestamp = unverified_payload.get("exp")
    if exp_timestamp:
        exp_time = datetime.datetime.utcfromtimestamp(exp_timestamp)
        current_time = datetime.datetime.utcnow()
        '''print("🔐 Token expiration time (UTC):", exp_time)
        print("⏰ Current server time (UTC):", current_time)
        print("🕒 Time until expiration:", exp_time - current_time)'''

    # Now decode with expiration verification (if enabled)
    return jwt.decode(
        token,
        settings.SECRET_KEY,
        algorithms=[ALGORITHM],
        options={"verify_exp": verify_exp}
    )


def is_token_blacklisted(token: str) -> bool:
    return BlacklistedToken.objects(token=token).first() is not None
 
def generate_invite_token(email, role, location_name, store_name, issuer_email):
    now = datetime.datetime.utcnow()
    exp = now + datetime.timedelta(hours=24)  # Max 24h validity

    payload = {
        "email": email,
        "role": role,
        "location_name": location_name,
        "store_name": store_name,
        "exp": int(exp.timestamp()),
        "iss": issuer_email,
        "jti": str(uuid.uuid4())
    }

    token = jwt.encode(payload, settings.SECRET_KEY, algorithm="HS256")
    return token

def extract_invite_token(data):
    token = data.get("invite_token")
    if not token:
        raise Exception("Invite token missing")

    try:
        payload = jwt.decode(token, settings.SECRET_KEY, algorithms=["HS256"])
        return {
            "email": payload["email"],
            "role": payload["role"],
            "location_name": payload.get("location_name"),
            "store_name": payload.get("store_name"),
        }
    except jwt.ExpiredSignatureError:
        raise Exception("Invite token expired")
    except jwt.InvalidTokenError as e:
        raise Exception(f"Invalid token: {str(e)}")
    
def generate_access_token_user(user):    
    exp_time = datetime.datetime.now(datetime.timezone.utc) + ACCESS_TOKEN_LIFETIME
    payload = {
        "user_id": str(user.id),
        "role": user.role,
        "email": user.email,
        "type": "access",
        "exp": exp_time
    }
    return jwt.encode(payload, settings.SECRET_KEY, algorithm="HS256")

def generate_refresh_token_user(user):
    exp_time = datetime.datetime.now(datetime.timezone.utc) + REFRESH_TOKEN_LIFETIME
    payload = {
        "user_id": str(user.id),
        "type": "refresh",
        "exp": exp_time
    }
    return jwt.encode(payload, settings.SECRET_KEY, algorithm="HS256")

def decode_invite_token(token):
    return jwt.decode(token, settings.SECRET_KEY, algorithms=["HS256"])



