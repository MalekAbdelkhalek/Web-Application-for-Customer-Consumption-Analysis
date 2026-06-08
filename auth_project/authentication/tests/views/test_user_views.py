# authentication/tests/views/test_user_views.py
from authentication.tests.base import MongoTestCase
from rest_framework.test import APIRequestFactory, force_authenticate
from authentication.views.user_views import UserProfileView, DeleteOwnAccountView
from authentication.models import Admin, User


class TestUserViews(MongoTestCase):
    def setUp(self):
        self.factory = APIRequestFactory()

        # Create admin
        self.admin = Admin.objects.create(
            email="admin@example.com",
            password="adminpass",
            first_name="Alice",
            last_name="Admin",
            phone_number="1234567890",
            profession="Manager"
        )

        # Create user
        self.user = User.objects.create(
            email="user@example.com",
            password="userpass",
            first_name="Bob",
            last_name="User",
            phone_number="987654321",
            role="Technical Manager",
            location_name="HQ",
            store_name="Lac 1"
        )

    # ---------- UserProfileView ----------
    def test_get_user_profile(self):
        request = self.factory.get("/user/profile/")
        force_authenticate(request, user=self.user)
        response = UserProfileView.as_view()(request)

        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data["email"], "user@example.com")

    def test_update_profile_success(self):
        request = self.factory.put(
            "/user/profile/",
            {"first_name": "Robert", "phone_number": "123456789"},
            format="json"
        )
        force_authenticate(request, user=self.user)
        response = UserProfileView.as_view()(request)

        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data["message"], "Profile updated successfully.")

    def test_delete_account_success(self):
        request = self.factory.delete("/user/delete/")
        force_authenticate(request, user=self.user)
        response = DeleteOwnAccountView.as_view()(request)

        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data["message"], "Account deleted successfully.")

    def test_delete_account_admin_forbidden(self):
        request = self.factory.delete("/user/delete/")
        force_authenticate(request, user=self.admin)
        response = DeleteOwnAccountView.as_view()(request)

        self.assertEqual(response.status_code, 403)
