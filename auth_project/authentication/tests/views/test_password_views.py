from authentication.tests.base import MongoTestCase
from rest_framework.test import APIRequestFactory, force_authenticate
from authentication.models import User, Admin, VerificationCode
from authentication.views.password_views import (
    ChangePasswordView,
    ForgotPasswordRequestView,
    ForgotPasswordVerifyCodeView,
    ForgotPasswordChangeView,
)
from django.contrib.auth.hashers import make_password

class TestPasswordViews(MongoTestCase):
    def setUp(self):
        self.factory = APIRequestFactory()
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

    def test_change_password_success(self):
        request = self.factory.post(
            "/change-password/",
            {"current_password": "oldpassword", "new_password": "newpassword"},
            format="json",
        )
        force_authenticate(request, user=self.user)
        response = ChangePasswordView.as_view()(request)
        self.assertEqual(response.status_code, 200)
        self.user.reload()
        self.assertTrue(self.user.check_password("newpassword"))

    def test_change_password_invalid(self):
        request = self.factory.post(
            "/change-password/",
            {"current_password": "wrongpass", "new_password": "newpassword"},
            format="json",
        )
        force_authenticate(request, user=self.user)
        response = ChangePasswordView.as_view()(request)
        self.assertEqual(response.status_code, 400)

    def test_forgot_password_request_user(self):
        request = self.factory.post(
            "/forgot-password/request/", {"email": "user@example.com"}, format="json"
        )
        response = ForgotPasswordRequestView.as_view()(request)
        self.assertEqual(response.status_code, 200)
        self.assertTrue(
            VerificationCode.objects.filter(
                email="user@example.com", purpose="forgot_password"
            )
        )

    def test_forgot_password_request_nonexistent(self):
        request = self.factory.post(
            "/forgot-password/request/", {"email": "noone@example.com"}, format="json"
        )
        response = ForgotPasswordRequestView.as_view()(request)
        self.assertEqual(response.status_code, 404)

    def test_forgot_password_verify_code_success(self):
        code = VerificationCode.objects.create(
            email="user@example.com", code="123456", purpose="forgot_password"
        )
        request = self.factory.post(
            "/forgot-password/verify/",
            {"email": "user@example.com", "code": "123456"},
            format="json",
        )
        response = ForgotPasswordVerifyCodeView.as_view()(request)
        self.assertEqual(response.status_code, 200)
        self.assertFalse(
            VerificationCode.objects.filter(
                email="user@example.com", purpose="forgot_password"
            )
        )

    def test_forgot_password_verify_code_invalid(self):
        request = self.factory.post(
            "/forgot-password/verify/",
            {"email": "user@example.com", "code": "wrong"},
            format="json",
        )
        response = ForgotPasswordVerifyCodeView.as_view()(request)
        self.assertEqual(response.status_code, 400)

    def test_forgot_password_change_success(self):
        self.user.set_password("oldpassword")
        self.user.save()

        request = self.factory.post(
            "/forgot-password/change/",
            {"email": "user@example.com", "new_password": "newpassword"},
            format="json",
        )
        response = ForgotPasswordChangeView.as_view()(request)
        self.assertEqual(response.status_code, 200)

        self.user.reload()
        self.assertTrue(self.user.check_password("newpassword"))

    def test_forgot_password_change_without_verification(self):
        VerificationCode.objects.create(
            email="user@example.com", code="123456", purpose="forgot_password"
        )
        request = self.factory.post(
            "/forgot-password/change/",
            {"email": "user@example.com", "new_password": "newpassword"},
            format="json",
        )
        response = ForgotPasswordChangeView.as_view()(request)
        self.assertEqual(response.status_code, 403)
