from authentication.tests.base import MongoTestCase
from rest_framework.test import APIClient
from authentication.models import Admin, Store


class TestStoreApis(MongoTestCase):
    def setUp(self):
        self.client = APIClient()

        # Create admin
        self.admin = Admin.objects.create(          
            email="admin@example.com",
            first_name="Admin",
            last_name="User",
            profession="Admin",
            phone_number="123456789",
            password="adminpass"
        )
        self.admin.set_password("adminpass")
        self.admin.save()

        # Force login (simulates JWT authentication)
        self.client.force_authenticate(user=self.admin)

        # Create a store
        self.store = Store.objects.create(
            store_name="Lac 1",
            location_name="Magazin 1",
            head="Head",
            head_email="head@example.com",
        )

    def test_add_store_success(self):
        response = self.client.post(
            "/api/admin/store/add/",
            {"store_name": "Lac 2", "location_name": "Magazin 2","head":"Head2 Name","head_email":"head2@example.com"},
            format="json"
        )
        self.assertEqual(response.status_code, 201)

    def test_add_store_duplicate(self):
        response = self.client.post(
            "/api/admin/store/add/",
            {"store_name": self.store.store_name, "location_name": self.store.location_name},
            format="json"
        )
        self.assertEqual(response.status_code, 409)

    def test_list_stores(self):
        response = self.client.get("/api/admin/stores/")
        self.assertEqual(response.status_code, 200)
        self.assertGreaterEqual(len(response.data), 1)

    def test_update_store_success(self):
        response = self.client.put(
            f"/api/admin/store/update/{self.store.id}/",
            {"store_name": "Updated Lac", "location_name": "Updated Magazin"},
            format="json"
        )
        self.assertEqual(response.status_code, 200)

    def test_update_store_not_found(self):
        response = self.client.put(
            "/api/admin/store/update/000000000000000000000000/",
            {"store_name": "NotFound", "location_name": "Nowhere"},
            format="json"
        )
        self.assertEqual(response.status_code, 404)

    def test_delete_store_success(self):
        response = self.client.delete(f"/api/admin/store/delete/{self.store.id}/")
        self.assertEqual(response.status_code, 200)

    def test_delete_store_not_found(self):
        response = self.client.delete("/api/admin/store/delete/000000000000000000000000/")
        self.assertEqual(response.status_code, 404)
