from rest_framework.views import APIView
from rest_framework.response import Response
from authentication.authentication import JWTAuthentication
from authentication.models import Admin, User
from django.http import FileResponse

from authentication.serializers import UserSerializer


class GetAdminInfoView(APIView):
    authentication_classes = [JWTAuthentication]

    def get(self, request):
        admin = request.user
        return Response({
            "email": admin.email,
            "first_name": admin.first_name,
            "last_name": admin.last_name,
            "profession": admin.profession, 
            "phone_number": admin.phone_number,
            "photo": request.build_absolute_uri(f"/api/admin/photo/{admin.id}/")
        }, status=200)
    
class EditAdminInfoView(APIView):
    authentication_classes = [JWTAuthentication]

    def put(self, request): 
        admin = request.user
        print(request.data)

        # Update fields if provided
        admin.first_name = request.data.get("first_name", admin.first_name)
        admin.last_name = request.data.get("last_name", admin.last_name)
        admin.profession = request.data.get("profession", admin.profession)
        admin.phone_number = request.data.get("phone_number", admin.phone_number)

        if request.FILES.get("photo"):
            admin.photo.replace(request.FILES["photo"])

        admin.save()
        return Response({"message": "Admin info updated successfully."}, status=200)

class AdminPhotoView(APIView):
    def get(self, request, admin_id):
        try:
            admin = Admin.objects.get(id=admin_id)
            if admin.photo:
                return FileResponse(admin.photo, content_type='image/jpeg')
            else:
                return Response({"error": "No photo found"}, status=404)
        except Admin.DoesNotExist:
            return Response({"error": "Admin not found"}, status=404)
        

class AdminGetAllUsersView(APIView):
    authentication_classes = [JWTAuthentication]

    def get(self, request):
        if not isinstance(request.user, Admin):
            return Response({"error": "Only admin can access this."}, status=403)

        users = User.objects.all()
        serializer = UserSerializer(users, many=True)
        return Response(serializer.data, status=200)

class AdminUpdateUserView(APIView):
    authentication_classes = [JWTAuthentication]

    def put(self, request, user_email):
        if not isinstance(request.user, Admin):
            return Response({"error": "Only admin can update users."}, status=403)

        try:
            user = User.objects.get(email=user_email)
        except User.DoesNotExist:
            return Response({"error": "User not found."}, status=404)

        serializer = UserSerializer(user, data=request.data, partial=True)
        if serializer.is_valid():
            serializer.save()
            return Response({"message": "User updated successfully."}, status=200)
        return Response(serializer.errors, status=400)


class AdminDeleteUserView(APIView):
    authentication_classes = [JWTAuthentication]

    def delete(self, request, user_email):
        if not isinstance(request.user, Admin):
            return Response({"error": "Only admin can delete users."}, status=403)

        try:
            user = User.objects.get(email=user_email)
            user.delete()
            return Response({"message": "User deleted successfully."}, status=200)
        except User.DoesNotExist:
            return Response({"error": "User not found."}, status=404)
        
    
