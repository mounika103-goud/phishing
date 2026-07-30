from rest_framework import generics, status
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework.permissions import IsAuthenticated, AllowAny
from .models import ScanHistory, ThreatReport
from .serializers import RegisterSerializer, UserSerializer, ScanHistorySerializer, ThreatReportSerializer
from ml_engine.url_classifier import URLClassifier
from ml_engine.text_classifier import TextClassifier
from ml_engine.call_classifier import CallClassifier
from ml_engine.audio_classifier import AudioClassifier
from ml_engine.video_classifier import VideoClassifier

url_clf = URLClassifier()
text_clf = TextClassifier()
call_clf = CallClassifier()
audio_clf = AudioClassifier()
video_clf = VideoClassifier()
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
        if scan_type == 'URL':
            result = url_clf.predict(text)
        elif scan_type == 'TEXT':
            result = text_clf.predict(text)
        elif scan_type == 'CALL':
            result = call_clf.predict(text)
        elif scan_type == 'AUDIO':
            result = audio_clf.predict(text)
        elif scan_type == 'VIDEO':
            result = video_clf.predict(text)
        else:
            result = text_clf.predict(text)
            
        # Standardize result output
        status_verdict = result.get('status', 'safe')
        risk_score = result.get('risk_score', 0)
        findings = result.get('matched_keywords', {}) if (scan_type == 'TEXT' or scan_type == 'SMS') else result.get('features_extracted', {})
        
        # Save history if user is authenticated (graceful fallback)
        history_id = None
        if request.user.is_authenticated:
            history = ScanHistory.objects.create(
                user=request.user,
                input_text=text,
                scan_type=scan_type,
                risk_score=int(risk_score * 100),
                findings_json=findings
            )
            history_id = history.id
        
        return Response({
            'id': history_id,
            'verdict': status_verdict,
            'risk_score': int(risk_score * 100),
            'findings': findings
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
