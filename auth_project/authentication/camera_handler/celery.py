from __future__ import absolute_import
import os
from celery import Celery

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'auth_project.settings')

app = Celery('auth_project')
app.config_from_object('django.conf:settings', namespace='CELERY')

# Important for Windows
app.conf.worker_pool = 'solo'
app.conf.task_always_eager = False

app.autodiscover_tasks()

app.conf.beat_schedule = {
    'check-camera-status-every-3-seconds': {
        'task': 'check_camera_status',
        'schedule': 5.0,  # every 5 seconds
    },
}