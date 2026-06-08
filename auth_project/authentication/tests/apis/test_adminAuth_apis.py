# authentication/tests/apis/test_adminAuth_apis.py
from rest_framework.test import APITestCase, APIClient
from authentication.tests.base import MongoTestCase
from authentication.models import Admin, VerificationCode
from unittest.mock import patch
from django.contrib.auth.hashers import make_password

class AdminAuthAPITestCase(MongoTestCase, APITestCase):
    def setUp(self):
        # Use APIClient explicitly
        self.client = APIClient()

        self.email = "admin@example.com"
        self.password = "hashedpassword"

        # Ensure no authentication/permissions issues
        self.admin = Admin(
            email=self.email,
            first_name="Admin",
            last_name="User",
            password=make_password("hashedpassword"),  # hash it properly
            phone_number="1234567890",
            profession="Manager"
        )
        self.admin.save()

    @patch("authentication.views.adminAuth_views.send_verification_email_admin")
    def test_signup_request_api(self, mock_send):
        """Test successful signup request (verification code sent)"""
        url = "/api/admin/signup/request/"
        data = {"email": "newadmin@example.com"}
        response = self.client.post(url, data, format='json')
        print("Signup request status:", response.status_code)
        self.assertEqual(response.status_code, 200)
        self.assertIn("Verification code sent", str(response.data))

    def test_signup_request_missing_email(self):
        """Test signup request with missing email"""
        url = "/api/admin/signup/request/"
        response = self.client.post(url, {}, format='json')
        print("Signup missing email status:", response.status_code)
        self.assertEqual(response.status_code, 400)

    @patch("authentication.views.adminAuth_views.send_verification_email_admin")
    def test_login_request_api(self, mock_send):
        """Test login request (verification code sent)"""
        url = "/api/admin/login/request/"
        data = {"email": self.email, "password": self.password}
        response = self.client.post(url, data, format='json')
        print("Login request status:", response.status_code)
        self.assertEqual(response.status_code, 200)
        self.assertTrue(VerificationCode.objects(email=self.email, purpose="login"))

    def test_verify_login_code_invalid(self):
        """Test login verification with invalid code"""
        url = "/api/admin/login/verify/"
        data = {"email": self.email, "code": "000000"}  # non-existent code
        response = self.client.post(url, data, format='json')
        print("Verify invalid code status:", response.status_code)
        self.assertEqual(response.status_code, 400)
