import datetime


def generate_admin_verification_email_html(code: str, purpose: str) -> str:
    if purpose == "signup":
        title = "Bienvenue sur la plateforme VisShop AI"
        intro = "Merci de vous inscrire en tant qu'administrateur."
        action = "Veuillez utiliser le code ci-dessous pour vérifier votre adresse e-mail :"
    elif purpose == "login":
        title = "Connexion à votre compte administrateur"
        intro = "Vous avez demandé à vous connecter à votre compte administrateur."
        action = "Veuillez utiliser le code ci-dessous pour confirmer votre identité :"
    elif purpose == "forgot_password":
        title = "Réinitialisation du mot de passe"
        intro = "Vous avez demandé à réinitialiser votre mot de passe."
        action = "Veuillez utiliser le code suivant pour poursuivre la réinitialisation :"
    else:
        title = "Code de vérification"
        intro = "Voici votre code de vérification."
        action = "Utilisez le code ci-dessous :"

    return f"""
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; border: 1px solid #eee; padding: 20px; border-radius: 8px; background-color: #f9f9f9;">
      <div style="text-align: center; padding-bottom: 20px;">
        <h1 style="color: #2c3e50;">{title}</h1>
        <p style="color: #555;">{intro}</p>
      </div>
      <div style="padding: 20px; background-color: #ffffff; border-radius: 6px;">
        <h2 style="color: #2c3e50;">Code de vérification</h2>
        <p style="color: #333; font-size: 16px;">
          {action}
        </p>
        <div style="font-size: 24px; font-weight: bold; color: #1abc9c; text-align: center; margin: 20px 0;">
          {code}
        </div>
        <p style="font-size: 14px; color: #888;">
          Ce code expirera dans 10 minutes. Si vous n'êtes pas à l'origine de cette demande, veuillez ignorer cet e-mail.
        </p>
      </div>
      <div style="text-align: center; font-size: 12px; color: #999; margin-top: 30px;">
        <p>© {datetime.datetime.now().year} VisShop AI. Tous droits réservés.</p>
      </div>
    </div>
    """

def generate_invite_email_html(invite_link: str, role: str, store_name: str, location_name: str) -> str:
    return f"""
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; border: 1px solid #ddd; padding: 20px; border-radius: 10px; background-color: #f9f9f9;">
      <div style="text-align: center; padding-bottom: 20px;">
        <h1 style="color: #2c3e50;">Invitation à rejoindre VisShop AI</h1>
        <p style="color: #555;">Nous sommes ravis de vous inviter à rejoindre notre plateforme.</p>
      </div>
      <div style="padding: 20px; background-color: #ffffff; border-radius: 6px;">
        <h2 style="color: #2c3e50;">Rôle : {role}</h2>
        <p style="color: #333; font-size: 16px;">
          Vous avez été invité à rejoindre VisShop AI en tant que <strong>{role}</strong>
          pour le magasin <strong>{store_name}</strong> situé à <strong>{location_name}</strong>.
          Veuillez cliquer sur le lien ci-dessous pour compléter votre inscription :
        </p>
        <div style="text-align: center; margin: 30px 0;">
          <a href="{invite_link}" style="background-color: #1abc9c; color: white; padding: 12px 24px; border-radius: 6px; text-decoration: none; font-weight: bold;">Accepter l'invitation</a>
        </div>
        <p style="font-size: 14px; color: #888;">
          Ce lien expirera dans 24 heures. Si vous n'êtes pas à l'origine de cette invitation, vous pouvez ignorer cet e-mail.
        </p>
      </div>
      <div style="text-align: center; font-size: 12px; color: #999; margin-top: 30px;">
        <p>© {datetime.datetime.now().year} VisShop AI. Tous droits réservés.</p>
      </div>
    </div>
    """
def generate_verification_email_html(code: str, purpose: str) -> str:
    title = "Code de vérification"
    intro = "Voici votre code de vérification :"
    disclaimer = "Ce code expirera dans 5 minutes."

    if purpose == "signup":
        title = "Finalisez votre inscription"
        intro = "Merci de vous être inscrit sur notre plateforme. Utilisez le code ci-dessous pour finaliser l'inscription :"
    elif purpose == "login":
        title = "Connexion sécurisée"
        intro = "Vous tentez de vous connecter à votre compte. Veuillez utiliser ce code pour poursuivre :"
        disclaimer += "<br>Si vous n'avez pas initié cette demande, ignorez cet email."
    elif purpose == "forgot_password":
        title = "Réinitialisation de mot de passe"
        intro = "Utilisez le code ci-dessous pour réinitialiser votre mot de passe :"
        disclaimer += "<br>Si vous n'avez pas demandé de réinitialisation, ignorez cet email."

    return f"""
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; border: 1px solid #eee; padding: 20px; border-radius: 10px; background-color: #f9f9f9;">
      <div style="text-align: center; padding-bottom: 20px;">
        <h2 style="color: #2c3e50;">{title}</h2>
        <p style="color: #555; font-size: 16px;">{intro}</p>
        <div style="font-size: 28px; font-weight: bold; color: #1abc9c; margin: 20px 0;">{code}</div>
        <p style="font-size: 14px; color: #888;">{disclaimer}</p>
      </div>
      <div style="text-align: center; font-size: 12px; color: #aaa; margin-top: 30px;">
        <p>© {datetime.datetime.now().year} VisShop AI. Tous droits réservés.</p>
      </div>
    </div>
    """

