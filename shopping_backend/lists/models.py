from django.db import models


class ShoppingList(models.Model):
    name = models.CharField(max_length=200)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    color = models.CharField(max_length=7, default="#6366f1")

    class Meta:
        ordering = ["-updated_at"]

    def __str__(self):
        return self.name

    @property
    def item_count(self):
        return self.items.count()

    @property
    def completed_count(self):
        return self.items.filter(completed=True).count()


class ShoppingItem(models.Model):
    list = models.ForeignKey(ShoppingList, on_delete=models.CASCADE, related_name="items")
    name = models.CharField(max_length=200)
    quantity = models.CharField(max_length=50, blank=True, default="")
    unit = models.CharField(max_length=50, blank=True, default="")
    completed = models.BooleanField(default=False)
    note = models.TextField(blank=True, default="")
    created_at = models.DateTimeField(auto_now_add=True)
    priority = models.IntegerField(default=0)

    class Meta:
        ordering = ["completed", "-priority", "created_at"]

    def __str__(self):
        return self.name
