from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from .models import ShoppingList, ShoppingItem
from .serializers import ShoppingListSerializer, ShoppingListSummarySerializer, ShoppingItemSerializer


class ShoppingListViewSet(viewsets.ModelViewSet):
    queryset = ShoppingList.objects.all()

    def get_serializer_class(self):
        if self.action == "list":
            return ShoppingListSummarySerializer
        return ShoppingListSerializer

    @action(detail=True, methods=["post"])
    def clear_completed(self, request, pk=None):
        shopping_list = self.get_object()
        shopping_list.items.filter(completed=True).delete()
        return Response({"status": "cleared"})

    @action(detail=True, methods=["post"])
    def toggle_all(self, request, pk=None):
        shopping_list = self.get_object()
        completed = request.data.get("completed", True)
        shopping_list.items.update(completed=completed)
        return Response({"status": "updated"})


class ShoppingItemViewSet(viewsets.ModelViewSet):
    serializer_class = ShoppingItemSerializer

    def get_queryset(self):
        list_id = self.kwargs.get("list_pk")
        return ShoppingItem.objects.filter(list_id=list_id)

    def perform_create(self, serializer):
        list_id = self.kwargs.get("list_pk")
        shopping_list = ShoppingList.objects.get(pk=list_id)
        serializer.save(list=shopping_list)
        shopping_list.save()  # update updated_at
