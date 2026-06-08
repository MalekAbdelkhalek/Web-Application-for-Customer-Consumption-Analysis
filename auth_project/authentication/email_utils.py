from django.core.mail import send_mail
from django.conf import settings
from random import randint
from django.core.mail import EmailMultiAlternatives
from django.utils.html import strip_tags
from .email_template import generate_admin_verification_email_html, generate_invite_email_html, generate_verification_email_html

 

def send_verification_email_admin(email, code, purpose):
    html_content = generate_admin_verification_email_html(code, purpose)
    text_content = strip_tags(html_content)

    subject = {
        "signup": "Vérification de votre inscription administrateur",
        "login": "Code de connexion administrateur",
        "forgot_password": "Réinitialisation de mot de passe administrateur"
    }.get(purpose, "Code de vérification")

    msg = EmailMultiAlternatives(subject, text_content, settings.EMAIL_HOST_USER, [email])
    msg.attach_alternative(html_content, "text/html")
    msg.send()



def send_invite_email(to_email, invite_link, role, store_name, location_name):
    subject = "Invitation à rejoindre la plateforme VisShop AI"
    html_content = generate_invite_email_html(invite_link, role, store_name, location_name)
    text_content = strip_tags(html_content)
    from_email = settings.EMAIL_HOST_USER  # or your fixed email

    msg = EmailMultiAlternatives(subject, text_content, from_email, [to_email])
    msg.attach_alternative(html_content, "text/html")
    msg.send()


CODE_STORE = {}  # Temporary in-memory store for codes


def generate_code():
    if getattr(settings, "TYPE", "main") == "test":
        return "123456"  # predictable for Cypress
    return str(randint(100000, 999999))
 


def send_verification_email(email, code, purpose):
    subjects = {
        "signup": "Code de vérification pour l'inscription",
        "login": "Code de vérification pour la connexion",
        "forgot_password": "Code de réinitialisation du mot de passe"
    }

    subject = subjects.get(purpose, "Code de vérification")
    html_content = generate_verification_email_html(code, purpose)
    text_content = strip_tags(html_content)

    from_email = settings.EMAIL_HOST_USER
    msg = EmailMultiAlternatives(subject, text_content, from_email, [email])
    msg.attach_alternative(html_content, "text/html")
    msg.send()
