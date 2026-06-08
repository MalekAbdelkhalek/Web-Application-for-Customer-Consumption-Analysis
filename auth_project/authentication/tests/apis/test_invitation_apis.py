from rest_framework.test import APIClient
from rest_framework import status
from authentication.models import Admin, User
from unittest.mock import patch
from authentication.tests.base import MongoTestCase

class InviteAPITestCase(MongoTestCase):
    
    def setUp(self):
        self.client = APIClient()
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
        self.client.force_authenticate(user=self.admin)

    @patch("authentication.views.invitation_views.send_invite_email")
    @patch("authentication.views.invitation_views.generate_invite_token")
    def test_admin_invite_chef_api(self, mock_generate_token, mock_send_email):
        mock_generate_token.return_value = "fake-token"
        data = {
            "email": "chef@example.com",
            "store_name": "TestStore",
            "location_name": "TestLocation"
        }
        response = self.client.post("/api/admin/invite/", data, format="json")
        self.assertEqual(response.status_code, 200)
        self.assertIn("invite_token", response.data)
        mock_send_email.assert_called_once()

    @patch("authentication.views.invitation_views.send_invite_email")
    @patch("authentication.views.invitation_views.generate_invite_token")
    def test_chef_invite_user_api(self, mock_generate_token, mock_send_email):
        mock_generate_token.return_value = "fake-token"
        self.client.force_authenticate(user=self.manager)
        data = {"email": "user@example.com", "role": "Data Consultant"}
        response = self.client.post("/api/chef/invite/", data, format="json")
        print("STATUS:", response.status_code)
        print("DATA:", response.data)  # <-- This will show the error details
        self.assertEqual(response.status_code, 200)
        self.assertIn("invite_token", response.data)
        mock_send_email.assert_called_once()

    def test_chef_invite_user_not_manager_api(self):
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
        self.client.force_authenticate(user=staff_user)
        data = {"email": "user@example.com", "role": "Data Consultant"}
        response = self.client.post("/api/chef/invite/", data, format="json")
        self.assertEqual(response.status_code, 403)
        self.assertIn("error", response.data)
