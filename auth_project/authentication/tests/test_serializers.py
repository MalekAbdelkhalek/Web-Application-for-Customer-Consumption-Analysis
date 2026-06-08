# authentication/tests/test_serializers.py
from django.test import TestCase
from authentication.serializers import (
    AdminLoginSerializer,
    VerifyCodeSerializer,
    ChangePasswordSerializer,
    InviteChefSerializer,
    InviteUserSerializer,
    StoreSerializer,
    UserSerializer,
    CameraSerializer,
    CameraLogSerializer,
)
from mongoengine import connect, disconnect
import mongomock
from datetime import datetime
from authentication.models import Store, User, Admin, BlacklistedToken, VerificationCode, Camera, CameraLog
from bson import ObjectId  # Important for ForeignKey references


# --- Base test class using mongomock ---
class MongoTestCase(TestCase):
    @classmethod
    def setUpClass(cls):
        super().setUpClass()
        cls._mongo_alias = f"test_serializers"
        disconnect(alias=cls._mongo_alias)
        connect(
            db="testdb",
            host="mongodb://localhost",
            alias=cls._mongo_alias,
            mongo_client_class=mongomock.MongoClient
        )
        # Assign the alias to all models
        for model in [Store, User, Admin, Camera, CameraLog, BlacklistedToken, VerificationCode]:
            model._meta['db_alias'] = cls._mongo_alias

    def tearDown(self):
        """Drop all collections after each test"""
        for model in [Store, User, Admin, Camera, CameraLog, BlacklistedToken, VerificationCode]:
            model.drop_collection()

    @classmethod
    def tearDownClass(cls):
        disconnect(alias=cls._mongo_alias)
        super().tearDownClass()


# --- Tests ---
class TestAdminLoginSerializer(MongoTestCase):
    def test_valid_login_serializer(self):
        print("Admin DB alias:", Admin._get_db().name)
        data = {"email": "test@example.com", "password": "pass123"}
        serializer = AdminLoginSerializer(data=data)
        self.assertTrue(serializer.is_valid())

    def test_invalid_login_serializer(self):
        data = {"email": "not-an-email", "password": "pass123"}
        serializer = AdminLoginSerializer(data=data)
        self.assertFalse(serializer.is_valid())


class TestVerifyCodeSerializer(MongoTestCase):
    def setUp(self):
        self.admin = Admin(
            email="test@example.com",
            password="pass123",
            first_name="John",
            last_name="Doe",
            phone_number="123456789",
            profession="Manager"
        ).save()
        self.code = VerificationCode(
            email=self.admin.email,
            code="123456",
            purpose="login",
            created_at=datetime.utcnow()
        ).save()

    def test_valid_code(self):
        data = {"email": self.admin.email, "code": "123456"}
        serializer = VerifyCodeSerializer(data=data)
        self.assertTrue(serializer.is_valid())

    def test_invalid_code(self):
        data = {"email": self.admin.email, "code": "wrong"}
        serializer = VerifyCodeSerializer(data=data)
        self.assertFalse(serializer.is_valid())


class TestChangePasswordSerializer(MongoTestCase):
    def setUp(self):
        self.admin = Admin(
            email="admin@example.com",
            password="oldpass",
            first_name="John",
            last_name="Doe",
            phone_number="123456789",
            profession="Manager"
        )
        self.admin.set_password("oldpass")
        self.admin.save()

    def test_correct_current_password(self):
        serializer = ChangePasswordSerializer(
            data={"current_password": "oldpass", "new_password": "newpass"},
            context={"user": self.admin},
        )
        self.assertTrue(serializer.is_valid())

    def test_wrong_current_password(self):
        serializer = ChangePasswordSerializer(
            data={"current_password": "wrongpass", "new_password": "newpass"},
            context={"user": self.admin},
        )
        self.assertFalse(serializer.is_valid())


class TestInviteChefSerializer(MongoTestCase):
    def test_valid_invite_chef(self):
        data = {"email": "chef@example.com", "location_name": "Paris", "store_name": "Bistro"}
        serializer = InviteChefSerializer(data=data)
        self.assertTrue(serializer.is_valid())

    def test_invalid_invite_chef_email(self):
        data = {"email": "not-an-email", "location_name": "Paris", "store_name": "Bistro"}
        serializer = InviteChefSerializer(data=data)
        self.assertFalse(serializer.is_valid())


class TestInviteUserSerializer(MongoTestCase):
    def test_valid_invite_user(self):
        data = {"email": "user@example.com", "role": "Store Manager", "location_name": "Lyon", "store_name": "SuperMart"}
        serializer = InviteUserSerializer(data=data)
        self.assertTrue(serializer.is_valid())

    def test_invalid_role(self):
        data = {"email": "user@example.com", "role": "InvalidRole", "location_name": "Lyon", "store_name": "SuperMart"}
        serializer = InviteUserSerializer(data=data)
        self.assertFalse(serializer.is_valid())

    def test_missing_optional_fields(self):
        data = {"email": "user2@example.com", "role": "Technical Manager"}
        serializer = InviteUserSerializer(data=data)
        self.assertTrue(serializer.is_valid())


class TestStoreSerializer(MongoTestCase):
    def test_create_store(self):
        data = {"store_name": "Main Store", "location_name": "Downtown", "head": "Alice", "head_email": "alice@example.com"}
        serializer = StoreSerializer(data=data)
        self.assertTrue(serializer.is_valid())
        store = serializer.save()
        self.assertEqual(store.store_name, "Main Store")


class TestUserSerializer(MongoTestCase):
    def setUp(self):
        self.store = Store(store_name="Shop", location_name="City", head="Bob", head_email="bob@example.com").save()

    def test_user_serializer_valid(self):
        print("Store IDs in DB:", [str(store.id) for store in Store.objects.all()])
        print("ID:", self.store.id)
        data = {
            "id": "1",
            "email": "user@example.com",
            "store": str(self.store.id),  # Convert ObjectId to string
            "first_name": "John",
            "last_name": "Doe",
            "phone_number": "1234567890",
            "role": "Store Manager",
            "created_at": datetime.utcnow(),
        }
        serializer = UserSerializer(data=data)
        # Override the store queryset to use the test DB alias
        serializer.fields['store'].queryset = Store.objects.using('test_serializers').all()
        self.assertTrue(serializer.is_valid(), serializer.errors)


class TestCameraSerializer(MongoTestCase):
    def setUp(self):
        self.store = Store(store_name="Shop", location_name="City", head="Bob", head_email="bob@example.com").save()

    def test_create_camera(self):
        data = {
            "store": str(self.store.id),  # <-- ObjectId
            "name": "Entrance Cam",
            "ip_address": "192.168.1.10",
            "camera_type": "IP",
            "location": "Entrance",
        }
        serializer = CameraSerializer(data=data)
        # Override the store queryset to use the test DB alias
        serializer.fields['store'].queryset = Store.objects.using('test_serializers').all()
        self.assertTrue(serializer.is_valid(), serializer.errors)
        camera = serializer.save()
        self.assertEqual(camera.name, "Entrance Cam")


class TestCameraLogSerializer(MongoTestCase):
    def setUp(self):
        self.store = Store(store_name="Shop", location_name="City", head="Bob", head_email="bob@example.com").save()
        self.camera = Camera(store=self.store, name="TestCam", ip_address="192.168.1.5", camera_type="IP", location="Hall").save()

    def test_log_serializer_valid(self):
        data = {
            "store": str(self.store.id),  # <-- ObjectId
            "camera": str(self.camera.id),  # <-- ObjectId
            "event_type": "motion",
            "description": "Movement detected",
        }
        serializer = CameraLogSerializer(data=data)
        serializer.fields['store'].queryset = Store.objects.using('test_serializers').all()
        serializer.fields['camera'].queryset = Camera.objects.using('test_serializers').all()
        self.assertTrue(serializer.is_valid(), serializer.errors)
