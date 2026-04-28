from django.db import models
from django.conf import settings
from cases.models import Case
import hashlib
import os
import random
import string

class Evidence(models.Model):
    VERIFICATION_STATUS = (
        ('PENDING', 'Pending Verification'),
        ('VERIFIED', 'Verified Integrity'),
        ('TAMPERED', 'TAMPERING DETECTED'),
    )

    BLOCKCHAIN_STATUS = (
        ('UNANCHORED', 'Not Anchored'),
        ('PENDING', 'Anchoring in Progress'),
        ('ANCHORED', 'Anchored to Blockchain'),
        ('FAILED', 'Anchoring Failed'),
    )

    evidence_id = models.CharField(max_length=50, unique=True, help_text="Evidence Reference ID / Tag")
    case = models.ForeignKey(Case, on_delete=models.CASCADE, related_name='evidence_items')
    title = models.CharField(max_length=255)
    description = models.TextField(blank=True)
    
    file = models.FileField(upload_to='evidence/%Y/%m/%d/')
    file_name = models.CharField(max_length=500)
    file_type = models.CharField(max_length=100)
    file_size = models.BigIntegerField()
    
    sha256_hash = models.CharField(max_length=64, db_index=True)
    current_hash = models.CharField(max_length=64, null=True, blank=True)
    
    verification_status = models.CharField(max_length=20, choices=VERIFICATION_STATUS, default='PENDING')
    blockchain_status = models.CharField(max_length=20, choices=BLOCKCHAIN_STATUS, default='UNANCHORED')
    
    blockchain_tx_id = models.CharField(max_length=255, null=True, blank=True)
    uploaded_by = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True)
    device_source = models.CharField(max_length=255, blank=True, help_text="Source device (e.g., Axon Body 3, iPhone 14)")
    collected_at = models.DateTimeField(null=True, blank=True)
    uploaded_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-uploaded_at']
        verbose_name_plural = "Evidence"

    def __str__(self):
        return f"{self.evidence_id}: {self.title}"

    @classmethod
    def generate_evidence_id(cls):
        """Generates a unique evidence ID (8 alphanumeric characters)."""
        alphabet = string.ascii_uppercase + string.digits
        for _ in range(10):
            candidate = ''.join(random.choices(alphabet, k=8))
            if not cls.objects.filter(evidence_id=candidate).exists():
                return candidate
        # Fallback to longer random identifier
        return ''.join(random.choices(alphabet, k=12))

    def compute_hash(self):
        """Computes SHA-256 hash of the uploaded file."""
        sha256_hash = hashlib.sha256()
        # Read in chunks to handle large files efficiently
        for byte_block in self.file.chunks():
            sha256_hash.update(byte_block)
        return sha256_hash.hexdigest()

class VerificationRecord(models.Model):
    evidence = models.ForeignKey(Evidence, on_delete=models.CASCADE, related_name='verification_attempts')
    original_hash = models.CharField(max_length=64)
    recalculated_hash = models.CharField(max_length=64)
    result = models.CharField(max_length=20)
    verified_by = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True)
    verified_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"Verification for {self.evidence.evidence_id} - {self.result}"
