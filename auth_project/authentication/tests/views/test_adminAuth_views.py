# authentication/tests/views/test_adminAuth_views.py
from django.test import TestCase
from authentication.tests.base import MongoTestCase
from authentication.views.adminAuth_views import AdminSignupRequestView, AdminSignupVerifyView, LoginRequestAView, VerifyLoginCodeView
from authentication.models import Admin, VerificationCode
from rest_framework.test import APIRequestFactory
from unittest.mock import patch
import datetime

class AdminAuthViewsTestCase(MongoTestCase):
    def setUp(self):
        self.factory = APIRequestFactory()
        self.email = "admin@example.com"
        self.admin = Admin(
            email=self.email,
            first_name="Admin",
            last_name="User",
            password="hashedpassword",
            phone_number="1234567890",
            profession="Manager"
        )
        self.admin.save()

    @patch("authentication.views.adminAuth_views.send_verification_email_admin")
    def test_signup_request_success(self, mock_send):
        request = self.factory.post("/admin/signup/request/", {"email": "newadmin@example.com"})
        response = AdminSignupRequestView.as_view()(request)
        self.assertEqual(response.status_code, 200)
        self.assertTrue(VerificationCode.objects(email="newadmin@example.com", purpose="signup"))

    def test_signup_request_existing_email(self):
        request = self.factory.post("/admin/signup/request/", {"email": self.email})
        response = AdminSignupRequestView.as_view()(request)
        self.assertEqual(response.status_code, 400)

    @patch("authentication.views.adminAuth_views.send_verification_email_admin")
    def test_signup_verify_success(self, mock_send):
        code = "123456"
        VerificationCode(email="verify@example.com", code=code, purpose="signup").save()
        data = {
            "email": "verify@example.com",
            "code": code,
            "first_name": "John",
            "last_name": "Doe",
            "phone_number": "111222333",
            "password": "mypassword",
            "profession": "Manager"
        }
        request = self.factory.post("/admin/signup/verify/", data)
        response = AdminSignupVerifyView.as_view()(request)
        self.assertEqual(response.status_code, 200)
        self.assertFalse(VerificationCode.objects(email="verify@example.com"))

    def test_signup_verify_invalid_code(self):
        VerificationCode(email="fail@example.com", code="999999", purpose="signup").save()
        data = {
            "email": "fail@example.com",
            "code": "000000",  # wrong code
            "first_name": "John",
            "last_name": "Doe",
            "phone_number": "111222333",
            "password": "mypassword",
            "profession": "Manager"
        }
        request = self.factory.post("/admin/signup/verify/", data)
        response = AdminSignupVerifyView.as_view()(request)
        self.assertEqual(response.status_code, 400)
        self.assertIn("Invalid code", str(response.data))

    def test_signup_verify_expired_code(self):
        code_obj = VerificationCode(email="expire@example.com", code="123123", purpose="signup")
        code_obj.created_at = datetime.datetime(2000, 1, 1)  # expired
        code_obj.save()
        data = {
            "email": "expire@example.com",
            "code": "123123",
            "first_name": "John",
            "last_name": "Doe",
            "phone_number": "111222333",
            "password": "mypassword",
            "profession": "Manager"
        }
        request = self.factory.post("/admin/signup/verify/", data)
        response = AdminSignupVerifyView.as_view()(request)
        self.assertEqual(response.status_code, 400)
        self.assertIn("Code expired", str(response.data))

    def test_login_request_invalid_credentials(self):
        request = self.factory.post("/admin/login/request/", {"email": "unknown@example.com", "password": "pass"})
        response = LoginRequestAView.as_view()(request)
        self.assertEqual(response.status_code, 400)

