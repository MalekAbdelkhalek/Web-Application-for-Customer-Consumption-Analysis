from django.test import TestCase, RequestFactory
from authentication.views.cameraLogs_views import CameraLogsListView, CameraLogsDeleteView, CameraLogsDeleteAllView, check_role
from authentication.models import CameraLog, Store
from rest_framework.test import force_authenticate
from rest_framework.response import Response
from authentication.models import User
from datetime import datetime
from authentication.tests.base import MongoTestCase

class CameraLogsViewTestCase(MongoTestCase):
    def setUp(self):
        # Factory for simulating requests
        self.factory = RequestFactory()   
        User.drop_collection()
        # Create a test store
        self.store = Store.objects.create(store_name="TestStore", location_name="TestLocation", head="TestHead", head_email="testhead@gmail.com")
        
        # Create a test user
        self.user = User.objects.create(
            first_name="firstTest",
            last_name="lastTest",
            email="techmanager@example.com",
            password="password123",
            role="Technical Manager",
            phone_number="1234567890",
            store_name="TestStore",
            location_name="TestLocation"
        )
        
        # Create a test camera log
        self.log = CameraLog.objects.create(
            store=self.store,
            event_type="failure",
            timestamp=datetime.now()
        )

    def test_check_role_allows(self):
        request = self.factory.get('/fake-url/')
        request.user = self.user
        self.assertIsNone(check_role(request))

    def test_check_role_denies(self):
        other_user = User.objects.create(
            first_name="firstOther",
            last_name="lastOther",
            email="other@example.com",
            password="password123",
            role="Data Consultant",
            phone_number="1234567890",
            store_name="TestStore",
            location_name="TestLocation"
        )
        request = self.factory.get('/fake-url/')
        request.user = other_user
        response = check_role(request)
        self.assertEqual(response.status_code, 403)

    def test_camera_logs_list_view(self):
        request = self.factory.get('/cameras-logs/')
        request.user = self.user
        force_authenticate(request, user=self.user)
        view = CameraLogsListView.as_view()
        response = view(request)
        self.assertEqual(response.status_code, 200)
        self.assertEqual(len(response.data), 1)
        self.assertEqual(response.data[0]['event_type'], "failure")

    def test_camera_logs_delete_view(self):
        request = self.factory.delete(f'/cameras-logs/{self.log.id}/delete/')
        request.user = self.user
