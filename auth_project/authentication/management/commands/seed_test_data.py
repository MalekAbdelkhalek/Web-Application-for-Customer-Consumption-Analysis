from django.core.management.base import BaseCommand
from django.utils import timezone
from django.contrib.auth.hashers import make_password
from authentication.models import Admin, User, Store, Camera  
from django.core.files import File
from pathlib import Path

class Command(BaseCommand):
    help = "Seed test data for Cypress E2E tests."

    def handle(self, *args, **options):
        print("Seeding test data...")

        now = timezone.now()

        # -----------------------------
        # Create Admin
        # -----------------------------
        admin = Admin(
            email="testAdmin@example.com",
            password=make_password("Testadmin@123"),
            first_name="Test",
            last_name="Admin",
            phone_number="12345678",
            profession="PDG",
        )
        # Assign the image
        photo_path = Path(__file__).resolve().parent.parent.parent / "test_data" / "test_admin_photo.png"

        with open(photo_path, "rb") as f:
            admin.photo.put(f, content_type="image/png")  # use .put() for MongoEngine FileField

        # Save the document
        admin.save()
        print("✅ Created admin: testAdmin@example.com")

        # -----------------------------
        # Create Store
        # -----------------------------
        store = Store(
            store_name="Test Store",
            location_name="Test Location",
            head="testChef",
            head_email="testChef@gmail.com",
            created_at=now
        )
        store.save()
        print("✅ Created store: Test Store")

        # -----------------------------
        # Create Store Manager
        # -----------------------------
        chef = User(
            email="testChef@example.com",
            first_name="Test",
            last_name="Chef",
            phone_number="12345678",
            password=make_password("Testchef@123"),
            role="Store Manager",
            location_name="Test Location",
            store_name="Test Store",
            store=store,
            created_at=now
        )
        chef.save()
        print("✅ Created store manager: testChef@example.com")

        # -----------------------------
        # Create Technical Manager
        # -----------------------------
        tech = User(
            email="testTechnicalMan@example.com",
            first_name="Test",
            last_name="TechnicalMan",
            phone_number="12345678",
            password=make_password("Testtechnicalman@123"),
            role="Technical Manager",
            location_name="Test Location",
            store_name="Test Store",
            store=store,
            created_at=now
        )
        tech.save()
        print("✅ Created technical manager: testTechnicalMan@example.com")

        # -----------------------------
        # Create Camera
        # -----------------------------
        camera = Camera(
            name="Test Camera",
            store=store,
            ip_address="192.168.1.12",
            camera_type="IP",
            location="Test Location",
            status="offline",
            last_checked=now,
            is_active=False
        )
        camera.save()
        print("✅ Created camera: Test Camera")

        print("🎯 Test data seeded successfully!")
