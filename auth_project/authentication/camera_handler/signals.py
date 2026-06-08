# signals.py
'''from django.dispatch import receiver
from django.db.models.signals import post_save
from authentication import models
from channels.layers import get_channel_layer
from asgiref.sync import async_to_sync

import logging
logger = logging.getLogger(__name__)

@receiver(post_save, sender=models.Camera)
def camera_status_changed(sender, instance, **kwargs):
    print("🛑 Signal triggered for camera:", instance.id, instance.status)  # DEBUG
    logger.warning(f"🛑 Signal triggered for camera: {instance.id} {instance.status}")

    channel_layer = get_channel_layer()
    async_to_sync(channel_layer.group_send)(
        "camera_status",
        {
            "type": "camera_status_update",
            "id": str(instance.id),
            "status": instance.status
        }
    )

from django.core.signals import request_started
from django.dispatch import receiver

@receiver(request_started)
def test_signal(sender, **kwargs):
    print("🔥 TEST SIGNAL FIRED!")  # Should appear on ANY page load'''
# authentication/camera_handler/signals.py
from django.dispatch import Signal
import logging

logger = logging.getLogger(__name__)

camera_status_changed = Signal()

def debug_signal_receivers():
    """Simplified debug that confirms functionality"""
    print("\n=== SIGNAL RECEIVER STATUS ===")
    print(f"Total receivers: {len(camera_status_changed.receivers)}")
    
    # Test if receivers work by sending a test signal
    from django.test import RequestFactory
    from authentication.models import Camera
    test_cam = Camera(name="test", ip_address="127.0.0.1", location="test")
    print("\nSending test signal...")
    camera_status_changed.send(
        sender=Camera,
        camera=test_cam,
        old_status="offline",
        new_status="online"
    )
    print("=== TEST COMPLETE ===\n")