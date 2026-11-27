"""Identity and credential serializers for the JWT sign-in endpoint."""
from django.contrib.auth import authenticate
from django.contrib.auth.models import User
from rest_framework import serializers
from rest_framework_simplejwt.tokens import RefreshToken


class UserSerializer(serializers.ModelSerializer):
    """Public identity consumed by the React application."""

    class Meta:
        model = User
        fields = ["id", "username", "email", "first_name", "last_name", "is_staff"]
        read_only_fields = fields


class CredentialSerializer(serializers.Serializer):
    """Validate username/password against Django's authentication backend."""

    username = serializers.CharField()
    password = serializers.CharField(write_only=True, style={"input_type": "password"})

    def validate(self, attrs):
        user = authenticate(username=attrs["username"], password=attrs["password"])
        if user is None:
            raise serializers.ValidationError("Invalid username or password.")
        attrs["user"] = user
        return attrs

    def create_tokens(self):
        refresh = RefreshToken.for_user(self.validated_data["user"])
        return {"access": str(refresh.access_token), "refresh": str(refresh)}
