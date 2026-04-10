import urllib.request
import json
import urllib.error

url = 'http://192.168.29.207:8000/api/auth/register/'
data = json.dumps({
    "username": "testuser_123",
    "email": "test@test.com",
    "password": "Password123!"
}).encode('utf-8')

req = urllib.request.Request(url, data=data, headers={'Content-Type': 'application/json'})

try:
    with urllib.request.urlopen(req) as response:
        print("Status Code:", response.getcode())
        print("Response:", response.read().decode('utf-8'))
except urllib.error.HTTPError as e:
    print("HTTP Error:", e.code)
    print("Error Body:", e.read().decode('utf-8'))
except Exception as e:
    print("Error:", str(e))
