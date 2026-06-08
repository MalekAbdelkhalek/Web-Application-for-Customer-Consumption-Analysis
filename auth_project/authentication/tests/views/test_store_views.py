from authentication.tests.base import MongoTestCase
from rest_framework.test import APIRequestFactory, force_authenticate
from authentication.models import Admin, Store, User
from authentication.views.store_views import (
    AddStoreView,
    ListStoresView,
    UpdateStoreView,
    DeleteStoreView,
)


class TestStoreViews(MongoTestCase):
    def setUp(self):
        self.factory = APIRequestFactory()

        # Create admin user
        self.admin = Admin.objects.create(          
            email="admin@example.com",
            first_name="Admin",
            last_name="User",
            profession="Admin",
            phone_number="123456789",
            password="adminpass"
        )
        self.admin.save()

        # Create a store
        self.store = Store.objects.create(
            store_name="Lac 1",
            location_name="Magazin 1",
            head="Head Name",
            head_email="head@example.com",
        )

    def test_add_store_success(self):
        request = self.factory.post(
            "/api/admin/store/add/",
            {"store_name": "Lac 2", "location_name": "Magazin 2","head":"Head2 Name","head_email":"head2@example.com"},
            format="json"
        )
        force_authenticate(request, user=self.admin)
        response = AddStoreView.as_view()(request)
        self.assertEqual(response.status_code, 201)

    def test_add_store_duplicate(self):
        request = self.factory.post(
            "/api/admin/store/add/",
            {"store_name": self.store.store_name, "location_name": self.store.location_name},
            format="json"
        )
        force_authenticate(request, user=self.admin)
        response = AddStoreView.as_view()(request)
        self.assertEqual(response.status_code, 409)
        self.assertIn("duplicate_store", str(response.data))

    def test_list_stores(self):
        request = self.factory.get("/api/admin/stores/")
        force_authenticate(request, user=self.admin)
        response = ListStoresView.as_view()(request)
        self.assertEqual(response.status_code, 200)
        self.assertGreaterEqual(len(response.data), 1)

    def test_update_store_success(self):
        request = self.factory.put(
            f"/api/admin/store/update/{self.store.id}/",
            {"store_name": "Updated Lac", "location_name": "Updated Magazin"},
            format="json"
        )
        force_authenticate(request, user=self.admin)
        response = UpdateStoreView.as_view()(request, store_id=str(self.store.id))
        self.assertEqual(response.status_code, 200)
        self.assertIn("Store updated successfully", str(response.data))

    def test_update_store_not_found(self):
        request = self.factory.put(
            "/api/admin/store/update/000000000000000000000000/",
            {"store_name": "DoesNotExist", "location_name": "Nowhere"},
            format="json"
        )
        force_authenticate(request, user=self.admin)
        response = UpdateStoreView.as_view()(request, store_id="000000000000000000000000")
        self.assertEqual(response.status_code, 404)

    def test_delete_store_success(self):
        request = self.factory.delete(f"/api/admin/store/delete/{self.store.id}/")
        force_authenticate(request, user=self.admin)
        response = DeleteStoreView.as_view()(request, store_id=str(self.store.id))
        self.assertEqual(response.status_code, 200)

    def test_delete_store_not_found(self):
        request = self.factory.delete("/api/admin/store/delete/000000000000000000000000/")
        force_authenticate(request, user=self.admin)
        response = DeleteStoreView.as_view()(request, store_id="000000000000000000000000")
        self.assertEqual(response.status_code, 404)
