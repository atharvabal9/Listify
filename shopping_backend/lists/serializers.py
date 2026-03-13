from rest_framework import serializers
from .models import ShoppingList, ShoppingItem


class ShoppingItemSerializer(serializers.ModelSerializer):
    class Meta:
        model = ShoppingItem
        fields = ["id", "name", "quantity", "unit", "completed", "note", "priority", "created_at"]


class ShoppingListSerializer(serializers.ModelSerializer):
    items = ShoppingItemSerializer(many=True, read_only=True)
    item_count = serializers.ReadOnlyField()
    completed_count = serializers.ReadOnlyField()

    class Meta:
        model = ShoppingList
        fields = ["id", "name", "color", "created_at", "updated_at", "items", "item_count", "completed_count"]


class ShoppingListSummarySerializer(serializers.ModelSerializer):
    item_count = serializers.ReadOnlyField()
    completed_count = serializers.ReadOnlyField()

    class Meta:
        model = ShoppingList
        fields = ["id", "name", "color", "created_at", "updated_at", "item_count", "completed_count"]
