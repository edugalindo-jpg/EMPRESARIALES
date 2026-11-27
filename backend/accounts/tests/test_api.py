"""Sign-in and identity endpoint checks."""
from django.contrib.auth.models import User
from rest_framework.test import APITestCase


class AuthAPITests(APITestCase):
    @classmethod
    def setUpTestData(cls):
        cls.user = User.objects.create_user(username="buyer", password="LocalTest!2026")

    def test_login_returns_token_and_identity(self):
        response = self.client.post(
            "/api/auth/login/",
            {"username": "buyer", "password": "LocalTest!2026"},
            format="json",
        )
        self.assertEqual(response.status_code, 200, response.data)
        self.assertIn("token", response.data)
        self.assertEqual(response.data["user"]["username"], "buyer")
        self.assertNotIn("password", response.data["user"])

    def test_login_rejects_wrong_password(self):
        response = self.client.post(
            "/api/auth/login/",
            {"username": "buyer", "password": "wrong"},
            format="json",
        )
        self.assertEqual(response.status_code, 400)
        self.assertIn("Invalid username or password.", str(response.data))

    def test_identity_requires_token(self):
        anonymous = self.client.get("/api/auth/me/")
        self.assertEqual(anonymous.status_code, 401)

        login = self.client.post(
            "/api/auth/login/",
            {"username": "buyer", "password": "LocalTest!2026"},
            format="json",
        )
        self.client.credentials(HTTP_AUTHORIZATION=f"Token {login.data['token']}")
        identified = self.client.get("/api/auth/me/")
        self.assertEqual(identified.status_code, 200)
        self.assertEqual(identified.data["username"], "buyer")
