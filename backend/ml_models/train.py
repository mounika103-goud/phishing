import os
import pandas as pd
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.ensemble import RandomForestClassifier
from sklearn.pipeline import Pipeline
import joblib

# Realistic synthetic dataset
data = [
    # Phishing
    ("URGENT: Your account has been suspended. Click here to verify: http://suspicious-login-update.com", 1),
    ("You've won a $1000 Walmart gift card! Claim now at http://free-gift-card-winner.net", 1),
    ("Security Alert: Unauthorized access detected. Update your password: http://paypal-security-auth.com", 1),
    ("Please verify your banking details immediately to avoid account closure: http://chase-bank-verify.info", 1),
    ("Netflix payment failed. Update billing info here: http://netflix-billing-update-secure.com", 1),
    ("Your package delivery failed. Pay $1.99 shipping fee at http://usps-delivery-fees.com", 1),
    ("Internal IT: Required system migration. Log in with your credentials at http://corporate-sso-migration.net", 1),
    ("Claim your tax refund of $854.00 now. Visit http://irs-refund-claims.org", 1),
    ("Confirm your apple id immediately: http://apple-id-verify-now.com", 1),
    ("Exclusive offer just for you! Click http://bit.ly/xyz123 to unlock.", 1),
    
    # Safe
    ("Hey mom, I'll be home for dinner around 7 PM.", 0),
    ("Please review the attached quarterly report and let me know your thoughts.", 0),
    ("Don't forget our meeting tomorrow at 10 AM in conference room B.", 0),
    ("Can you pick up some milk on your way back?", 0),
    ("The latest version of the software has been deployed to production.", 0),
    ("Check out this cool recipe I found: https://www.allrecipes.com/recipe/12345", 0),
    ("Your Amazon order #123-456 has shipped. Track it at https://amazon.com/orders", 0),
    ("I'm running 5 mins late, hold the table!", 0),
    ("Please see the documentation at https://docs.python.org/3/ for more details.", 0),
    ("Thanks for the update, looking forward to the results.", 0)
]

def train_model():
    print("Preparing dataset...")
    df = pd.DataFrame(data, columns=['text', 'label'])
    
    # Create an advanced ML pipeline
    # TfidfVectorizer converts text to numerical vectors
    # RandomForestClassifier learns to classify these vectors
    pipeline = Pipeline([
        ('tfidf', TfidfVectorizer(max_features=500, ngram_range=(1, 2))),
        ('rf', RandomForestClassifier(n_estimators=100, random_state=42))
    ])
    
    print("Training the Advanced ML Pipeline...")
    pipeline.fit(df['text'], df['label'])
    
    # Save the real model
    model_path = os.path.join(os.path.dirname(__file__), 'phishing_model.pkl')
    joblib.dump(pipeline, model_path)
    
    print(f"Model successfully trained and saved to {model_path}.")
    
    # Quick Test
    test_texts = [
        "Your account is locked. Verify at http://scam.com",
        "See you at the park later!"
    ]
    predictions = pipeline.predict_proba(test_texts)
    print("\nTest Predictions:")
    for text, prob in zip(test_texts, predictions):
        print(f"'{text}' -> Risk: {prob[1]*100:.1f}%")

if __name__ == '__main__':
    train_model()
