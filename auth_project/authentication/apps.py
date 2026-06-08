#apps.py
from django.apps import AppConfig


class AuthenticationConfig(AppConfig):
    default_auto_field = 'django.db.models.BigAutoField'
    name = 'authentication'

    def ready(self):
        # Import tasks to register them with Celery
        import authentication.camera_handler.tasks
        #print("Tasks imported ✅")
        try:
            from authentication.camera_handler import receivers
            #print(f"✅ Successfully imported receivers from: {receivers.__file__}")
            
            # Verify registration
            from .camera_handler.signals import camera_status_changed
            #print(f"Registered {len(camera_status_changed.receivers)} receiver(s)")
        except Exception as e:
            print(f"❌ Receiver import failed: {str(e)}")

        
  