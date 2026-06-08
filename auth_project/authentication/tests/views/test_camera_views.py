from unittest.mock import patch, MagicMock
from rest_framework import status
from django.test import TestCase
from authentication.models import Camera, Store, User
from authentication.views.camera_views import (
    CameraListCreateView, CameraDetailView, ToggleCameraStatusView,
    DeactivateAllCamerasView, CameraStatusView
)
from rest_framework.test import APIRequestFactory, force_authenticate
from authentication.tests.base import MongoTestCase
from bson import ObjectId



class CameraViewsTestCase(MongoTestCase):
    def setUp(self):
        self.factory = APIRequestFactory()
        Store.drop_collection()
        User.drop_collection()
        # Create a store
        self.store = Store.objects.create(store_name="TestStore", location_name="Ariana", head="TestHead", head_email="testhead@gmail.com")
        self.store.save()
        self.manager = User(
            email="manager@test.com",
            role="Technical Manager",
            first_name="Tech",
            last_name="Manager",
            phone_number="123",
            password="pass",
            store_name="TestStore",
            location_name="Ariana"
        )
        self.manager.save()

        self.other_user = User(
            email="other@test.com",
            role="Data Consultant",
            first_name="Normal",
            last_name="User",
            phone_number="456",
            password="pass",
            store_name="TestStore",
            location_name="Ariana"
        )
        self.other_user.save()

        self.camera = Camera(
            store=self.store,
            name="Front Camera",
            ip_address="192.168.1.100",
            camera_type="IP",
            location="Entrance"
        )
        self.camera.save()

    def test_list_cameras_success(self):
        request = self.factory.get("/cameras/")
        force_authenticate(request, user=self.manager)
        response = CameraListCreateView.as_view()(request)
        print("STATUS:", response.status_code)
        print("DATA:", response.data)  # <-- This will show the error details
        self.assertEqual(response.status_code, 200)
        self.assertIn("Front Camera", str(response.data))

    def test_list_cameras_permission_denied(self):
        request = self.factory.get("/cameras/")
        force_authenticate(request, user=self.other_user)
        response = CameraListCreateView.as_view()(request)
        self.assertEqual(response.status_code, 403)

    def test_get_camera_detail(self):
        request = self.factory.get(f"/cameras/{self.camera.id}/")
        force_authenticate(request, user=self.manager)
        response = CameraDetailView.as_view()(request, pk=self.camera.id)
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data["name"], "Front Camera")

    def test_get_camera_not_found(self):
        fake_id = str(ObjectId())  # valid ObjectId but not in DB
        request = self.factory.get(f"/cameras/{fake_id}/")
        force_authenticate(request, user=self.manager)
        response = CameraDetailView.as_view()(request, pk=fake_id)
        self.assertEqual(response.status_code, 404)

    def test_toggle_camera_status(self):
        request = self.factory.post(f"/cameras/{self.camera.id}/toggle/")
        force_authenticate(request, user=self.manager)
        response = ToggleCameraStatusView.as_view()(request, camera_id=str(self.camera.id))
        self.assertEqual(response.status_code, 200)
        self.assertIn("is_active", response.data)

    def test_deactivate_all_cameras(self):
        self.camera.is_active = True
        self.camera.save()

        request = self.factory.post("/cameras/deactivate/")
        force_authenticate(request, user=self.manager)
        response = DeactivateAllCamerasView.as_view()(request)
        self.assertEqual(response.status_code, 200)
        self.assertIn("deactivated_count", response.data)

    def test_camera_status_list(self):
        request = self.factory.get("/camera-status/")
        force_authenticate(request, user=self.manager)
        response = CameraStatusView.as_view()(request)
        self.assertEqual(response.status_code, 200)
        self.assertTrue(any("id" in cam for cam in response.data))
