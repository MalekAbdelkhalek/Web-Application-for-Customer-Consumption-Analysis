#receivers.py
from asgiref.sync import async_to_sync
from channels.layers import get_channel_layer
from django.dispatch import receiver
from django.utils import timezone
import logging

from authentication.models import Camera, CameraLog
from authentication.camera_handler.signals import camera_status_changed

logger = logging.getLogger(__name__)

@receiver(camera_status_changed)
def log_camera_status_change(sender, camera, old_status, new_status, **kwargs):
    print(f"\n📝 LOG RECEIVER TRIGGERED: {camera.id} {old_status}→{new_status}")
    try:
        logger.info(f"Logged status change for camera {camera.id}")
    except Exception as e:
        logger.error(f"Failed to log camera status: {str(e)}")

@receiver(camera_status_changed)
def push_camera_status_change(sender, camera, old_status, new_status, **kwargs):
    print(f"\n📡 WS RECEIVER TRIGGERED: {camera.id} {old_status}→{new_status}")
    try:
        channel_layer = get_channel_layer()
        async_to_sync(channel_layer.group_send)(
            "camera_status",  # Group name must match consumer
            {
                "type": "camera_status_update",  # Must match consumer method
                "id": str(camera.id),
                'name': camera.name,
                "old_status": old_status,
                "new_status": new_status,
                "last_checked": camera.last_checked.isoformat()
            }
        )
    except Exception as e:
        logger.error(f"WebSocket push failed: {str(e)}")