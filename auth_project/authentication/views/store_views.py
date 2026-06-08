from rest_framework.views import APIView
from rest_framework.response import Response
from authentication.auth_manager import AuthManager
from authentication.authentication import JWTAuthentication
from rest_framework.response import Response
from authentication.models import Admin, Store, User
from authentication.serializers import StoreSerializer
from mongoengine.errors import DoesNotExist


class AddStoreView(APIView):
    authentication_classes = [JWTAuthentication]

    def post(self, request):
        # Check if user is admin
        if not isinstance(request.user, Admin):
            return Response({"error": "Only admin can add locations."}, status=403)

        # Check for existing store with same name and location
        store_name = request.data.get('store_name')
        location_name = request.data.get('location_name')
        
        if Store.objects.filter(store_name=store_name, location_name=location_name):
            return Response({
                "message": "This store is already added",
                "code": "duplicate_store"
            }, status=409)  # 409 Conflict is appropriate for duplicate resources

        # Validate and save
        serializer = StoreSerializer(data=request.data)
        if serializer.is_valid():
            serializer.save()
            return Response({"message": "Store added successfully."}, status=201)

        return Response(serializer.errors, status=400)


class ListStoresView(APIView):
    authentication_classes = [JWTAuthentication]

    def get(self, request):
        locations = Store.objects()
        data = [{"id": str(loc.id), "location_name": loc.location_name, "store_name": loc.store_name, "head": loc.head, "head_email": loc.head_email, "created_at": loc.created_at} for loc in locations]
        return Response(data, status=200)

class UpdateStoreView(APIView):
    authentication_classes = [JWTAuthentication]

    def put(self, request, store_id):
        if not isinstance(request.user, Admin):
            return Response({"error": "Only admin can update locations."}, status=403)

        try:
            store = Store.objects.get(id=store_id)
        except Store.DoesNotExist:
            return Response({"error": "Store not found."}, status=404)
        
        newStore_name = request.data.get('store_name')
        newLocation_name = request.data.get('location_name')
        print(store_id)
        
        if Store.objects.filter(
            store_name=newStore_name,
            location_name=newLocation_name,
            id__ne=store_id  # <-- exclude by saying "id not equal to"
        ):  # Correct way to exclude:
            return Response({
                "message": "Store with these information already exists",
                "code": "duplicate_store"
            }, status=409)  # 409 Conflict is appropriate for duplicate resources

        serializer = StoreSerializer(store, data=request.data, partial=True)
        if serializer.is_valid():
            serializer.save()
            return Response({"message": "Store updated successfully."}, status=200)

        return Response(serializer.errors, status=400)


class DeleteStoreView(APIView):
    authentication_classes = [JWTAuthentication]

    def delete(self, request, store_id):
        if request.user == Admin:
            return Response({"error": "Only admin can delete locations."}, status=403)

        try:
            # Get the store
            store = Store.objects.get(id=store_id)
            store_name = store.store_name
            
            # Get all users associated with this store
            store_users = User.objects.filter(store=store)
            user_count = store_users.count()
            
            # Print users to be deleted (for debugging/logging)
            print(f"Store '{store_name}' to be deleted. Associated users:")
            for user in store_users:
                print(f"  - User Email: {user.email}")
            
            # Delete all users associated with the store
            deleted_count = store_users.delete()
            print(f"Deleted {deleted_count} user(s) associated with store '{store_name}'")
            
            # Delete the store itself
            store.delete()
            print(f"Store '{store_name}' deleted successfully")
            
            return Response({
                "message": f"Store '{store_name}' and its {user_count} users deleted successfully."
            }, status=200)
        except DoesNotExist:
            return Response({"error": "Store not found."}, status=404)
