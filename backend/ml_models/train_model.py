import pandas as pd
import numpy as np
from sklearn.ensemble import RandomForestClassifier
import joblib
import re
import os

def extract_features(text):
    """ Extract structural features from URL or SMS """
    # 1. Length of the string
    length = len(text)
    # 2. Number of digits
    num_digits = sum(c.isdigit() for c in text)
    # 3. Number of special characters
    special_chars = len(re.findall(r'[^a-zA-Z0-9\s]', text))
    # 4. Presence of keywords commonly used in phishing
    keywords = ['urgent', 'win', 'prize', 'bank', 'login', 'verify', 'account', 'update', 'password']
    keyword_match = sum(1 for kw in keywords if kw in text.lower())
    # 5. Is typical URL protocol presence (http/https vs none for sms)
    has_http = 1 if 'http' in text.lower() else 0

    return [length, num_digits, special_chars, keyword_match, has_http]

def train_model(output_path):
    print("Generating synthetic dataset...")
    
    # Synthetic dataset for mock testing
    # Safe texts
    safe_data = [
        "Hey, are we still meeting tomorrow?",
        "https://www.google.com",
        "Your pizza has arrived. Enjoy!",
        "https://wikipedia.org/wiki/India",
        "Happy birthday!",
        "https://github.com/login",
    ]
    
    # Malicious texts
    phishing_data = [
        "URGENT: Your bank account is compromised. Click to verify: http://bit.ly/123",
        "You won a prize! http://win-prize-fast.com",
        "Update your Apple ID password here: http://apple-update-pwd.login-security.com",
        "Your package is delayed. Verify address: http://scam-delivery.com",
        "Win a free iPhone click here now urgent",
    ]
    
    X = []
    y = []
    
    for text in safe_data:
        X.append(extract_features(text))
        y.append(0) # 0 = Safe
        
    for text in phishing_data:
        X.append(extract_features(text))
        y.append(1) # 1 = Scammer/Phishing
        
    # Oversampling to pretend we have more data
    X = np.array(X * 50)
    y = np.array(y * 50)
    
    print("Training Random Forest...")
    rf = RandomForestClassifier(n_estimators=100, max_depth=5, random_state=42)
    rf.fit(X, y)
    
    os.makedirs(os.path.dirname(output_path), exist_ok=True)
    joblib.dump(rf, output_path)
    print(f"Mock Model gracefully saved to {output_path}")

if __name__ == "__main__":
    train_model(os.path.join(os.path.dirname(__file__), 'random_forest_mock.pkl'))
