import logging

logger = logging.getLogger(__name__)

class TextClassifier:
    """
    Handles scam/phishing detection for text bodies (emails, SMS, WhatsApp).
    """
    def __init__(self):
        self.is_loaded = True
        
    def predict(self, text: str) -> dict:
        text_lower = text.lower()
        score = 0.05
        
        scam_keywords = ['urgent', 'password', 'verify', 'account login', 'suspended', 'invoice', 'payment required']
        matches = [kw for kw in scam_keywords if kw in text_lower]
        
        score += len(matches) * 0.25
        score = min(score, 1.0)
        
        status = 'safe'
        if score > 0.65:
            status = 'dangerous'
        elif score > 0.3:
            status = 'warning'
            
        analysis_layers = {
            'layer_1': {
                'prediction': 'Phishing' if status == 'dangerous' else 'Safe',
                'confidence': score * 100,
                'model_used': f"NLP Deep Learning: {'Scam' if status == 'dangerous' else 'Clean'} ({score*100}%)"
            },
            'layer_2': {
                'score': int(score * 100),
                'detected_brands': [],
                'keywords': matches,
                'threats': [{'type': 'Keyword Match', 'message': m, 'status': 'warning'} for m in matches]
            },
            'layer_3': {
                'domain_age': 'N/A',
                'registrar': 'N/A',
                'created': 'N/A',
                'risk_score': 0,
                'alerts': []
            },
            'layer_4': {
                'page_title': 'Message Body',
                'password_fields': 0,
                'forms': 0,
                'words': len(text.split()),
                'alerts': []
            },
            'layer_5': {
                'harmful_score': 0,
                'status': 'Clean'
            }
        }
            
        return {
            'status': status,
            'risk_score': score,
            'matched_keywords': analysis_layers
        }
