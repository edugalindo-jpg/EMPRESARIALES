"""Create the two demo users using passwords supplied by the environment."""
import os

from django.contrib.auth.models import User
from django.core.management.base import BaseCommand, CommandError


class Command(BaseCommand):
    help = "Create demo customer and staff accounts from environment variables"

    def handle(self, *args, **options):
        accounts = [
            ("lab14_customer", "customer@tecsup.edu.pe", "LAB14_CUSTOMER_PASSWORD", False),
            ("lab14_staff", "staff@tecsup.edu.pe", "LAB14_STAFF_PASSWORD", True),
        ]
        for username, email, variable, is_staff in accounts:
            password = os.environ.get(variable)
            if not password:
                raise CommandError(f"Missing required environment variable: {variable}")
            user, _ = User.objects.get_or_create(
                username=username,
                defaults={"email": email, "is_staff": is_staff},
            )
            user.email = email
            user.is_staff = is_staff
            user.set_password(password)
            user.save()
            self.stdout.write(self.style.SUCCESS(f"Account ready: {username}"))
