from authentication.tests.base import MongoTestCase
from rest_framework.test import APIClient
from authentication.models import User, Admin, VerificationCode
from django.contrib.auth.hashers import make_password


class TestPasswordApis(MongoTestCase):
    def setUp(self):
        self.client = APIClient()
        self.user = User.objects.create(
            email="user@example.com",
            first_name="Bob",
            last_name="User",
            phone_number="987654321",
            role="Technical Manager",
            location_name="Magazin 1",
            store_name="Lac 1",
            password=make_password("oldpassword"),
        )
        self.admin = Admin.objects.create(
            email="admin@example.com",
            first_name="Alice",
            last_name="Admin",
            profession="CTO",
            phone_number="123456789",
            password="adminpass"
        )

    def authenticate(self):
        self.client.force_authenticate(user=self.user)

    def test_change_password_success(self):
        self.authenticate()
        response = self.client.post(
            "/api/change-password/",
            {"current_password": "oldpassword", "new_password": "newpassword"},
            format="json",
        )
        print("STATUS:", response.status_code)
        print("DATA:", response.data)
        self.assertEqual(response.status_code, 200)
        self.user.reload()
        self.assertTrue(self.user.check_password("newpassword"))

    def test_change_password_invalid(self):
        self.authenticate()
        response = self.client.post(
            "/api/change-password/",
            {"current_password": "wrong", "new_password": "newpassword"},
            format="json",
        )
        self.assertEqual(response.status_code, 400)

    def test_forgot_password_request_success(self):
        response = self.client.post(
            "/api/forgot-password/request/",
            {"email": "user@example.com"},
            format="json",
        )
        self.assertEqual(response.status_code, 200)
        self.assertTrue(
            VerificationCode.objects.filter(
                email="user@example.com", purpose="forgot_password"
            )
        )

    def test_forgot_password_request_not_found(self):
        response = self.client.post(
            "/api/forgot-password/request/",
            {"email": "nouser@example.com"},
            format="json",
        )
        self.assertEqual(response.status_code, 404)

    def test_forgot_password_verify_success(self):
        VerificationCode.objects.create(
            email="user@example.com", code="123456", purpose="forgot_password"
        )
        response = self.client.post(
            "/api/forgot-password/verify/",
            {"email": "user@example.com", "code": "123456"},
            format="json",
        )
        self.assertEqual(response.status_code, 200)

    def test_forgot_password_verify_invalid(self):
        response = self.client.post(
            "/api/forgot-password/verify/",
            {"email": "user@example.com", "code": "wrong"},
            format="json",
        )
        self.assertEqual(response.status_code, 400)

    def test_forgot_password_change_success(self):
        response = self.client.post(
            "/api/forgot-password/change/",
            {"email": "user@example.com", "new_password": "newpassword"},
            format="json",
        )
        self.assertEqual(response.status_code, 200)
        self.user.reload()
        self.assertTrue(self.user.check_password("newpassword"))

