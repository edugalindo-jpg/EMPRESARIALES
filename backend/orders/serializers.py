"""Order serializers: server-side totals and locked stock validation."""
from decimal import Decimal

from django.db import transaction
from rest_framework import serializers

from accounts.serializers import UserSerializer
from catalog.models import Product

from .models import Order, OrderItem


class OrderItemInputSerializer(serializers.Serializer):
    """One cart line sent by the client."""

    product_id = serializers.PrimaryKeyRelatedField(
        source="product", queryset=Product.objects.all(), write_only=True
    )
    quantity = serializers.IntegerField(min_value=1)


class OrderItemReadSerializer(serializers.ModelSerializer):
    """Line as shown in the order detail."""

    product_name = serializers.CharField(source="product.name", read_only=True)
    line_total = serializers.DecimalField(
        max_digits=12, decimal_places=2, read_only=True
    )

    class Meta:
        model = OrderItem
        fields = [
            "id",
            "product",
            "product_name",
            "quantity",
            "unit_price",
            "line_total",
        ]
        read_only_fields = fields


class OrderReadSerializer(serializers.ModelSerializer):
    """Order with its nested lines and the owner identity."""

    user = UserSerializer(read_only=True)
    items = OrderItemReadSerializer(many=True, read_only=True)

    class Meta:
        model = Order
        fields = ["id", "user", "created_at", "status", "total", "items"]
        read_only_fields = fields


class OrderCreateSerializer(serializers.Serializer):
    """Create an order and recalculate every amount on the server."""

    items = OrderItemInputSerializer(many=True)

    def validate_items(self, value):
        if not value:
            raise serializers.ValidationError("At least one item is required.")
        merged = {}
        for item in value:
            product = item["product"]
            merged[product.id] = merged.get(product.id, 0) + item["quantity"]
        return [
            {"product": Product.objects.get(pk=product_id), "quantity": quantity}
            for product_id, quantity in merged.items()
        ]

    def create(self, validated_data):
        user = self.context["request"].user
        with transaction.atomic():
            product_ids = [item["product"].id for item in validated_data["items"]]
            locked = {
                product.id: product
                for product in Product.objects.select_for_update().filter(
                    id__in=product_ids
                )
            }
            lines = []
            for item in validated_data["items"]:
                product = locked.get(item["product"].id)
                if product is None:
                    raise serializers.ValidationError("A product no longer exists.")
                if product.stock < item["quantity"]:
                    raise serializers.ValidationError(
                        f"Only {product.stock} unit(s) available for {product.name}."
                    )
                lines.append((product, item["quantity"]))

            order = Order.objects.create(user=user)
            total = Decimal("0.00")
            for product, quantity in lines:
                OrderItem.objects.create(
                    order=order,
                    product=product,
                    quantity=quantity,
                    unit_price=product.price,
                )
                total += product.price * quantity
                product.stock -= quantity
                product.save(update_fields=["stock"])
            order.total = total
            order.save(update_fields=["total"])
            return order
