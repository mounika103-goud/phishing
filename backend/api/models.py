from django.db import models
from django.contrib.auth.models import AbstractUser

class User(AbstractUser):
    is_premium = models.BooleanField(default=False)
    
    # Add related_name to avoid clash with built-in auth.User
    groups = models.ManyToManyField(
        'auth.Group',
        related_name='api_users',
        blank=True,
    )
    user_permissions = models.ManyToManyField(
        'auth.Permission',
        related_name='api_users_permissions',
        blank=True,
    )

class ScanHistory(models.Model):
    SCAN_TYPES = (
        ('URL', 'URL'),
        ('TEXT', 'TEXT'),
        ('CALL', 'CALL'),
        ('AUDIO', 'AUDIO'),
        ('VIDEO', 'VIDEO'),
    )

    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='scans')
    input_text = models.TextField()
    scan_type = models.CharField(max_length=10, choices=SCAN_TYPES)
    risk_score = models.IntegerField()
    findings_json = models.JSONField(default=dict)
    timestamp = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.user.username} - {self.scan_type} [{self.risk_score}]"

class ThreatReport(models.Model):
    user = models.ForeignKey(User, on_delete=models.SET_NULL, null=True)
    suspicious_url = models.URLField()
    description = models.TextField(blank=True)
    status = models.CharField(max_length=20, default='PENDING')
    reported_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.suspicious_url
