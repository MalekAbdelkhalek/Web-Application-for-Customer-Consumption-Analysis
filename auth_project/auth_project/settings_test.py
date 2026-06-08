from .settings import *  # import everything from the main settings

TYPE= "test"

# -----------------------------
# 🔹 General test configuration
# -----------------------------
DEBUG = True
SECRET_KEY = "django-insecure-7__fen@+3t^-9w$do#za*ld%$j*qnf%+zt-^fv@-_(e2cz47%j"
ALLOWED_HOSTS = ["*"]

# -----------------------------
# 🔹 Use a separate MongoDB test database
# -----------------------------
from mongoengine import connect, disconnect

# -----------------------------
# 🔹 Disconnect previous MongoDB connection before reconnecting
# -----------------------------
try:
    disconnect(alias='default')
except Exception:
    pass  # in case it's not connected yet

connect(
    db="demodatabase_test",  # ✅ different DB name for testing
    host="localhost",
    port=27017
)

# -----------------------------
# 🔹 Use a separate SQLite test DB (for Django internals)
# -----------------------------
DATABASES = {
    "default": {
        "ENGINE": "django.db.backends.sqlite3",
        "NAME": BASE_DIR / "test_db.sqlite3",
    }
}

# -----------------------------
# 🔹 Disable real email sending
# -----------------------------
EMAIL_BACKEND = "django.core.mail.backends.console.EmailBackend"
# (emails will just print to the console, no real sending)

# -----------------------------
# 🔹 Adjust Celery for local testing
# -----------------------------
CELERY_TASK_ALWAYS_EAGER = True  # Run Celery tasks immediately
CELERY_BROKER_URL = "memory://"
CELERY_RESULT_BACKEND = "cache+memory://"

# -----------------------------
# 🔹 Channels (same local setup)
# -----------------------------
CHANNEL_LAYERS = {
    "default": {
        "BACKEND": "channels.layers.InMemoryChannelLayer",
    }
}

CORS_ALLOWED_ORIGINS = [
    "http://localhost:3000",
    "http://127.0.0.1:3000",
]
CORS_ALLOW_CREDENTIALS = True

CSRF_TRUSTED_ORIGINS = [
    "http://localhost:3000",
    "http://127.0.0.1:3000",
]

# -----------------------------
# 🔹 Logging (simplified)
# ----------------------------- 
LOGGING = {
    'version': 1,
    'disable_existing_loggers': False,
    'handlers': {
        'console': {
            'class': 'logging.StreamHandler',
        },
    },
    'root': {
        'handlers': ['console'],
        'level': 'WARNING',
    },
}
