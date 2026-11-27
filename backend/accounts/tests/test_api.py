"""JWT sign-in and identity endpoint checks."""
from django.contrib.auth.models import User
from rest_framework.test import APITestCase


class AuthAPITests(APITestCase):
    @classmethod
    def setUpTestData(cls):
        cls.user = User.objects.create_user(username="buyer", password="LocalTest!2026")

    def login(self):
        return self.client.post(
            "/api/auth/login/",
            {"username": "buyer", "password": "LocalTest!2026"},
            format="json",
        )

    def test_login_returns_jwt_pair_and_identity(self):
        response = self.login()
        self.assertEqual(response.status_code, 200, response.data)
        self.assertIn("access", response.data)
        self.assertIn("refresh", response.data)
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

    def test_refresh_endpoint_returns_new_access_token(self):
        login = self.login()
        response = self.client.post(
            "/api/auth/refresh/", {"refresh": login.data["refresh"]}, format="json"
        )
        self.assertEqual(response.status_code, 200, response.data)
        self.assertIn("access", response.data)

    def test_identity_requires_bearer_token(self):
        anonymous = self.client.get("/api/auth/me/")
        self.assertEqual(anonymous.status_code, 401)

        login = self.login()
        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {login.data['access']}")
        identified = self.client.get("/api/auth/me/")
        self.assertEqual(identified.status_code, 200)
        self.assertEqual(identified.data["username"], "buyer")
