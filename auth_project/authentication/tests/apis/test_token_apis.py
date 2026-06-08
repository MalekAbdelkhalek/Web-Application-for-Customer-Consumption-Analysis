# authentication/tests/apis/test_tokens_apis.py
from authentication.tests.base import MongoTestCase
from rest_framework.test import APIClient
from authentication.models import Admin, User, BlacklistedToken
from authentication.jwt_utils import generate_access_token, generate_refresh_token, generate_access_token_user, generate_refresh_token_user

class TestTokenApis(MongoTestCase):
    def setUp(self):
        self.client = APIClient()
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
            phone_number="123456789",
            role="Technical Manager",
            location_name="Store A",
            store_name="Lac 1"
        )

        self.admin_refresh = generate_refresh_token(self.admin)
        self.user_refresh = generate_refresh_token_user(self.user)
        self.admin_access = generate_access_token(self.admin)
        self.user_access = generate_access_token_user(self.user)

    def test_refresh_token_admin(self):
        self.client.force_authenticate(user=self.admin)
        self.client.cookies["refresh_token"] = self.admin_refresh
        response = self.client.post("/api/token/refresh/")
        self.assertEqual(response.status_code, 200)
        self.assertIn("access_token", response.cookies)

    def authenticate(self):
            self.client.force_authenticate(user=self.user)
    def test_refresh_token_user(self):
        self.authenticate()
        self.client.cookies["refresh_token"] = self.user_refresh
        response = self.client.post("/api/token/refresh/")
        self.assertEqual(response.status_code, 200)
        self.assertIn("access_token", response.cookies)

    def test_refresh_token_blacklisted(self):
        self.authenticate()
        BlacklistedToken.objects.create(token=self.user_refresh)
        self.client.cookies["refresh_token"] = self.user_refresh
        response = self.client.post("/api/token/refresh/")
        self.assertEqual(response.status_code, 401)

    def test_refresh_token_missing(self):
        self.authenticate()
        response = self.client.post("/api/token/refresh/")
        self.assertEqual(response.status_code, 400)

    def test_logout_success(self):
        self.authenticate()
        self.client.cookies["access_token"] = self.user_access
        self.client.cookies["refresh_token"] = self.user_refresh
        response = self.client.post("/api/logout/")
        self.assertEqual(response.status_code, 200)

    def test_logout_missing_tokens(self):
        self.authenticate()
        response = self.client.post("/api/logout/")
        self.assertEqual(response.status_code, 400)
