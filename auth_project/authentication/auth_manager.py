from .jwt_utils import generate_access_token, generate_refresh_token, decode_token, is_token_blacklisted
from .models import BlacklistedToken, Admin

class AuthManager:
    _instance = None

    def __new__(cls):
        if cls._instance is None:
            cls._instance = super(AuthManager, cls).__new__(cls)
        return cls._instance

    def generate_tokens(self, admin):
        return {
            "access": generate_access_token(admin),
            "refresh": generate_refresh_token(admin)
        }

    def validate_token(self, token, expected_type="access", verify_exp=True):
        payload = decode_token(token, verify_exp=verify_exp)
        if payload.get("type") != expected_type:
            raise ValueError("Invalid token type")
        if is_token_blacklisted(token):
            raise ValueError("Token is blacklisted")
        return payload

    def blacklist_token(self, token):
        if not is_token_blacklisted(token):
            BlacklistedToken(token=token).save()

    def get_admin_by_payload(self, payload):
        return Admin.objects.get(id=payload["admin_id"])
