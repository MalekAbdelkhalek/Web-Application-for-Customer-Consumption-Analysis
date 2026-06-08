# authentication/tests/views/test_tokens_views.py
from authentication.tests.base import MongoTestCase
from rest_framework.test import APIRequestFactory, force_authenticate
from authentication.views.tokens_views import RefreshTokenView, LogoutView
from authentication.models import Admin, User, BlacklistedToken
from authentication.jwt_utils import generate_access_token, generate_refresh_token, generate_access_token_user, generate_refresh_token_user
from authentication.auth_manager import AuthManager

auth_manager = AuthManager()

class TestTokenViews(MongoTestCase):
    def setUp(self):
        self.factory = APIRequestFactory()
        self.admin = Admin.objects.create(
            email="admin@example.com",
            password="adminpass",
            first_name="Alice",
            last_name="Admin",
            profession="Admin",
            phone_number="123456789"
        )
        self.user = User.objects.create(
            email="user@example.com",
            password="userpass",
            first_name="Bob",
            last_name="User",
            role="Technical Manager",
            location_name="Store A",
            phone_number="123456789",
            store_name="Lac 1"
        )

        self.admin_refresh = generate_refresh_token(self.admin)
        self.user_refresh = generate_refresh_token_user(self.user)

    def test_refresh_token_admin_success(self):
        request = self.factory.post("/token/refresh/")
        request.COOKIES["refresh_token"] = self.admin_refresh
        force_authenticate(request, user=self.admin)
        response = RefreshTokenView.as_view()(request)
        self.assertEqual(response.status_code, 200)
        self.assertIn("access_token", response.cookies)

    def test_refresh_token_user_success(self):
        request = self.factory.post("/token/refresh/")
        request.COOKIES["refresh_token"] = self.user_refresh
        force_authenticate(request, user=self.user)
        response = RefreshTokenView.as_view()(request)
        self.assertEqual(response.status_code, 200)
        self.assertIn("access_token", response.cookies)

    def test_refresh_token_missing(self):
        request = self.factory.post("/token/refresh/")
        response = RefreshTokenView.as_view()(request)
        self.assertEqual(response.status_code, 403)

    def test_refresh_token_blacklisted(self):
        # Blacklist the token
        BlacklistedToken.objects.create(token=self.user_refresh)
        request = self.factory.post("/token/refresh/")
        request.COOKIES["refresh_token"] = self.user_refresh
        force_authenticate(request, user=self.user)
        response = RefreshTokenView.as_view()(request)
        self.assertEqual(response.status_code, 401)

    def test_logout_success(self):
        access_token = generate_access_token_user(self.user)
        refresh_token = self.user_refresh
        request = self.factory.post("/logout/")
        request.COOKIES["access_token"] = access_token
        request.COOKIES["refresh_token"] = refresh_token
        force_authenticate(request, user=self.user)
        response = LogoutView.as_view()(request)
        self.assertEqual(response.status_code, 200)

    def test_logout_missing_tokens(self):
        request = self.factory.post("/logout/")
        force_authenticate(request, user=self.user)
        response = LogoutView.as_view()(request)
        self.assertEqual(response.status_code, 400)
