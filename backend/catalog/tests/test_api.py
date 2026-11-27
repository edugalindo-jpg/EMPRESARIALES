"""Checks for the nested catalog API and its staff-only write rules."""
from decimal import Decimal

from django.contrib.auth.models import User
from rest_framework.test import APITestCase

from catalog.models import Category, Product


class CatalogAPITests(APITestCase):
    @classmethod
    def setUpTestData(cls):
        cls.staff = User.objects.create_user(
            username="staff", password="LocalTest!2026", is_staff=True
        )
        cls.customer = User.objects.create_user(
            username="customer", password="LocalTest!2026"
        )
        cls.keyboards = Category.objects.create(name="Teclados", description="Entrada")
        cls.mice = Category.objects.create(name="Ratones", description="Puntero")
        cls.product = Product.objects.create(
            category=cls.keyboards,
            name="Teclado",
            description="Mecánico",
            price=Decimal("59.90"),
            stock=10,
            image="https://example.test/teclado.png",
        )

    def product_payload(self):
        return {
            "name": "Ratón",
            "description": "Inalámbrico",
            "price": "34.50",
            "stock": 5,
            "image": "",
            "category_id": self.mice.id,
        }

    def test_product_list_contains_nested_category(self):
        response = self.client.get("/api/products/")
        self.assertEqual(response.status_code, 200)
        item = response.data["results"][0]
        self.assertEqual(item["category"]["name"], "Teclados")
        self.assertNotIn("category_id", item)

    def test_create_product_uses_category_id(self):
        self.client.force_authenticate(user=self.staff)
        response = self.client.post("/api/products/", self.product_payload(), format="json")
        self.assertEqual(response.status_code, 201, response.data)
        self.assertEqual(response.data["category"]["name"], "Ratones")
        self.assertEqual(Product.objects.count(), 2)

    def test_category_filter(self):
        response = self.client.get(f"/api/products/?category={self.mice.id}")
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data["count"], 0)

    def test_update_and_delete_product(self):
        self.client.force_authenticate(user=self.staff)
        url = f"/api/products/{self.product.id}/"
        patched = self.client.patch(url, {"price": "49.90"}, format="json")
        self.assertEqual(patched.status_code, 200)
        self.assertEqual(self.client.delete(url).status_code, 204)

    def test_read_is_public_but_writes_require_staff(self):
        self.assertEqual(self.client.get("/api/products/").status_code, 200)
        self.assertEqual(self.client.post("/api/products/", self.product_payload(), format="json").status_code, 401)

        self.client.force_authenticate(user=self.customer)
        self.assertEqual(self.client.post("/api/products/", self.product_payload(), format="json").status_code, 403)

        self.client.force_authenticate(user=self.staff)
        self.assertEqual(self.client.post("/api/products/", self.product_payload(), format="json").status_code, 201)
