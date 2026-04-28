from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import ChainOfCustodyViewSet

router = DefaultRouter()
router.register(r'logs', ChainOfCustodyViewSet)

urlpatterns = [
    path('', include(router.urls)),
]
