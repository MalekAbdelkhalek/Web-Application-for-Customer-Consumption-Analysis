import io
from django.test import TestCase
from rest_framework.test import APIRequestFactory, force_authenticate
from authentication.models import Admin, User
from authentication.views.admin_views import (
    GetAdminInfoView, EditAdminInfoView, AdminPhotoView,
    AdminGetAllUsersView, AdminUpdateUserView, AdminDeleteUserView
)
from authentication.tests.base import MongoTestCase
from django.core.files.uploadedfile import SimpleUploadedFile
from mongoengine.connection import get_db
from rest_framework.test import APIClient

class AdminViewsTestCase(MongoTestCase):
    def setUp(self):
        self.factory = APIRequestFactory()
        self.client = APIClient()
        Admin.drop_collection()
        User.drop_collection()
        self.admin = Admin.objects.create(
            email="admin@example.com",
            first_name="Admin",
            last_name="User",
            profession="Manager",
            phone_number="1234567890",
            password="hashedpassword123"  # <-- add this
        )
        self.user = User.objects.create(
            email="user@example.com",
            first_name="Normal",
            last_name="User",
            phone_number="987654321",
            role="Store Manager",
            password="hashedpassword456",
            location_name="Magazin 4",
            store_name="Ariana"  # <-- if User also requires password
        )
        self.client.force_authenticate(user=self.admin)


    def test_get_admin_info(self):
        request = self.factory.get("/api/admin/info/")
        force_authenticate(request, user=self.admin)
        response = GetAdminInfoView.as_view()(request)
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data["email"], "admin@example.com")

    def test_edit_admin_info(self):
        data = {"first_name": "Updated"}
        request = self.factory.put("/api/admin/edit/", data)
        force_authenticate(request, user=self.admin)
        response = EditAdminInfoView.as_view()(request)
        self.assertEqual(response.status_code, 200)
        self.admin.reload()
        self.assertEqual(self.admin.first_name, "Updated")

    def test_admin_photo_view_no_photo(self):
        request = self.factory.get(f"/api/admin/photo/{self.admin.id}/")
        response = AdminPhotoView.as_view()(request, admin_id=str(self.admin.id))
        self.assertEqual(response.status_code, 404)

    def test_get_all_users_as_admin(self):
        request = self.factory.get("/api/admin/users/")
        force_authenticate(request, user=self.admin)
        response = AdminGetAllUsersView.as_view()(request)
        self.assertEqual(response.status_code, 200)
        self.assertEqual(len(response.data), 1)

    def test_update_user(self):
        data = {"first_name": "Charlie"}
        request = self.factory.put(f"/api/admin/users/{self.user.email}/", data)
        force_authenticate(request, user=self.admin)
        response = AdminUpdateUserView.as_view()(request, user_email=self.user.email)
        self.assertEqual(response.status_code, 200)
        self.user.reload()
        self.assertEqual(self.user.first_name, "Charlie")

    def test_delete_user(self):
        request = self.factory.delete(f"/api/admin/users/{self.user.email}/delete/")
        force_authenticate(request, user=self.admin)
        response = AdminDeleteUserView.as_view()(request, user_email=self.user.email)
        self.assertEqual(response.status_code, 200)
        self.assertFalse(User.objects.filter(email=self.user.email))

    def test_non_admin_cannot_get_all_users(self):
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
        request = self.factory.get("/api/admin/users/")
        force_authenticate(request, user=normal_user)
        response = AdminGetAllUsersView.as_view()(request)
        self.assertEqual(response.status_code, 403)
        self.assertEqual(response.data["error"], "Only admin can access this.")

    def test_update_user_not_found(self):
        request = self.factory.put("/api/admin/users/missing@example.com/", {"first_name": "X"})
        force_authenticate(request, user=self.admin)
        response = AdminUpdateUserView.as_view()(request, user_email="missing@example.com")
        self.assertEqual(response.status_code, 404)
        self.assertEqual(response.data["error"], "User not found.")

    def test_delete_user_not_found(self):
        request = self.factory.delete("/api/admin/users/missing@example.com/delete/")
        force_authenticate(request, user=self.admin)
        response = AdminDeleteUserView.as_view()(request, user_email="missing@example.com")
        self.assertEqual(response.status_code, 404)
        self.assertEqual(response.data["error"], "User not found.")

