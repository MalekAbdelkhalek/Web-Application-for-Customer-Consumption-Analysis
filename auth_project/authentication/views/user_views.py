from rest_framework.views import APIView
from rest_framework.response import Response
from authentication.authentication import JWTAuthentication
from authentication.models import Admin, User
from authentication.serializers import UserSerializer
from mongoengine.queryset.visitor import Q


class UserProfileView(APIView):
    authentication_classes = [JWTAuthentication]

    def get(self, request):
        user = request.user
        data = {
            "id": str(user.id),
            "email": user.email,
            "first_name": getattr(user, "first_name", ""),
            "last_name": getattr(user, "last_name", ""),
            "phone_number": getattr(user, "phone_number", ""),
        }
        return Response(data)

    def put(self, request):
        user = request.user

        if getattr(user, "role", "admin") == "admin":
            return Response({"error": "Admins cannot update their profile."}, status=403)

        first_name = request.data.get("first_name")
        last_name = request.data.get("last_name")
        phone_number = request.data.get("phone_number")

        if first_name:
            user.first_name = first_name
        if last_name:
            user.last_name = last_name
        if phone_number:
            user.phone_number = phone_number

        user.save()

        return Response({"message": "Profile updated successfully."})


class DeleteOwnAccountView(APIView):
    authentication_classes = [JWTAuthentication]

    def delete(self, request):
        user = request.user

        if isinstance(request.user, Admin):
            return Response({"error": "Admins are not allowed to delete their accounts."}, status=403)

        try:
            user.delete()
            return Response({"message": "Account deleted successfully."}, status=200)
        except Exception as e:
            return Response({"error": f"Failed to delete account: {str(e)}"}, status=500)
    
