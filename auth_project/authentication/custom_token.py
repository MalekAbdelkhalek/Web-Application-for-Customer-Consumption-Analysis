from rest_framework_simplejwt.tokens import RefreshToken
from authentication.models import Admin

class CustomRefreshToken(RefreshToken):
    @property
    def user(self):
        user_id = self.payload.get("user_id")
        try:
            return Admin.objects.get(id=user_id)
        except Admin.DoesNotExist:
            return None
