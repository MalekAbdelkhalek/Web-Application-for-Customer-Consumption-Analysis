# authentication/tests/views/test_userAuth_views.py
from authentication.tests.base import MongoTestCase
from rest_framework.test import APIRequestFactory
from unittest.mock import patch
from authentication.models import User, VerificationCode, Store
from authentication.views.userAuth_views import (
    SignupRequestView,
    SignupVerifyView,
    LoginRequestView,
    LoginVerifyView,
)
from authentication.jwt_utils import generate_access_token_user
from django.contrib.auth.hashers import make_password
import datetime


class TestManagerViews(MongoTestCase):
    def setUp(self):
        self.factory = APIRequestFactory()

        # Create a Store (needed for signup verification)
        self.store = Store.objects.create(
            store_name="Lac 1",
            location_name="Magazin 1",
            head="Boss",
            head_email="boss@example.com"
        )

        # Example payload
        self.invite_payload = {
            "email": "newuser@example.com",
            "role": "Technical Manager",
            "store_name": "Lac 1",
            "location_name": "Magazin 1"
        }

    @patch("authentication.views.userAuth_views.decode_invite_token")
    @patch("authentication.views.userAuth_views.send_verification_email")
    def test_signup_request_success(self, mock_send_email, mock_decode):
        mock_decode.return_value = self.invite_payload

        request = self.factory.post(
            "/api/user/signup/request/",
            {"invite_token": "validtoken"},
            format="json"
        )
        response = SignupRequestView.as_view()(request)

        self.assertEqual(response.status_code, 200)
        mock_send_email.assert_called_once()

        # Ensure code stored in DB
        self.assertTrue(
            VerificationCode.objects(email="newuser@example.com", purpose="signup").first()
        )

    @patch("authentication.views.userAuth_views.decode_invite_token")
    def test_signup_verify_success(self, mock_decode):
        mock_decode.return_value = self.invite_payload

        # Create verification code
        VerificationCode.objects.create(
            email="newuser@example.com",
            code="123456",
            purpose="signup",
            created_at=datetime.datetime.utcnow()
        )

        request = self.factory.post(
            "/api/user/signup/verify/",
            {
                "invite_token": "validtoken",
                "code": "123456",
                "first_name": "Alice",
                "last_name": "Tester",
                "phone_number": "123456789",
                "password": "securepass"
            },
            format="json"
        )
        response = SignupVerifyView.as_view()(request)

        self.assertEqual(response.status_code, 200)

        # Ensure user created
        self.assertTrue(User.objects(email="newuser@example.com").first())

    @patch("authentication.views.userAuth_views.decode_invite_token")
    @patch("authentication.views.userAuth_views.send_verification_email")
    def test_login_request_success(self, mock_send_email, mock_decode):
        # Create a user
        user = User.objects.create(
            first_name="Test",
            last_name="Manager",
            phone_number="000",
            email="manager@example.com",
            password=make_password("mypassword"),
            role="Technical Manager",
            store_name="Lac 1",
            location_name="Magazin 1"
        )

        mock_decode.return_value = {"email": user.email, "role": user.role}

        request = self.factory.post(
            "/api/user/login/request/",
            {"invite_token": "validtoken", "password": "mypassword"},
            format="json"
        )
        response = LoginRequestView.as_view()(request)

        self.assertEqual(response.status_code, 200)
        mock_send_email.assert_called_once()

        # Ensure code stored
        self.assertTrue(
            VerificationCode.objects(email=user.email, purpose="login").first()
        )

    def test_login_verify_success(self):
        # Create user
        user = User.objects.create(
            first_name="Test",
            last_name="Manager",
            phone_number="000",
            email="manager@example.com",
            password=make_password("mypassword"),
            role="Technical Manager",
            store_name="Lac 1",
            location_name="Magazin 1"
        )

        # Create verification code
        VerificationCode.objects.create(
            email=user.email,
            code="654321",
            purpose="login",
            created_at=datetime.datetime.utcnow()
        )

        request = self.factory.post(
            "/api/user/login/verify/",
            {"email": user.email, "code": "654321"},
            format="json"
        )
        response = LoginVerifyView.as_view()(request)

        self.assertEqual(response.status_code, 200)
        self.assertIn("access_token", response.cookies)
        self.assertIn("refresh_token", response.cookies)
    

