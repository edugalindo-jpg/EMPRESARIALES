"""Order creation, ownership and stock checks."""
from decimal import Decimal

from django.contrib.auth.models import User
from rest_framework.test import APITestCase

from catalog.models import Category, Product
from orders.models import Order, OrderItem


class OrderAPITests(APITestCase):
    @classmethod
    def setUpTestData(cls):
        cls.buyer = User.objects.create_user(username="buyer", password="LocalTest!2026")
        cls.other = User.objects.create_user(username="other", password="LocalTest!2026")
        cls.category = Category.objects.create(name="Teclados")
        cls.keyboard = Product.objects.create(
            category=cls.category,
            name="Teclado",
            price=Decimal("59.90"),
            stock=2,
        )
        cls.mouse = Product.objects.create(
            category=cls.category,
            name="Ratón",
            price=Decimal("34.50"),
            stock=5,
        )

    def test_orders_require_authentication(self):
        self.assertEqual(self.client.get("/api/orders/").status_code, 401)
        response = self.client.post("/api/orders/", {"items": []}, format="json")
        self.assertEqual(response.status_code, 401)

    def test_server_recalculates_total_and_discounts_stock(self):
        self.client.force_authenticate(user=self.buyer)
        response = self.client.post(
            "/api/orders/",
            {
                "total": "0.01",
                "items": [
                    {"product_id": self.keyboard.id, "quantity": 2},
                    {"product_id": self.mouse.id, "quantity": 1},
                ],
            },
            format="json",
        )
        self.assertEqual(response.status_code, 201, response.data)
        order = Order.objects.get(pk=response.data["id"])
        self.assertEqual(order.total, Decimal("154.30"))
        self.assertEqual(order.status, Order.STATUS_PENDING)
        self.assertEqual(order.items.count(), 2)
        first = order.items.get(product=self.keyboard)
        self.assertEqual(first.unit_price, Decimal("59.90"))
        self.assertEqual(first.line_total, Decimal("119.80"))
        self.keyboard.refresh_from_db()
        self.mouse.refresh_from_db()
        self.assertEqual(self.keyboard.stock, 0)
        self.assertEqual(self.mouse.stock, 4)

    def test_last_unit_cannot_be_sold_twice(self):
        self.keyboard.stock = 1
        self.keyboard.save(update_fields=["stock"])
        self.client.force_authenticate(user=self.buyer)
        payload = {"items": [{"product_id": self.keyboard.id, "quantity": 1}]}
        first = self.client.post("/api/orders/", payload, format="json")
        self.assertEqual(first.status_code, 201)
        second = self.client.post("/api/orders/", payload, format="json")
        self.assertEqual(second.status_code, 400)
        self.assertIn("Only 0 unit(s) available", str(second.data))
        self.assertEqual(Order.objects.count(), 1)
        self.assertEqual(OrderItem.objects.count(), 1)

    def test_list_and_mine_only_return_own_orders(self):
        mine = Order.objects.create(user=self.buyer, total=Decimal("10.00"))
        other = Order.objects.create(user=self.other, total=Decimal("20.00"))
        self.client.force_authenticate(user=self.buyer)

        listed = self.client.get("/api/orders/")
        self.assertEqual(listed.status_code, 200)
        self.assertEqual(listed.data["count"], 1)
        self.assertEqual(listed.data["results"][0]["id"], mine.id)

        alias = self.client.get("/api/orders/mine/")
        self.assertEqual(alias.status_code, 200)
        self.assertEqual(alias.data["count"], 1)

        detail = self.client.get(f"/api/orders/{other.id}/")
        self.assertEqual(detail.status_code, 404)
