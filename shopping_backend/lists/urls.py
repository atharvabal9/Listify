from rest_framework_nested import routers
from . import views

router = routers.DefaultRouter()
router.register(r"lists", views.ShoppingListViewSet)

lists_router = routers.NestedDefaultRouter(router, r"lists", lookup="list")
lists_router.register(r"items", views.ShoppingItemViewSet, basename="list-items")

urlpatterns = router.urls + lists_router.urls
