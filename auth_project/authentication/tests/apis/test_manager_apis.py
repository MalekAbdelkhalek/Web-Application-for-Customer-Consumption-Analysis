from authentication.tests.base import MongoTestCase
from rest_framework.test import APIClient
from authentication.models import User

class TestManagerApis(MongoTestCase):

    def setUp(self):
        self.client = APIClient()

        # Create a store manager
        self.store_manager = User.objects.create(
            first_name="firstTestManager",
            last_name="lastTestManager",
            phone_number="1234567890",
            email="manager@test.com",
            role="Store Manager",
            location_name="Tunis",
            store_name="Store A",
            password="hashedpass"
        )

        # Normal user
        self.user = User.objects.create(
            first_name="user",
            last_name="normal",
            phone_number="1234567890",
            email="user@test.com",
            role="Data Consultant",
            location_name="Tunis",
            store_name="Store A",
            password="hashedpass"
        )

        # Another location
        self.other_user = User.objects.create(
            first_name="user",
            last_name="other",
            phone_number="1234567890",
            email="other@test.com",
            role="Technical Manager",
            location_name="Sfax",
            store_name="Store B",
            password="hashedpass"
        )

        # Authenticate client as store manager
        self.client.force_authenticate(user=self.store_manager)

    def test_get_location_users(self):
        response = self.client.get("/api/chef/location-users/")
        self.assertEqual(response.status_code, 200)
        self.assertIn(self.user.email, [u["email"] for u in response.data])

    def test_update_user_success(self):
        response = self.client.put(
            f"/api/chef/{self.user.email}/update/",
            {"role": "Marketing Manager"},
            format="json"
        )
        self.assertEqual(response.status_code, 200)
        self.user.reload()
        self.assertEqual(self.user.role, "Marketing Manager")

    def test_update_user_forbidden(self):
        response = self.client.put(
            f"/api/chef/{self.other_user.email}/update/",
            {"role": "Marketing Manager"},
            format="json"
        )

        self.assertEqual(response.status_code, 403)
        self.assertIn("not allowed", str(response.data))


    def test_delete_user_success(self):
        response = self.client.delete(f"/api/chef/{self.user.email}/delete/")

        self.assertEqual(response.status_code, 200)
        self.assertFalse(User.objects(email=self.user.email))

    def test_delete_user_forbidden(self):
        response = self.client.delete(f"/api/chef/{self.other_user.email}/delete/")

        self.assertEqual(response.status_code, 403)
