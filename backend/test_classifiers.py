import sys
import os
import django

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'config.settings')
django.setup()

from ml_engine.audio_classifier import AudioClassifier
from ml_engine.video_classifier import VideoClassifier
from ml_engine.call_classifier import CallClassifier

print("\n--- Testing ML Classifiers ---")

# 1. Test Audio Deepfake Detection
audio_clf = AudioClassifier()
safe_audio = "normal conversational voice patterns"
dangerous_audio = "deepfake synthetic pattern frequency matched"

print("\n[AUDIO SCANNER]")
print(f"Testing Safe String: {audio_clf.predict(safe_audio)}")
print(f"Testing Deepfake String: {audio_clf.predict(dangerous_audio)}")

# 2. Test Video Deepfake Detection
video_clf = VideoClassifier()
dangerous_video = "face morphing detected in video feed, fake artifacts"

print("\n[VIDEO SCANNER]")
print(f"Testing Deepfake Frame: {video_clf.predict(dangerous_video)}")

# 3. Test Caller ID Detection
call_clf = CallClassifier()
spam_call = "+44 555 1234"

print("\n[PHONE CALL SCANNER]")
print(f"Testing VoIP/Spam Number: {call_clf.predict(spam_call)}")
print("\n------------------------------\n")
