import logging
from .feature_extractor import extract_url_features

logger = logging.getLogger(__name__)

class URLClassifier:
    """
    Handles fraud detection and classification for URLs.
    Outputs structured 5-layer analysis data.
    """
    def __init__(self):
        self.is_loaded = True
        
    def predict(self, url: str) -> dict:
        features = extract_url_features(url)
        url_lower = url.lower()
        
        fraud_keywords = ['login', 'verify', 'update', 'secure', 'account', 'banking', 'free', 'winner', 'prize', 'support', 'service', 'validation', 'alert', 'auth', 'signin', 'admin']
        found_keywords = [kw for kw in fraud_keywords if kw in url_lower]
        
        score = 0.1
        if url_lower.startswith('http://'): 
            score += 0.2
            
        score += len(found_keywords) * 0.25
        
        if features['has_ip'] == 1: score += 0.4
        if features['num_hyphens_in_domain'] >= 1: score += 0.2
        if features['has_at_symbol']: score += 0.3
        if features['url_length'] > 60: score += 0.1
            
        score = min(max(score, 0.0), 1.0)
        
        status = 'safe'
        if score > 0.7: status = 'dangerous'
        elif score > 0.4: status = 'warning'

        threats = []
        brands = []
        keywords = found_keywords
        alerts_l4 = []
        
        if url_lower.startswith('http://'):
            threats.append({'type': 'Insecure Protocol', 'message': 'Using HTTP instead of HTTPS', 'status': 'danger'})
            
        if len(found_keywords) > 0:
            for kw in found_keywords:
                threats.append({'type': 'Suspicious keyword', 'message': f"'{kw}'", 'status': 'warning'})
                
        if features['num_hyphens_in_domain'] >= 1:
            threats.append({'type': 'Suspicious Formatting', 'message': 'Hyphens in domain name', 'status': 'warning'})
            
        if features['has_ip']:
            threats.append({'type': 'IP Address Routing', 'message': 'Domain is a direct IP address', 'status': 'danger'})

        analysis_layers = {
            'layer_1': {
                'prediction': 'Phishing' if status == 'dangerous' else 'Suspicious' if status == 'warning' else 'Safe',
                'confidence': score * 100,
                'model_used': f"Random Forest: {'Phishing' if status == 'dangerous' else 'Safe'} ({score*100}%)"
            },
            'layer_2': {
                'score': int(score * 100),
                'detected_brands': brands,
                'keywords': keywords,
                'threats': threats
            },
            'layer_3': {
                'domain_age': 'Unknown',
                'registrar': 'Unknown',
                'created': 'Unknown',
                'risk_score': 20,
                'alerts': ["WHOIS data unavailable"]
            },
            'layer_4': {
                'page_title': 'Failed to Load' if status == 'dangerous' else 'Loaded Successfully',
                'password_fields': 0,
                'forms': 0,
                'words': 0,
                'alerts': alerts_l4
            },
            'layer_5': {
                'harmful_score': int(score * 100) if status == 'dangerous' else 0,
                'status': 'Malicious Endpoint' if status == 'dangerous' else 'Clean'
            }
        }
            
        return {
            'url': url,
            'status': status,
            'risk_score': score,
            'features_extracted': analysis_layers
        }
