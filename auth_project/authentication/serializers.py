# authentication/serializers.py

from rest_framework import serializers
from .models import Admin, Store, VerificationCode, Camera
from bson import ObjectId

class AdminLoginSerializer(serializers.Serializer):
    email = serializers.EmailField()
    password = serializers.CharField()

class VerifyCodeSerializer(serializers.Serializer):
    email = serializers.EmailField()
    code = serializers.CharField()

    def validate(self, data):
        from authentication.models import Admin

        try:
            verification = VerificationCode.objects.get(
                email=data["email"], code=data["code"], purpose="login"
            )
        except VerificationCode.DoesNotExist:
            raise serializers.ValidationError("Invalid code.")

        if verification.is_expired():
            verification.delete()
            raise serializers.ValidationError("Code expired.")

        data["admin"] = Admin.objects.get(email=data["email"]) 
        return data

class ChangePasswordSerializer(serializers.Serializer):
    current_password = serializers.CharField(required=True)
    new_password = serializers.CharField(required=True, min_length=6)

    def validate_current_password(self, value):
        user = self.context["user"]  
        if not user.check_password(value):
            raise serializers.ValidationError("Current password is incorrect.")
        return value

    
class InviteChefSerializer(serializers.Serializer):
    email = serializers.EmailField()
    location_name = serializers.CharField()
    store_name = serializers.CharField()

class InviteUserSerializer(serializers.Serializer):
    email = serializers.EmailField()
    role = serializers.ChoiceField(choices=["Store Manager", "Technical Manager", "Data Consultant", "Marketing Manager"])
    location_name = serializers.CharField(required=False) 
    store_name = serializers.CharField(required=False)   

class StoreSerializer(serializers.Serializer):
    store_name = serializers.CharField(required=True)
    location_name = serializers.CharField(required=True)
    head = serializers.CharField(required=True)
    head_email = serializers.CharField(required=True)

    def create(self, validated_data):
        return Store(**validated_data).save()
    def update(self, instance, validated_data):
        for field in ['store_name', 'location_name', 'head', 'head_email']:
            if field in validated_data:
                setattr(instance, field, validated_data[field])
        instance.save()
        return instance

class UserSerializer(serializers.Serializer):
    id = serializers.CharField()
    email = serializers.EmailField()
    store = serializers.PrimaryKeyRelatedField(queryset=Store.objects.all(), write_only=True)    
    store_name = serializers.CharField(source='store.store_name', read_only=True)
    location_name = serializers.CharField(source='store.location_name', read_only=True)
    first_name = serializers.CharField()
    last_name = serializers.CharField()
    phone_number = serializers.CharField()
    role = serializers.CharField()
    created_at = serializers.DateTimeField()

    def update(self, instance, validated_data):
        for field in ['email', 'first_name', 'last_name', 'phone_number', "role"]:
            if field in validated_data:
                setattr(instance, field, validated_data[field])
        instance.save()
        return instance

class CameraSerializer(serializers.Serializer):
    id = serializers.CharField(read_only=True)
    # accept ID as string in JSON, resolve to Store object in validate_store
    store = serializers.CharField(write_only=True)
    store_name = serializers.CharField(source='store.store_name', read_only=True)
    name = serializers.CharField(max_length=100)
    ip_address = serializers.CharField()
    camera_type = serializers.CharField()
    location = serializers.CharField()
    status = serializers.CharField(read_only=True)
    last_checked = serializers.DateTimeField(read_only=True)
    is_active = serializers.BooleanField(read_only=True)

    def validate_store(self, value):
        """Convert store id (string) -> Store object or raise ValidationError."""
        # If tests/views pass a Store already, return it
        if isinstance(value, Store):
            return value
        try:
            oid = ObjectId(str(value))
        except Exception:
            raise serializers.ValidationError("Invalid store id format")

        try:
            # This uses whatever alias Store is configured with (test DB or real DB)
            store = Store.objects.get(id=oid)
            return store
        except Store.DoesNotExist:
            raise serializers.ValidationError("Store not found")

    def create(self, validated_data):
        # validated_data['store'] is now a Store instance (because validate_store returned it)
        store = validated_data.pop('store')
        camera = Camera.objects.create(store=store, **validated_data)
        return camera

    def update(self, instance, validated_data):
        # remove store if present (we don't want to replace it here)
        validated_data.pop('store', None)
        instance.name = validated_data.get('name', instance.name)
        instance.ip_address = validated_data.get('ip_address', instance.ip_address)
        instance.camera_type = validated_data.get('camera_type', instance.camera_type)
        instance.location = validated_data.get('location', instance.location)
        instance.save()
        return instance



class CameraLogSerializer(serializers.Serializer):
    id = serializers.CharField(read_only=True)
    store = serializers.PrimaryKeyRelatedField(queryset=Store.objects.all(), write_only=True)
    camera = serializers.PrimaryKeyRelatedField(queryset=Camera.objects.all(), write_only=True)  
    store_name = serializers.CharField(source='store.store_name', read_only=True)
    camera_name = serializers.CharField(source='camera.name', read_only=True)
    event_type = serializers.CharField()
    description = serializers.CharField()
    timestamp = serializers.DateTimeField(read_only=True)




