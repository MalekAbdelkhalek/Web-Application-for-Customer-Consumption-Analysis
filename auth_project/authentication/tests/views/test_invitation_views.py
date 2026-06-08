from django.test import TestCase, RequestFactory
from authentication.views.invitation_views import InviteChefView, InviteUserView
from authentication.models import Admin, User
from authentication.authentication import JWTAuthentication
from authentication.serializers import InviteChefSerializer, InviteUserSerializer
from rest_framework.test import force_authenticate
from unittest.mock import patch
from authentication.tests.base import MongoTestCase

class InviteViewsUnitTestCase(MongoTestCase):
    def setUp(self):
        self.factory = RequestFactory()
        
        # Create an admin user
        self.admin = Admin.objects.create(
            email="admin@example.com",
            first_name="Admin",
            last_name="Test",
            password="hashedpassword",
            phone_number="1234567890",
            profession="Manager")
        
        # Create a store manager
        self.manager = User.objects.create(
            first_name="User",
            last_name="Test",
            phone_number="1234567890",
            email="manager@example.com",
            password="password123",
            role="Store Manager",
            store_name="TestStore",
            location_name="TestLocation"
        )

    @patch("authentication.views.invitation_views.send_invite_email")
    @patch("authentication.views.invitation_views.generate_invite_token")
    def test_invite_chef_view_success(self, mock_generate_token, mock_send_email):
        mock_generate_token.return_value = "fake-token"
        data = {
            "email": "chef@example.com",
            "store_name": "TestStore",
            "location_name": "TestLocation"
        }
        request = self.factory.post("/admin/invite/", data)
        request.user = self.admin
        force_authenticate(request, user=self.admin)
        view = InviteChefView.as_view()
        response = view(request)
        self.assertEqual(response.status_code, 200)
        self.assertIn("invite_token", response.data)
        mock_send_email.assert_called_once()

    def test_invite_chef_view_invalid_data(self):
        data = {"email": ""}  # missing store_name & location_name
        request = self.factory.post("/admin/invite/", data)
        request.user = self.admin
        force_authenticate(request, user=self.admin)
        view = InviteChefView.as_view()
        response = view(request)
        self.assertEqual(response.status_code, 400)

    @patch("authentication.views.invitation_views.send_invite_email")
    @patch("authentication.views.invitation_views.generate_invite_token")
    def test_invite_user_view_success(self, mock_generate_token, mock_send_email):
        mock_generate_token.return_value = "fake-token"
        data = {"email": "user@example.com", "role": "Data Consultant"}
        request = self.factory.post("/chef/invite/", data)
        request.user = self.manager
        force_authenticate(request, user=self.manager)
        view = InviteUserView.as_view()
        response = view(request)
        self.assertEqual(response.status_code, 200)
        self.assertIn("invite_token", response.data)
        mock_send_email.assert_called_once()


    def test_invite_user_view_not_manager(self):
        staff_user = User.objects.create(
            email="staff@example.com",
            password="pwd",
            role="Technical Manager",
            first_name="User",
            last_name="Test",
            phone_number="1234567890",
            store_name="TestStore",
            location_name="TestLocation"
            )
        data = {"email": "user@example.com", "role": "Data Consultant"}
        request = self.factory.post("/chef/invite/", data)
        request.user = staff_user
        force_authenticate(request, user=staff_user)
        view = InviteUserView.as_view()
        response = view(request)
        self.assertEqual(response.status_code, 403)
        self.assertIn("error", response.data)
