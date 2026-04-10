from django.urls import path
from rest_framework_simplejwt.views import TokenObtainPairView, TokenRefreshView
from .views import RegisterView, MeView, ScanView, HistoryListView, ReportThreatView

urlpatterns = [
    path('auth/register/', RegisterView.as_view(), name='register'),
    path('auth/login/', TokenObtainPairView.as_view(), name='login'),
    path('auth/refresh/', TokenRefreshView.as_view(), name='token_refresh'),
    path('auth/me/', MeView.as_view(), name='me'),
    path('scan/', ScanView.as_view(), name='scan'),
    path('history/', HistoryListView.as_view(), name='history'),
    path('report/', ReportThreatView.as_view(), name='report'),
]
