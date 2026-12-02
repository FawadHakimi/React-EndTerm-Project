"""
Google sign-in through Firebase Authentication.

The browser signs in with Google using the Firebase JS SDK and sends us the
Firebase ID token. Here we check that token ourselves (signature with Google's
public keys, audience, issuer, expiry), so no Firebase secret or service
account is needed: only the Firebase project id.

Docs: https://firebase.google.com/docs/auth/admin/verify-id-tokens
"""

import google.auth.exceptions
from django.conf import settings
from django.contrib.auth.models import User
from django.db import IntegrityError
from google.auth.transport import requests as google_requests
from google.oauth2 import id_token

# One HTTP session for fetching Google's public keys
_google_request = google_requests.Request()


class GoogleTokenError(Exception):
    """The token is missing, fake, expired or for another project."""


class GoogleUnavailableError(Exception):
    """We could not reach Google to check the token."""


def verify_google_id_token(token):
    """Return {"email", "name"} from a valid Firebase ID token, or raise."""
    project_id = settings.FIREBASE_PROJECT_ID
    try:
        claims = id_token.verify_firebase_token(
            token, _google_request, audience=project_id, clock_skew_in_seconds=10
        )
    except google.auth.exceptions.TransportError as exc:
        raise GoogleUnavailableError("Could not reach Google. Try again.") from exc
    except (ValueError, google.auth.exceptions.GoogleAuthError) as exc:
        raise GoogleTokenError("Google sign-in could not be verified.") from exc

    if claims.get("iss") != f"https://securetoken.google.com/{project_id}":
        raise GoogleTokenError("Google sign-in could not be verified.")
    if not claims.get("sub"):
        raise GoogleTokenError("Google sign-in could not be verified.")
    if claims.get("firebase", {}).get("sign_in_provider") != "google.com":
        raise GoogleTokenError("Only Google sign-in is supported.")

    email = (claims.get("email") or "").lower().strip()
    if not email or not claims.get("email_verified"):
        raise GoogleTokenError("Your Google account has no verified email address.")

    return {"email": email, "name": (claims.get("name") or "").strip()}


def get_or_create_google_user(email, name=""):
    """
    Find the account with this email or create one. Google has verified the
    email, so an existing email + password account is the same person: they
    simply sign in (their password keeps working too).
    Returns (user, created).
    """
    user = User.objects.filter(username__iexact=email).first()
    if user:
        return user, False

    first_name = name.split()[0][:50] if name else ""
    user = User(username=email, email=email, first_name=first_name)
    user.set_unusable_password()  # signs in with Google only (until they add one)
    try:
        user.save()
    except IntegrityError:
        # Two requests at the same moment (double click): use the one that won
        return User.objects.get(username__iexact=email), False
    return user, True
