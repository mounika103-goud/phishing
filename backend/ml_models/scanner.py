import os
import joblib
import re

MODEL_PATH = os.path.join(os.path.dirname(__file__), 'phishing_model.pkl')

# Lazy load model
_model = None

def load_model():
    global _model
    if _model is None:
        if not os.path.exists(MODEL_PATH):
            raise Exception("Model not found. Please train the model first by running train.py.")
        _model = joblib.load(MODEL_PATH)
    return _model

def scan_text(text, scan_type="URL"):
    model = load_model()
    
    # Predict probabilities directly from the scikit-learn pipeline
    probs = model.predict_proba([text])[0]
    
    # class 1 is phishing, class 0 is safe
    risk_score = min(max(int(probs[1] * 100), 0), 100)
    
    # Advanced Explanations based on heuristics (since ML pipeline is a black-box)
    findings = []
    
    # Check for known risky keywords
    keywords = ['urgent', 'win', 'prize', 'bank', 'login', 'verify', 'account', 'update', 'password']
    keyword_match = sum(1 for kw in keywords if kw in text.lower())
    
    if keyword_match > 0:
        findings.append({
            "feature": "Suspicious Keywords",
            "status": "danger",
            "message": f"Found {keyword_match} suspicious keywords commonly used in phishing campaigns."
        })
    else:
        findings.append({
            "feature": "Language Intent",
            "status": "success",
            "message": "No obvious scam keywords or urgent tones detected by heuristics."
        })
        
    special_chars = len(re.findall(r'[^a-zA-Z0-9\s]', text))
    if special_chars > 15:
        findings.append({
            "feature": "Symbol Density",
            "status": "warning",
            "message": "High number of special characters detected, often used to obfuscate URLs."
        })
    
    # AI Confidence rating
    if risk_score > 75:
        verdict = "Malicious"
        findings.append({
            "feature": "AI Confidence",
            "status": "danger",
            "message": "The AI classifier is highly confident this is a phishing attempt."
        })
    elif risk_score > 40:
        verdict = "Suspicious"
        findings.append({
            "feature": "AI Confidence",
            "status": "warning",
            "message": "The AI classifier found suspicious patterns resembling spam or phishing."
        })
    else:
        verdict = "Safe"
        findings.append({
            "feature": "AI Confidence",
            "status": "success",
            "message": "The AI classifier believes this text is safe."
        })
        
    return {
        "risk_score": risk_score,
        "verdict": verdict,
        "findings": findings
    }
