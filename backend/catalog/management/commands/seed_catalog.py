"""Load three categories and eight products with images."""
from decimal import Decimal

from django.core.management.base import BaseCommand

from catalog.models import Category, Product

CATALOG = [
    ("Teclados", "Periféricos de entrada", [
        ("Teclado mecánico", "Switch rojo, 87 teclas", "59.90", 25),
        ("Teclado compacto", "60% USB-C", "45.00", 30),
        ("Teclado ergonómico", "Diseño dividido", "79.90", 15),
    ]),
    ("Ratones", "Controladores de puntero", [
        ("Ratón inalámbrico", "Sensor 16000 DPI", "34.50", 40),
        ("Ratón gaming", "RGB y 6 botones", "49.90", 20),
        ("Ratón de oficina", "Silencioso", "19.90", 50),
    ]),
    ("Pantallas", "Visualización", [
        ('Monitor 24"', "IPS 1080p 75 Hz", "129.00", 12),
        ('Monitor 27"', "QHD 144 Hz", "249.00", 8),
    ]),
]


class Command(BaseCommand):
    help = "Create demo categories and products"

    def handle(self, *args, **options):
        for category_name, description, products in CATALOG:
            category, _ = Category.objects.get_or_create(
                name=category_name, defaults={"description": description}
            )
            for name, detail, price, stock in products:
                Product.objects.get_or_create(
                    name=name,
                    defaults={
                        "category": category,
                        "description": detail,
                        "price": Decimal(price),
                        "stock": stock,
                        "image": f"https://placehold.co/400x260?text={name.replace(' ', '+')}",
                    },
                )
        self.stdout.write(self.style.SUCCESS("Catalog demo data ready."))
