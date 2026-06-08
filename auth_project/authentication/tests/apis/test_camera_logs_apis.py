from rest_framework.test import APIClient
from rest_framework import status
from authentication.models import User, Store, CameraLog
from datetime import datetime, timedelta
from authentication.tests.base import MongoTestCase

class CameraLogsAPITestCase(MongoTestCase):
    def setUp(self):
        self.client = APIClient()
        CameraLog.drop_collection()
        User.drop_collection()
        self.store = Store.objects.create(store_name="TestStore", location_name="TestLocation", head="TestHead", head_email="testhead@gmail.com")
        self.user = User.objects.create(
            first_name="firstTest",
            last_name="lastTest",
            email="techmanager@example.com",
            password="password123",
            phone_number="1234567890",
            role="Technical Manager",
            store_name="TestStore",
            location_name="TestLocation"
        )
        self.client.force_authenticate(user=self.user)
        
        # Create some logs
        self.log1 = CameraLog.objects.create(store=self.store, event_type="recovery", timestamp=datetime.now())
        self.log2 = CameraLog.objects.create(store=self.store, event_type="success", timestamp=datetime.now() + timedelta(seconds=10)  )

    def test_list_camera_logs(self):
        print("CameraLog IDs in DB:", [str(log.timestamp) for log in CameraLog.objects.all()])
        print("ID:", self.store.id)
        response = self.client.get("/api/cameras-logs/")
        self.assertEqual(response.status_code, 200)
        self.assertEqual(len(response.data), 2)
        self.assertEqual(response.data[0]['event_type'], "success")  # latest first
        self.assertEqual(response.data[1]['event_type'], "recovery")

    def test_delete_single_camera_log(self):
        response = self.client.delete(f"/api/cameras-logs/{self.log1.id}/delete/")
        self.assertEqual(response.status_code, status.HTTP_204_NO_CONTENT)
        self.assertFalse(CameraLog.objects.filter(pk=self.log1.id))

    def test_delete_all_camera_logs(self):
        response = self.client.delete("/api/cameras-logs/delete/")
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(CameraLog.objects.filter(store=self.store).count(), 0)
        self.assertEqual(response.data['deleted_count'], 2)
