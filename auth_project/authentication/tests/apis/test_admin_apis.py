from django.urls import reverse
from django.test import TestCase
from rest_framework.test import APIClient
from authentication.models import Admin, User
from mongoengine.connection import get_db
from authentication.tests.base import MongoTestCase


class AdminApiTestCase(MongoTestCase):
    def setUp(self):
        self.client = APIClient()
        self.admin = Admin.objects.create(
            email="admin@example.com",
            first_name="Alice",
            last_name="Admin",
            profession="CTO",
            phone_number="123456789",
            password="hashedpassword123"  # <-- add this
        )
        self.client.force_authenticate(user=self.admin)

        self.user = User.objects.create(
            email="user@example.com",
            first_name="Bob",
            last_name="User",
            phone_number="987654321",
            role="Technical Manager",
            password="hashedpassword123",
            location_name="Magazin 1",
            store_name="Lac 1"
        )

    def test_get_admin_info_api(self):
        response = self.client.get("/api/admin/info/")
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data["email"], "admin@example.com")

    def test_edit_admin_info_api(self):
        response = self.client.put("/api/admin/edit/", {"first_name": "Updated"})
        self.assertEqual(response.status_code, 200)
        self.admin.reload()
        self.assertEqual(self.admin.first_name, "Updated")

    def test_get_all_users_api(self):
        response = self.client.get(reverse("admin_get_all_users"))
        self.assertEqual(response.status_code, 200)
        self.assertEqual(len(response.data), 1)

    def test_update_user_api(self):
        response = self.client.put(
            reverse("admin-update-user", args=[self.user.email]),
            {"first_name": "Charlie"}
        )
        self.assertEqual(response.status_code, 200)
        self.user.reload()
        self.assertEqual(self.user.first_name, "Charlie")

    def test_delete_user_api(self):
        response = self.client.delete(reverse("admin-delete-user", args=[self.user.email]))
        self.assertEqual(response.status_code, 200)
        self.assertFalse(User.objects.filter(email=self.user.email))

    def test_non_admin_cannot_get_all_users_api(self):
        normal_user = User.objects.create(
            email="exception@example.com",
            first_name="exception",
            last_name="User",
            phone_number="987654323",
            role="Store Manager",
            password="hashedpassword456",
            location_name="Magazin 4",
            store_name="Ariana"  # <-- if User also requires password
        )
        self.client.force_authenticate(user=normal_user)
        response = self.client.get(reverse("admin_get_all_users"))
        self.assertEqual(response.status_code, 403)
        self.assertEqual(response.data["error"], "Only admin can access this.")

    def test_update_nonexistent_user_api(self):
        response = self.client.put(
            reverse("admin-update-user", args=["missing@example.com"]),
            {"first_name": "X"}
        )
        self.assertEqual(response.status_code, 404)
        self.assertEqual(response.data["error"], "User not found.")

    def test_delete_nonexistent_user_api(self):
        response = self.client.delete(
            reverse("admin-delete-user", args=["missing@example.com"])
        )
        self.assertEqual(response.status_code, 404)
        self.assertEqual(response.data["error"], "User not found.")

