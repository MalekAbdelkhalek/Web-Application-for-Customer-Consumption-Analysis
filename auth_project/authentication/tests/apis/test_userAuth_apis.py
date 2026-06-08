from authentication.tests.base import MongoTestCase
from rest_framework.test import APIClient
from unittest.mock import patch
from authentication.models import User, VerificationCode, Store
from django.contrib.auth.hashers import make_password
import datetime


class TestManagerApis(MongoTestCase):
    def setUp(self):
        self.client = APIClient()

        # Store required for signup
        self.store = Store.objects.create(
            store_name="Lac 1",
            location_name="Magazin 1",
            head="Boss",
            head_email="boss@example.com"
        )

    @patch("authentication.views.userAuth_views.decode_invite_token")
    @patch("authentication.views.userAuth_views.send_verification_email")
    def test_signup_request_api(self, mock_send_email, mock_decode):
        mock_decode.return_value = {
            "email": "newuser@example.com",
            "role": "Technical Manager",
            "store_name": "Lac 1",
            "location_name": "Magazin 1"
        }

        res = self.client.post("/api/user/signup/request/", {"invite_token": "validtoken"}, format="json")
        self.assertEqual(res.status_code, 200)
        mock_send_email.assert_called_once()

    @patch("authentication.views.userAuth_views.decode_invite_token")
    def test_signup_verify_api(self, mock_decode):
        mock_decode.return_value = {
            "email": "newuser@example.com",
            "role": "Technical Manager",
            "store_name": "Lac 1",
            "location_name": "Magazin 1"
        }

        VerificationCode.objects.create(
            email="newuser@example.com",
            code="111111",
            purpose="signup",
            created_at=datetime.datetime.utcnow()
        )

        res = self.client.post("/api/user/signup/verify/", {
            "invite_token": "validtoken",
            "code": "111111",
            "first_name": "Alice",
            "last_name": "Tester",
            "phone_number": "123456789",
            "password": "securepass"
        }, format="json")

        self.assertEqual(res.status_code, 200)
        self.assertTrue(User.objects(email="newuser@example.com").first())

    @patch("authentication.views.userAuth_views.decode_invite_token")
    @patch("authentication.views.userAuth_views.send_verification_email")
    def test_login_request_api(self, mock_send_email, mock_decode):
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

        res = self.client.post("/api/user/login/request/", {
            "invite_token": "validtoken",
            "password": "mypassword"
        }, format="json")

        self.assertEqual(res.status_code, 200)
        mock_send_email.assert_called_once()

    def test_login_verify_api(self):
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

        VerificationCode.objects.create(
            email=user.email,
            code="222222",
            purpose="login",
            created_at=datetime.datetime.utcnow()
        )

        res = self.client.post("/api/user/login/verify/", {
            "email": user.email,
            "code": "222222"
        }, format="json")

        self.assertEqual(res.status_code, 200)
        self.assertIn("access_token", res.cookies)
        self.assertIn("refresh_token", res.cookies)
