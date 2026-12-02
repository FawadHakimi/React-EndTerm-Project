from unittest.mock import patch

import google.auth.exceptions
from django.contrib.auth.models import User
from django.test import override_settings
from rest_framework.test import APITestCase

from .google_auth import GoogleTokenError, GoogleUnavailableError, verify_google_id_token

GOOGLE_URL = "/api/auth/google/"
PROJECT = "kz-hub-test"


def claims(**overrides):
    """A valid set of Firebase ID token claims for a Google user."""
    data = {
        "iss": f"https://securetoken.google.com/{PROJECT}",
        "aud": PROJECT,
        "sub": "firebase-uid-1",
        "email": "Aruzhan@Gmail.com",
        "email_verified": True,
        "name": "Aruzhan Bekova",
        "firebase": {"sign_in_provider": "google.com"},
    }
    data.update(overrides)
    return data


@override_settings(FIREBASE_PROJECT_ID=PROJECT)
class GoogleLoginViewTests(APITestCase):
    def post(self, token="token"):
        return self.client.post(GOOGLE_URL, {"id_token": token}, format="json")

    @patch("api.views.verify_google_id_token")
    def test_first_sign_in_creates_account(self, verify):
        verify.return_value = {"email": "aruzhan@gmail.com", "name": "Aruzhan Bekova"}

        response = self.post()

        self.assertEqual(response.status_code, 201)
        self.assertTrue(response.data["created"])
        self.assertIn("access", response.data)
        self.assertIn("refresh", response.data)
        self.assertEqual(response.data["user"]["email"], "aruzhan@gmail.com")
        self.assertEqual(response.data["user"]["first_name"], "Aruzhan")
        user = User.objects.get(username="aruzhan@gmail.com")
        self.assertFalse(user.has_usable_password())

    @patch("api.views.verify_google_id_token")
    def test_existing_email_account_signs_in(self, verify):
        user = User.objects.create_user(
            username="aruzhan@gmail.com", email="aruzhan@gmail.com", password="Secret#123"
        )
        verify.return_value = {"email": "aruzhan@gmail.com", "name": "Aruzhan"}

        response = self.post()

        self.assertEqual(response.status_code, 200)
        self.assertFalse(response.data["created"])
        self.assertEqual(response.data["user"]["id"], user.id)
        self.assertEqual(User.objects.count(), 1)
        user.refresh_from_db()
        self.assertTrue(user.check_password("Secret#123"))  # password still works

    @patch("api.views.verify_google_id_token")
    def test_tokens_work_for_private_endpoints(self, verify):
        verify.return_value = {"email": "aruzhan@gmail.com", "name": ""}
        access = self.post().data["access"]

        response = self.client.get("/api/auth/me/", HTTP_AUTHORIZATION=f"Bearer {access}")

        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data["email"], "aruzhan@gmail.com")

    @patch("api.views.verify_google_id_token", side_effect=GoogleTokenError("bad"))
    def test_invalid_token_is_rejected(self, verify):
        response = self.post()

        self.assertEqual(response.status_code, 401)
        self.assertEqual(User.objects.count(), 0)

    @patch("api.views.verify_google_id_token", side_effect=GoogleUnavailableError("down"))
    def test_google_unreachable(self, verify):
        self.assertEqual(self.post().status_code, 503)

    @patch("api.views.verify_google_id_token")
    def test_disabled_account_cannot_sign_in(self, verify):
        User.objects.create_user(username="a@gmail.com", email="a@gmail.com", is_active=False)
        verify.return_value = {"email": "a@gmail.com", "name": ""}

        self.assertEqual(self.post().status_code, 403)

    def test_missing_token(self):
        response = self.client.post(GOOGLE_URL, {}, format="json")

        self.assertEqual(response.status_code, 400)
        self.assertIn("id_token", response.data)

    @override_settings(FIREBASE_PROJECT_ID="")
    def test_not_configured(self):
        self.assertEqual(self.post().status_code, 503)


@override_settings(FIREBASE_PROJECT_ID=PROJECT)
class VerifyGoogleIdTokenTests(APITestCase):
    """The checks we add on top of the signature check done by google-auth."""

    def verify_with(self, token_claims):
        with patch("api.google_auth.id_token.verify_firebase_token", return_value=token_claims):
            return verify_google_id_token("token")

    def test_valid_token(self):
        profile = self.verify_with(claims())

        self.assertEqual(profile, {"email": "aruzhan@gmail.com", "name": "Aruzhan Bekova"})

    def test_checks_audience_with_project_id(self):
        with patch(
            "api.google_auth.id_token.verify_firebase_token", return_value=claims()
        ) as verify:
            verify_google_id_token("token")

        self.assertEqual(verify.call_args.kwargs["audience"], PROJECT)

    def test_wrong_issuer(self):
        with self.assertRaises(GoogleTokenError):
            self.verify_with(claims(iss="https://securetoken.google.com/other-project"))

    def test_unverified_email(self):
        with self.assertRaises(GoogleTokenError):
            self.verify_with(claims(email_verified=False))

    def test_other_sign_in_provider(self):
        with self.assertRaises(GoogleTokenError):
            self.verify_with(claims(firebase={"sign_in_provider": "password"}))

    def test_bad_signature_or_expired(self):
        with patch(
            "api.google_auth.id_token.verify_firebase_token",
            side_effect=ValueError("Token expired"),
        ):
            with self.assertRaises(GoogleTokenError):
                verify_google_id_token("token")

    def test_network_problem(self):
        with patch(
            "api.google_auth.id_token.verify_firebase_token",
            side_effect=google.auth.exceptions.TransportError("offline"),
        ):
            with self.assertRaises(GoogleUnavailableError):
                verify_google_id_token("token")
