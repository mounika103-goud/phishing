from rest_framework import generics, status
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework.permissions import IsAuthenticated, AllowAny
from .models import ScanHistory, ThreatReport
from .serializers import RegisterSerializer, UserSerializer, ScanHistorySerializer, ThreatReportSerializer
from ml_models.scanner import scan_text

class RegisterView(generics.CreateAPIView):
    serializer_class = RegisterSerializer
    permission_classes = [AllowAny]

class MeView(APIView):
    permission_classes = [IsAuthenticated]
    
    def get(self, request):
        serializer = UserSerializer(request.user)
        return Response(serializer.data)

class ScanView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        text = request.data.get('text', '')
        scan_type = request.data.get('scan_type', 'URL')
        
        if not text:
            return Response({'error': 'text is required'}, status=status.HTTP_400_BAD_REQUEST)
            
        result = scan_text(text, scan_type=scan_type)
        
        # Save history if user is authenticated (graceful fallback)
        history_id = None
        if request.user.is_authenticated:
            history = ScanHistory.objects.create(
                user=request.user,
                input_text=text,
                scan_type=scan_type,
                risk_score=result['risk_score'],
                findings_json=result['findings']
            )
            history_id = history.id
        
        return Response({
            'id': history_id,
            'verdict': result['verdict'],
            'risk_score': result['risk_score'],
            'findings': result['findings']
        })

class HistoryListView(generics.ListAPIView):
    serializer_class = ScanHistorySerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return ScanHistory.objects.filter(user=self.request.user).order_by('-timestamp')

class ReportThreatView(generics.CreateAPIView):
    serializer_class = ThreatReportSerializer
    permission_classes = [IsAuthenticated]

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)
