from django.urls import path
from .views import ReportGenerationView, DashboardMetricsView

urlpatterns = [
    path('generate/<int:evidence_id>/', ReportGenerationView.as_view(), name='report-generate'),
    path('generate/<int:evidence_id>/<str:format>/', ReportGenerationView.as_view(), name='report-generate-format'),
    path('dashboard/', DashboardMetricsView.as_view(), name='dashboard-metrics'),
]
