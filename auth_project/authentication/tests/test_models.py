from django.test import TestCase
from mongoengine import connect, disconnect
import mongomock
from authentication.models import Store, User, Admin, BlacklistedToken, VerificationCode, Camera, CameraLog
import uuid

class MongoTestCase(TestCase):
    @classmethod
    def setUpClass(cls):
        super().setUpClass()
        cls._mongo_alias = f"test_models"
        disconnect(alias=cls._mongo_alias)
        connect(
            db="testdb",
            host="mongodb://localhost",
            alias=cls._mongo_alias,
            mongo_client_class=mongomock.MongoClient
        )
        # Patch all models to use test alias
        for model in [Store, User, Admin, BlacklistedToken, VerificationCode, Camera, CameraLog]:
            model._meta['db_alias'] = cls._mongo_alias

    @classmethod
    def tearDownClass(cls):
        # Drop collections only in test alias
        for model in [Store, User, Admin, BlacklistedToken, VerificationCode, Camera, CameraLog]:
            model.objects.using(cls._mongo_alias).delete()
        disconnect(alias=cls._mongo_alias)
        super().tearDownClass()

# --- Tests ---
class StoreUserTests(MongoTestCase):
    def test_store_insertion_and_retrieval(self):
        store = Store(
            store_name="Main Store",
            location_name="City Center",
            head="John Manager",
            head_email="john@test.com"
        )
        print("Database name:", Store._get_db().name)
        store.save()
        fetched = Store.objects.first()
        self.assertEqual(fetched.store_name, "Main Store")

    def test_user_crud(self):
        store = Store(
            store_name="Tech Shop",
            location_name="Central",
            head="Alice",
            head_email="alice@test.com"
        ).save()

        user = User(
            email="bob@test.com",
            store=store,
            first_name="Bob",
            last_name="Smith",
            phone_number="123456789",
            password="secret",
            role="Store Manager",
            location_name="Central",
            store_name="Tech Shop"
        )
        user.set_password("pass123")
        user.save()

        # Read
        fetched = User.objects(email="bob@test.com").first()
        self.assertTrue(fetched.check_password("pass123"))

        # Update
        fetched.first_name = "Bobby"
        fetched.save()
        self.assertEqual(User.objects.first().first_name, "Bobby")

        # Delete
        fetched.delete()
        self.assertEqual(User.objects.count(), 0)


class AdminTests(MongoTestCase):
    def test_admin_password(self):
        admin = Admin(
            email="admin@test.com",
            first_name="Admin",
            last_name="User",
            phone_number="999",
            profession="Manager"
        )
        admin.set_password("securepass")
        admin.save()

        fetched = Admin.objects.first()
        self.assertTrue(fetched.check_password("securepass"))
        self.assertFalse(fetched.check_password("wrongpass"))


class TokenTests(MongoTestCase):
    def test_blacklisted_token(self):
        token = BlacklistedToken(token="abc123")
        token.save()

        fetched = BlacklistedToken.objects.first()
        self.assertEqual(fetched.token, "abc123")


class VerificationCodeTests(MongoTestCase):
    def test_verification_code_expiry(self):
        code = VerificationCode(email="test@test.com", code="1234", purpose="signup")
        code.save()

        fetched = VerificationCode.objects.first()
        self.assertIn(fetched.purpose, ["signup", "login"])
        self.assertIsInstance(fetched.is_expired(), bool)


class CameraTests(MongoTestCase):
    def test_camera_and_log(self):
        store = Store(
            store_name="Video Store",
            location_name="East Side",
            head="Cam Head",
            head_email="cam@test.com"
        ).save()

        camera = Camera(
            store=store,
            name="Front Door",
            ip_address="192.168.1.10",
            camera_type="IP",
            location="Entrance",
            status="online",
            is_active=True
        )
        camera.save()

        self.assertIn("Front Door", str(camera))

        # Add a log
        log = CameraLog(
            store=store,
            camera=camera,
            event_type="failure",
            description="Camera went offline"
        )
        log.save()

        fetched_log = CameraLog.objects.first()
        self.assertEqual(fetched_log.event_type, "failure")
