# base.py
import uuid
from mongoengine import connect, disconnect
from django.test import TestCase
import mongomock
from authentication.models import Store, User, Admin, BlacklistedToken, VerificationCode, Camera, CameraLog

class MongoTestCase(TestCase):
    @classmethod
    def setUpClass(cls):
        super().setUpClass()
        cls._mongo_alias = f"test_{uuid.uuid4().hex}"
        # Disconnect the alias if it exists
        try:
            disconnect(alias=cls._mongo_alias)
        except:
            pass
        # Connect to mongomock with that alias
        connect(
            db="testdb",
            host="mongodb://localhost",
            alias=cls._mongo_alias,
            mongo_client_class=mongomock.MongoClient
        )
        # Force all models to use the test alias
        for model in [Store, User, Admin, Camera, CameraLog, BlacklistedToken, VerificationCode]:
            model._meta["db_alias"] = cls._mongo_alias

    def tearDown(self):
        """Drop all collections after each test"""
        for model in [Store, User, Admin, Camera, CameraLog, BlacklistedToken, VerificationCode]:
            model.drop_collection()

    @classmethod
    def tearDownClass(cls):
        disconnect(alias=cls._mongo_alias)
        super().tearDownClass()
