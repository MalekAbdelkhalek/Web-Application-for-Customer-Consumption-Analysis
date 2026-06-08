from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from authentication.models import CameraLog, Store
from authentication.serializers import CameraLogSerializer
from authentication.authentication import JWTAuthentication

def check_role(request):
    if request.user.role != "Technical Manager":
            return Response({"error": "Only technical managers can access to cameras."}, status=403)
    return None

class CameraLogsListView(APIView):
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
        
        camera_logs = CameraLog.objects.filter(store=user_store).order_by('-timestamp')
        serializer = CameraLogSerializer(camera_logs, many=True)
        return Response(serializer.data)

class CameraLogsDeleteView(APIView):
    authentication_classes = [JWTAuthentication] 
    def get_object(self, id):
        try:
            return CameraLog.objects.get(pk=id)
        except CameraLog.DoesNotExist:
            return None
    def delete(self, request, id):
        role_check = check_role(request)
        if role_check:
            return role_check
        cameraLog = self.get_object(id)
        if cameraLog:
            cameraLog.delete()
            return Response(status=status.HTTP_204_NO_CONTENT)
        return Response(status=status.HTTP_404_NOT_FOUND)
    
class CameraLogsDeleteAllView(APIView):
    authentication_classes = [JWTAuthentication]
    
    def delete(self, request):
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
        
        # Delete all camera logs
        deleted_count = CameraLog.objects.filter(store=user_store).delete()
        
        # deleted_count is a tuple: (number_deleted, {model: count})
        # For single model deletes, it's usually (count, {})
        count = deleted_count[0] if isinstance(deleted_count, tuple) else deleted_count
        
        return Response({
            "message": f"Successfully deleted all camera logs",
            "deleted_count": count
        }, status=status.HTTP_200_OK)