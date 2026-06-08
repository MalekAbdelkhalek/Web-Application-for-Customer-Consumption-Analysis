from rest_framework.test import APIClient
from rest_framework import status
from authentication.models import Camera, Store, User
from authentication.tests.base import MongoTestCase

class CameraAPITestCase(MongoTestCase):
    def setUp(self):
        self.client = APIClient()
        self.store = Store(store_name="StoreX", location_name="LocX", head="TestHead", head_email="testhead@gmail.com")
        self.store.save()

        self.manager = User(
            email="manager@x.com",
            role="Technical Manager",
            first_name="Test",
            last_name="Manager",
            phone_number="000",
            password="hashed",
            store_name="StoreX",
            location_name="LocX"
        )
        self.manager.save()

        self.camera = Camera(
            store=self.store,
            name="TestCam",
            ip_address="10.0.0.1",
            camera_type="IP",
            location="Entrance"
        )
        self.camera.save()
        self.client.force_authenticate(user=self.manager)

    def test_get_camera_list(self):
        response = self.client.get("/api/cameras/")
        self.assertEqual(response.status_code, 200)
        self.assertIn("TestCam", str(response.data))

    def test_create_camera(self):
        data = {
            "store": str(self.store.id),  # ✅ use string ID, not object
            "name": "NewCam",
            "ip_address": "10.0.0.5",
            "camera_type": "IP",
            "location": "Backdoor"
        }
        response = self.client.post("/api/cameras/", data, format="json")
        print("STATUS:", response.status_code)
        print("DATA:", response.data)  # <-- This will show the error details
        self.assertEqual(response.status_code, 201)

    def test_get_camera_detail(self):
        response = self.client.get(f"/api/cameras/{self.camera.id}/")
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data["name"], "TestCam")

    def test_update_camera(self):
        data = {
            "name": "Updated Camera",
            "ip_address": "10.0.0.1",
            "camera_type": "IP",
            "location": "Exit",
        }
        response = self.client.put(f"/api/cameras/{self.camera.id}/", data, format="json")
        self.assertEqual(response.status_code, 200)
        self.assertIn("Camera updated successfully", str(response.data))


    def test_delete_camera(self):
        response = self.client.delete(f"/api/cameras/{self.camera.id}/")
        self.assertEqual(response.status_code, 204)

    def test_toggle_camera(self):
        response = self.client.post(f"/api/cameras/{self.camera.id}/toggle/")
        self.assertEqual(response.status_code, 200)
        self.assertIn("is_active", response.data)

    def test_deactivate_all_cameras(self):
        response = self.client.post("/api/cameras/desactivate")
        self.assertEqual(response.status_code, 200)
        self.assertIn("deactivated_count", response.data)

    def test_camera_status(self):
        response = self.client.get("/api/camera-status/")
        self.assertEqual(response.status_code, 200)
        self.assertTrue(len(response.data) > 0)
