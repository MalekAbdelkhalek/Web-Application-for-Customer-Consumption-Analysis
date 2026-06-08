
from rest_framework.views import APIView
from rest_framework.response import Response
from authentication.authentication import JWTAuthentication
from authentication.email_utils import send_invite_email
from authentication.jwt_utils import generate_invite_token
from rest_framework.response import Response
from authentication.models import Admin, User
from authentication.serializers import InviteChefSerializer, InviteUserSerializer

class InviteChefView(APIView):
    authentication_classes = [JWTAuthentication]

    def post(self, request):
        serializer = InviteChefSerializer(data=request.data)
        if not serializer.is_valid():
            return Response(serializer.errors, status=400)
        admin = request.user
        email = serializer.validated_data['email']
        location_name = serializer.validated_data['location_name']
        store_name = serializer.validated_data['store_name']
 
        token = generate_invite_token(email, "Store Manager", location_name, store_name, issuer_email=admin.email)

        # Check if user already exists
        user_exists = User.objects(email=email).first() or Admin.objects(email=email).first()

        # Choose path depending on existence
        path = "login" if user_exists else "signup"
        invite_link = f"http://localhost:3000/{path}/?token={token}"

        # Send email
        try:
            print(store_name)
            print(location_name)
            send_invite_email(email, invite_link, "Chef de Magazin", store_name, location_name)
        except Exception as e:
            return Response({"error": f"Erreur d’envoi d’email: {str(e)}"}, status=500)

        return Response({
            "message": f"Invitation envoyée à {email}",
            "invite_token": token
        }, status=200)
    

class InviteUserView(APIView):
    authentication_classes = [JWTAuthentication]

    def post(self, request):
        serializer = InviteUserSerializer(data=request.data)
        if not serializer.is_valid():
            return Response(serializer.errors, status=400)

        inviter = request.user  # The manager making the request

        print(request.user.location_name)
        
        # Extract or fall back to manager's data
        email = serializer.validated_data['email']
        role = serializer.validated_data['role']
        location_name = serializer.validated_data.get('location_name') or request.user.location_name
        store_name = serializer.validated_data.get('store_name') or request.user.store_name
        print(location_name)
        print(store_name)
        if inviter.role != "Store Manager":
            return Response({"error": "Only Store Managers can invite users"}, status=403)

        allowed_roles = ["Data Consultant", "Technical Manager", "Marketing Manager"]
        if role not in allowed_roles:
            return Response({"error": f"Role '{role}' is not allowed"}, status=403)


        token = generate_invite_token(
            email=email,
            role=role,
            location_name=location_name,
            store_name=store_name,
            issuer_email=inviter.email
        )
        token = generate_invite_token(
            email=email,
            role=role,
            location_name=location_name,
            store_name=store_name,
            issuer_email=inviter.email
        )

        # Check if user already exists
        user_exists = User.objects(email=email).first() or Admin.objects(email=email).first()

        # Choose path depending on existence
        path = "login" if user_exists else "signup"
        invite_link = f"http://localhost:3000/{path}/?token={token}"

        try:
            send_invite_email(email, invite_link, role, store_name, location_name)
            return Response({
                "message": f"Invitation sent to {email}",
                "invite_token": token
            }, status=200)
        except Exception as e:
            return Response({"error": f"Email failed: {str(e)}"}, status=500)