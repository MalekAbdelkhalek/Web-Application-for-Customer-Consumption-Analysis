# consumers.py
from channels.generic.websocket import AsyncJsonWebsocketConsumer
from channels.db import database_sync_to_async

class CameraStatusConsumer(AsyncJsonWebsocketConsumer):
    async def connect(self):
        try:
            await self.accept()
            await self.channel_layer.group_add(
                "camera_status",  # Must match group name in signals
                self.channel_name
            )
            print(f"[WebSocket] Connected: {self.channel_name}")
        except Exception as e:
            print(f"[WebSocket] Connection error: {str(e)}")
            await self.close()

    async def disconnect(self, close_code):
        try:
            await self.channel_layer.group_discard(
                "camera_status",
                self.channel_name
            )
            print(f"[WebSocket] Disconnected: {self.channel_name} (code: {close_code})")
        except Exception as e:
            print(f"[WebSocket] Disconnection error: {str(e)}")

    async def camera_status_update(self, event):
        """Handles our custom status updates"""
        try:
            print('here')
            await self.send_json({
                'type': 'status_change',
                'data': {
                    'id': event['id'],
                    'name': event['name'],
                    'old_status': event.get('old_status'),
                    'new_status': event['new_status'],
                    'last_checked': event['last_checked']
                }
            })
            print(f"[WebSocket] Sent update for camera {event['name']}: {event['new_status']}")
        except Exception as e:
            print(f"[WebSocket] Message send error: {str(e)}")
    # NEW: Handle cameras add camera and no need to send notif
    async def cameras_refresh(self, event):
        """Notifies frontend that cameras list needs refresh"""
        try:
            await self.send_json({
                'type': 'refresh_cameras',
                'data': {
                    'message': event.get('message', 'cameras_updated'),
                    'timestamp': event.get('timestamp')
                }
            })
            print(f"[WebSocket] Sent cameras refresh signal to frontend")
        except Exception as e:
            print(f"[WebSocket] Refresh message error: {str(e)}")

    '''@database_sync_to_async
    def get_camera_status(self, camera_id):
        try:
            from authentication.models import Camera
            camera = Camera.objects.get(id=camera_id)
            return {
                'id': str(camera.id),
                'status': camera.status,
                'last_checked': camera.last_checked.isoformat()
            }
        except Camera.DoesNotExist:
            print(f"[WebSocket] Camera {camera_id} not found")
            return None'''