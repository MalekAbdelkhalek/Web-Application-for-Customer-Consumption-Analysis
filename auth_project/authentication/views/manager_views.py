from rest_framework.views import APIView
from rest_framework.response import Response
from authentication.authentication import JWTAuthentication
from authentication.models import Admin, User
from authentication.serializers import UserSerializer
from mongoengine.queryset.visitor import Q

class LocationUsersView(APIView):
    authentication_classes = [JWTAuthentication]
 
    def get(self, request):
        store_manager = request.user

        if store_manager.role != "Store Manager":
            return Response({"error": "Only store managers can update users."}, status=403)

        location_name = store_manager.location_name

        # Get users in same location but exclude chefs de magasin
        users = User.objects(
            Q(location_name=location_name) & Q(role__ne="Store Manager")
        ).exclude('password')

        serializer = UserSerializer(users, many=True)
        return Response(serializer.data, status=200)
    
class ManagerUpdateUserView(APIView):
    authentication_classes = [JWTAuthentication]

    def put(self, request, user_email):
        store_manager = request.user

        # Restrict access to only Store Managers
        if store_manager.role != "Store Manager":
            return Response({"error": "Only store managers can update users."}, status=403)

        try:
            user = User.objects.get(email=user_email)
        except User.DoesNotExist:
            return Response({"error": "User not found."}, status=404)

        # Ensure same location and not another Store Manager
        if user.location_name != store_manager.location_name or user.role == "Store Manager":
            return Response({"error": "You are not allowed to update this user."}, status=403)

        serializer = UserSerializer(user, data=request.data, partial=True)
        if serializer.is_valid():
            serializer.save()
            return Response({"message": "User updated successfully."}, status=200)
        return Response(serializer.errors, status=400)
    
class ManagerDeleteUserView(APIView):
    authentication_classes = [JWTAuthentication]

    def delete(self, request, user_email):
        store_manager = request.user

        if store_manager.role != "Store Manager":
            return Response({"error": "Only store managers can delete users."}, status=403)

        try:
            user = User.objects.get(email=user_email)
        except User.DoesNotExist:
            return Response({"error": "User not found."}, status=404)

        if user.location_name != store_manager.location_name or user.role == "Store Manager":
            return Response({"error": "You are not allowed to delete this user."}, status=403)

        user.delete()
        return Response({"message": "User deleted successfully."}, status=200)

