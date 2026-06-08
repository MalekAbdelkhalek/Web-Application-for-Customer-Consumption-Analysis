# tasks.py
from celery import shared_task
from authentication.models import Camera, CameraLog
import requests
from datetime import datetime
from requests.exceptions import ConnectTimeout, ConnectionError, ReadTimeout
from authentication.camera_handler.signals import camera_status_changed
from django.utils import timezone
import pytz

def send_camera_status_signal(camera, old_status, new_status):
    """
    Send camera status changed signal with proper error handling
    """
    try:
        print(f"📤 Sending signal: {camera.name} {old_status}→{new_status}")
        camera_status_changed.send(
            sender=camera.__class__,
            camera=camera,
            old_status=old_status,
            new_status=new_status
        )
        print("✅ Signal dispatched successfully!")
    except Exception as e:
        print(f"❌ Failed to send signal: {str(e)}")

@shared_task(bind=True, name='check_camera_status')  # Add bind=True
def check_camera_status(self):
    cameras = Camera.objects.all()
    #time= "on  "+timezone.now().strftime("%B %d, %Y at %I:%M %p")
    time= "at  "+timezone.now().strftime("%Y-%m-%d, %I:%M:%S %p")

    if not cameras:
        print("No cameras found in the database.")
    else:
        print(f"Found {len(cameras)} camera(s) in the database:")
        for cam in cameras:
            print(f'- {cam.name} ({cam.ip_address}) - Status: {cam.status}')

    for camera in cameras:
        old_status = camera.status
        status_changed = False
        description = None

        try:
            # Use IP Webcam's /status.json for lightweight and fast checks
            url = f"http://{camera.ip_address}:8080"
            response = requests.get(url, timeout=2)

            if response.status_code == 200:
                if old_status != 'online':
                    camera.status = 'online'
                    status_changed = True
                    description = f'Camera "{camera.name}" came back online {time}'
            else:
                if old_status != 'offline':
                    camera.status = 'offline'
                    status_changed = True
                    description = f'Camera "{camera.name}" stopped working {time}'

        except (ConnectTimeout, ConnectionError, ReadTimeout) as e:
            if old_status != 'offline':
                camera.status = 'offline'
                status_changed = True
                description = f'Camera "{camera.name}" stopped working  {time} due to connection failed: ({type(e).__name__})'

        except Exception as e:
            if old_status != 'offline':
                camera.status = 'offline'
                status_changed = True
                description = f'Camera "{camera.name}" stopped working  {time} due to an unexpected error'

        finally:
            # Only save if status changed
            if status_changed:
                camera.last_checked = datetime.now()
                camera.save()  # Only executes if status changed
                # ✅ SEND SIGNAL HERE - when status actually changes
                send_camera_status_signal(camera, old_status, camera.status)
                
                # Create log entry
                CameraLog(
                    store=camera.store,
                    camera=camera,
                    event_type='recovery' if camera.status == 'online' else 'failure',
                    description=description
                ).save()
            else:
                # Just update last_checked without full save
                Camera.objects.filter(id=camera.id).update(
                    last_checked=datetime.now()
                )
