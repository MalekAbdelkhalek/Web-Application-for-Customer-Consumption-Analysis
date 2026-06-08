'''from rest_framework.test import APITestCase, APIClient
from rest_framework import status
from authentication.models import User
from authentication.jwt_utils import generate_access_token
from authentication.tests.base import MongoTestCase

class LocationUsersTests(MongoTestCase):

    def setUp(self):
        # Create a Store Manager
        self.store_manager = User.objects.create(
            password="password123",
            phone_number="1234567890",
            email="manager@test.com",
            role="Store Manager",
            store_name="StoreA",
            location_name="LocationX",
            first_name="John",
            last_name="Manager"
        )

        # Another user in same location
        self.user1 = User.objects.create(
            password="password123",
            phone_number="1234567890",
            email="user1@test.com",
            role="Data Consultant",
            store_name="StoreA",
            location_name="LocationX",
            first_name="User",
            last_name="One"
        )

        # User in another location
        self.user2 = User.objects.create(
            password="password123",
            phone_number="1234567890",
            email="user2@test.com",
            role="Marketing Manager",
            store_name="StoreB",
            location_name="LocationY",
            first_name="User",
            last_name="Two"
        )

        self.client = APIClient()
        self.client.force_authenticate(user=self.store_manager)

    def test_get_location_users_success(self):
        response = self.client.get("/api/chef/location-users/")
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.data), 1)  # only user1 should appear

    def test_non_manager_cannot_access(self):
        self.client.force_authenticate(user=self.store_manager)
        response = self.client.get("/api/chef/location-users/")
        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)


class ManagerUpdateUserTests(MongoTestCase):

    def setUp(self):
        self.store_manager = User.objects.create(
            first_name="firstTestManager",
            last_name="lastTestManager",
            password="password123",
            phone_number="1234567890",
            email="manager@test.com",
            role="Store Manager",
            store_name="StoreA",
            location_name="LocationX"
        )

        self.user1 = User.objects.create(
            first_name="firstTest",
            last_name="lastTest",
            password="password123",
            phone_number="1234567890",
            email="user1@test.com",
            role="Data Consultant",
            store_name="StoreA",
            location_name="LocationX"
        )
        self.client = APIClient()
        self.client.force_authenticate(user=self.store_manager)

    def test_update_user_success(self):
        payload = {"first_name": "Updated"}
        response = self.client.put(f"/api/chef/{self.user1.email}/update/", payload, format="json")
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.user1.reload()
        self.assertEqual(self.user1.first_name, "Updated")

    def test_update_user_not_found(self):
        response = self.client.put("/api/chef/unknown@test.com/update/", {"first_name": "X"})
        self.assertEqual(response.status_code, status.HTTP_404_NOT_FOUND)


class ManagerDeleteUserTests(MongoTestCase):

    def setUp(self):
        self.store_manager = User.objects.create(
            first_name="firstManagerTest",
            last_name="lastManagerTest",
            password="password123",
            phone_number="1234567890",
            email="manager@test.com",
            role="Store Manager",
            store_name="StoreA",
            location_name="LocationX"
        )

        self.user1 = User.objects.create(
            first_name="firstConsultantTest",
            last_name="lastConsultantTest",
            password="password123",
            phone_number="1234567890",
            email="user1@test.com",
            role="Data Consultant",
            store_name="StoreA",
            location_name="LocationX"
        )
        self.client = APIClient()
        self.client.force_authenticate(user=self.store_manager)

    def test_delete_user_success(self):
        response = self.client.delete(f"/api/chef/{self.user1.email}/delete/")
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertFalse(User.objects(email="user1@test.com"))

    def test_delete_user_not_found(self):
        response = self.client.delete("/api/chef/unknown@test.com/delete/")
        self.assertEqual(response.status_code, status.HTTP_404_NOT_FOUND)'''
from rest_framework.test import APIRequestFactory
from authentication.models import User
from authentication.views.manager_views import (
    LocationUsersView, ManagerUpdateUserView, ManagerDeleteUserView
)
from rest_framework.test import force_authenticate
from authentication.tests.base import MongoTestCase

class TestManagerViews(MongoTestCase):

    def setUp(self):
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

        # Create a normal user in same location
        self.user = User.objects.create(
            first_name="User",
            last_name="One",
            phone_number="1234567890",
            email="user@test.com",
            role="Data Consultant",
            location_name="Tunis",
            store_name="Store A",
            password="hashedpass"
        )

        # Create user in another location
        self.other_user = User.objects.create(
            first_name="User",
            last_name="Two",
            phone_number="1234567890",
            email="other@test.com",
            role="Technical Manager",
            location_name="Sfax",
            store_name="Store B",
            password="hashedpass"
        )

        self.factory = APIRequestFactory()

    def test_location_users_view_success(self):
        request = self.factory.get("/chef/location-users/")
        # Attach manager as authenticated user
        force_authenticate(request, user=self.store_manager)
        request.user = self.store_manager
        response = LocationUsersView.as_view()(request)

        self.assertEqual(response.status_code, 200)
        self.assertIn(self.user.email, [u["email"] for u in response.data])

    def test_location_users_view_forbidden(self):
        request = self.factory.get("/chef/location-users/")
        force_authenticate(request, user=self.user)
        request.user = self.user  # Not a Store Manager
        response = LocationUsersView.as_view()(request)

        self.assertEqual(response.status_code, 403)

    def test_manager_update_user_success(self):
        request = self.factory.put(
            f"/chef/{self.user.email}/update/",
            {"role": "Marketing Manager"},
            format="json"
        )
        request.user = self.store_manager
        force_authenticate(request, user=self.store_manager)
        response = ManagerUpdateUserView.as_view()(request, user_email=self.user.email)

        # Expect success
        self.assertEqual(response.status_code, 200, msg=response.data)
        self.user.reload()
        self.assertEqual(self.user.role, "Marketing Manager")


    def test_manager_update_user_forbidden_other_location(self):
        request = self.factory.put(
            f"/chef/{self.other_user.email}/update/",
            {"role": "Marketing Manager"},
            format="json"
        )
        request.user = self.store_manager
        force_authenticate(request, user=self.store_manager)
        response = ManagerUpdateUserView.as_view()(request, user_email=self.other_user.email)

        self.assertEqual(response.status_code, 403)

    def test_manager_delete_user_success(self):
        request = self.factory.delete(f"/chef/{self.user.email}/delete/")
        request.user = self.store_manager
        force_authenticate(request, user=self.store_manager)
        response = ManagerDeleteUserView.as_view()(request, user_email=self.user.email)

        self.assertEqual(response.status_code, 200)
        self.assertFalse(User.objects(email=self.user.email))

    def test_manager_delete_user_forbidden(self):
        request = self.factory.delete(f"/chef/{self.other_user.email}/delete/")
        force_authenticate(request, user=self.store_manager)
        request.user = self.store_manager
        response = ManagerDeleteUserView.as_view()(request, user_email=self.other_user.email)

        self.assertEqual(response.status_code, 403)
