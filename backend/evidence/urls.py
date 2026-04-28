from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import EvidenceViewSet, IntegrityVerificationView

router = DefaultRouter()
router.register(r'files', EvidenceViewSet)

urlpatterns = [
    path('', include(router.urls)),
    path('verify/<int:pk>/', IntegrityVerificationView.as_view({'post': 'create'}), name='evidence-verify'),
]
