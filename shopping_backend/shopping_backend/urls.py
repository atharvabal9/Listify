from django.urls import path, include
from lists.urls import router, lists_router

urlpatterns = [
    path("api/", include(router.urls)),
    path("api/", include(lists_router.urls)),
]
