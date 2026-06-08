# authentication/tests/apis/test_user_apis.py
from authentication.tests.base import MongoTestCase
from rest_framework.test import APIClient
from authentication.models import Admin, User


class TestUserApis(MongoTestCase):
    def setUp(self):
        self.client = APIClient()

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

    def test_get_profile_api(self):
        self.client.force_authenticate(user=self.user)
        response = self.client.get("/api/user/profile/")
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data["email"], "user@example.com")

    def test_update_profile_api(self):
        self.client.force_authenticate(user=self.user)
        response = self.client.put(
            "/api/user/profile/",
            {"first_name": "Robert", "last_name": "Updated"},
            format="json"
        )
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data["message"], "Profile updated successfully.")

    def test_delete_account_api(self):
        self.client.force_authenticate(user=self.user)
        response = self.client.delete("/api/user/delete/")
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data["message"], "Account deleted successfully.")

    def test_delete_account_admin_forbidden_api(self):
        self.client.force_authenticate(user=self.admin)
        response = self.client.delete("/api/user/delete/")
        self.assertEqual(response.status_code, 403)
