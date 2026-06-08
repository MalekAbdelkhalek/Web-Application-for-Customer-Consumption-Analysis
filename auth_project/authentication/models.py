#models.py
from django.db import models
from django.contrib.auth.models import BaseUserManager
from mongoengine import Document, StringField, EmailField, DateTimeField, FileField, BooleanField, ReferenceField
from django.contrib.auth.hashers import make_password, check_password
from datetime import datetime

class AdminManager(BaseUserManager):
    def create_user(self, email, password=None):
        if not email:
            raise ValueError("Admin must have an email address")
        user = self.model(email=self.normalize_email(email))
        user.set_password(password)
        user.save(using=self._db)
        return user

class Admin(Document):
    email = EmailField(required=True, unique=True)
    password = StringField(required=True)
    first_name = StringField(required=True)
    last_name = StringField(required=True)
    phone_number = StringField(required=True)
    profession = StringField(required=True)  
    photo = FileField(required=False)

    def set_password(self, raw_password):
        self.password = make_password(raw_password)

    def check_password(self, raw_password):
        return check_password(raw_password, self.password)
    
class BlacklistedToken(Document):
    token = StringField(required=True, unique=True)
    blacklisted_at = DateTimeField(default=datetime.utcnow)

import datetime

class Store(Document):
    store_name = StringField(required=True, unique=False)
    location_name = StringField(required=True, unique=False)
    head = StringField(required=True, unique=False)
    head_email = StringField(required=True, unique=False)
    created_at = DateTimeField(default=datetime.datetime.utcnow)

class User(Document):
    email = EmailField(required=True, unique=True)
    store = ReferenceField(Store)
    first_name = StringField(required=True)
    last_name = StringField(required=True)
    phone_number = StringField(required=True)
    password = StringField(required=True)
    role = StringField(choices=["Store Manager", "Technical Manager", "Data Consultant", "Marketing Manager"])
    location_name = StringField(required=True)
    store_name = StringField(required=True)
    created_at = DateTimeField(default=datetime.datetime.utcnow)

    def set_password(self, raw_password):
        self.password = make_password(raw_password)

    def check_password(self, raw_password):
        return check_password(raw_password, self.password)

class VerificationCode(Document):
    email = StringField(required=True)
    code = StringField(required=True)
    purpose = StringField(required=True)  # "signup" or "login"
    created_at = DateTimeField(default=datetime.datetime.utcnow)

    def is_expired(self):
        return self.created_at + datetime.timedelta(minutes=15) < datetime.datetime.utcnow()
        #return self.created_at + datetime.timedelta(seconds=20) < datetime.datetime.utcnow()


class Camera(Document):
    store = ReferenceField(Store)
    name = StringField(required=True, max_length=100)
    ip_address = StringField(required=True, unique=True)
    camera_type = StringField(choices=('IP', 'RTSP', 'HTTP'), default='IP')
    location = StringField(required=True)
    status = StringField(choices=('online', 'offline'), default='offline')
    last_checked = DateTimeField(default=datetime.datetime.utcnow)
    is_active = BooleanField(default=False)

    def __str__(self):
        return f'{self.name} ({self.status})'

class CameraLog(Document):
    store = ReferenceField(Store)
    camera = ReferenceField(Camera)
    store = ReferenceField(Store)
    event_type = StringField(choices=('failure', 'recovery', 'success'))
    description = StringField()
    timestamp = DateTimeField(default=datetime.datetime.utcnow)





