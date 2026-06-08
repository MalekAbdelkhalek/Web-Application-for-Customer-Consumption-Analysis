from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from authentication.models import Camera, CameraLog, Store
from authentication.serializers import CameraSerializer
from authentication.authentication import JWTAuthentication
import requests
from datetime import datetime
from django.utils import timezone

def check_role(request):
    if request.user.role != "Technical Manager":
            return Response({"error": "Only technical managers can access to cameras."}, status=403)
    return None

class CameraListCreateView(APIView):
    authentication_classes = [JWTAuthentication]
    def get(self, request):
        role_check = check_role(request)
        if role_check:
            return role_check
        user = request.user  
        try:
            user_store = Store.objects.get(
                store_name=user.store_name,
                location_name=user.location_name
            )
        except (AttributeError, Store.DoesNotExist):
            return Response({
                "error": "Could not determine your store. Please contact administrator."
            }, status=status.HTTP_400_BAD_REQUEST)
        
        cameras = Camera.objects.filter(store=user_store)
        serializer = CameraSerializer(cameras, many=True)
    
        return Response(serializer.data)
    
    def post(self, request):
        role_check = check_role(request)
        if role_check:
            return role_check
        user = request.user
        
        try:
            store = Store.objects.get(
                store_name=user.store_name,
                location_name=user.location_name
            )
        except Store.DoesNotExist:
            return Response({
                "message": "Store not found for your account",
                "error": "store_not_found",
                "details": f"Store: {user.store_name}, Location: {user.location_name}"
            }, status=status.HTTP_404_NOT_FOUND)
        
        request_data = request.data.copy()
        request_data['store'] = str(store.id) 
        
        serializer = CameraSerializer(data=request_data)
        if not serializer.is_valid():
            return Response({
                "message": "Failed to add camera",
                "errors": serializer.errors
            }, status=status.HTTP_400_BAD_REQUEST)
        
        ip_address = serializer.validated_data['ip_address']
        if Camera.objects.filter(ip_address=ip_address):
            return Response({
                "message": "A camera with this IP address already exists",
                "error": "duplicate_ip"
            }, status=status.HTTP_409_CONFLICT)
        
        camera = Camera(
            store=store,  
            name=serializer.validated_data['name'],
            ip_address=ip_address,
            camera_type=serializer.validated_data['camera_type'],
            location=serializer.validated_data['location']
        )
        camera.save()
        
        # Check camera immediately
        check_new_camera(camera)     
        return Response({
            "message": "Camera added successfully",
            "camera_id": str(camera.id),
            "store_id": str(store.id),
            "store_name": store.store_name,
            "location_name": store.location_name
        }, status=status.HTTP_201_CREATED)

class CameraDetailView(APIView):
    authentication_classes = [JWTAuthentication]

    def get_object(self, pk):
        try:
            return Camera.objects.get(pk=pk)
        except Camera.DoesNotExist:
            return None

    def get(self, request, pk):
        role_check = check_role(request)
        if role_check:
            return role_check

        camera = self.get_object(pk)
        if camera:
            serializer = CameraSerializer(camera)
            return Response(serializer.data)
        return Response(status=status.HTTP_404_NOT_FOUND)

    def put(self, request, pk):
        role_check = check_role(request)
        if role_check:
            return role_check
        camera = self.get_object(pk)
        if camera:
            request_data = request.data.copy()
            request_data['store'] = str(camera.store.id) 
            serializer = CameraSerializer(camera, data=request_data)
            if serializer.is_valid():
                serializer.save()
                return Response({"message": "Camera updated successfully"}, status=status.HTTP_200_OK)
            return Response({
                "message": "Failed to update camera",
                "errors": serializer.errors
            }, status=status.HTTP_400_BAD_REQUEST)
        return Response({"message": "Camera not found"}, status=status.HTTP_404_NOT_FOUND)

    def delete(self, request, pk):
        role_check = check_role(request)
        if role_check:
            return role_check 
        camera = self.get_object(pk)
        if camera:
            CameraLog.objects.filter(camera=camera).delete()
            
            # Then delete the camera itself
            camera.delete()
            return Response(status=status.HTTP_204_NO_CONTENT)
        return Response(status=status.HTTP_404_NOT_FOUND)

class ToggleCameraStatusView(APIView):
    authentication_classes = [JWTAuthentication]
    def post(self, request, camera_id):
        print(request)
        role_check = check_role(request)
        if role_check:
            return role_check
        try:
            camera = Camera.objects.get(id=camera_id)
        except Camera.DoesNotExist:
            return Response({"error": "Camera not found"}, status=status.HTTP_404_NOT_FOUND)

        # Toggle the status directly in DB without triggering signals
        new_status = not camera.is_active
        Camera.objects.filter(id=camera.id).update(is_active=new_status)

        return Response({
            "message": "Camera status updated successfully",
            "camera_id": str(camera.id),
            "is_active": new_status
        }, status=status.HTTP_200_OK)
    
class DeactivateAllCamerasView(APIView):
    authentication_classes = [JWTAuthentication]
    
    def post(self, request):
        role_check = check_role(request)
        if role_check:
            return role_check
        
        user = request.user
        try:
            user_store = Store.objects.get(
                store_name=user.store_name,
                location_name=user.location_name
            )
        except Store.DoesNotExist:
            return Response({
                "message": "Store not found for your account",
                "error": "store_not_found"
            }, status=status.HTTP_404_NOT_FOUND)
        
        # Get active cameras only for this user's store
        active_cameras = Camera.objects.filter(store=user_store, is_active=True)
        count = active_cameras.count()

        if count == 0:
            return Response({
                "message": "No active cameras found in your store",
                "deactivated_count": 0,
                "store_name": user_store.store_name
            }, status=status.HTTP_200_OK)

        # Deactivate all active cameras in this store
        updated = Camera.objects.filter(store=user_store, is_active=True).update(
            is_active=False,
            status='offline'  # Also set status to offline
        )

        return Response({
            "message": f"Successfully deactivated {updated} cameras in {user_store.store_name}",
            "deactivated_count": updated,
        }, status=status.HTTP_200_OK)

class CameraStatusView(APIView):
    authentication_classes = [JWTAuthentication]
    def get(self, request):
        role_check = check_role(request)
        if role_check:
            return role_check
        cameras = Camera.objects.all()
        data = [{'id': str(cam.id), 'status': cam.status} for cam in cameras]
        return Response(data) 

def check_new_camera(camera):

    description = None
    try:
        url = f"http://{camera.ip_address}:8080/status.json"  
        response = requests.get(url, timeout=3)
        time= "at  "+timezone.now().strftime("%Y-%m-%d, %I:%M:%S %p")

        if response.status_code == 200:
            camera.status = 'online'
            description = f'Camera "{camera.name}" started working {time}'
        else:
            camera.status = 'offline'
            description = f"Camera '{camera.name}' didn't work {time}"

    except requests.exceptions.RequestException as e:
        camera.status = 'offline'
        description = f'Camera "{camera.name}" connection failed ({type(e).__name__})'

    finally:
        camera.last_checked = datetime.now()
        camera.save()

        if description:
            CameraLog(
                camera=camera,
                event_type='success' if camera.status == 'online' else 'failure',
                description=description
            ).save()
