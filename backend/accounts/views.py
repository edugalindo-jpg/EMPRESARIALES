"""Authentication endpoints: sign-in and current identity."""
from rest_framework import status
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from .serializers import CredentialSerializer, UserSerializer


class LoginView(APIView):
    """Exchange valid credentials for a JWT pair and the user identity."""

    permission_classes = [AllowAny]

    def post(self, request):
        serializer = CredentialSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.validated_data["user"]
        payload = {"user": UserSerializer(user).data}
        payload.update(serializer.create_tokens())
        return Response(payload, status=status.HTTP_200_OK)


class CurrentUserView(APIView):
    """Return the identity behind the Bearer token."""

    permission_classes = [IsAuthenticated]

    def get(self, request):
        return Response(UserSerializer(request.user).data)
