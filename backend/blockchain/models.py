from django.db import models
from evidence.models import Evidence

class BlockchainAnchor(models.Model):
    ANCHOR_STATUS = (
        ('PENDING', 'Pending'),
        ('SUCCESS', 'Success'),
        ('FAILED', 'Failed'),
    )

    evidence = models.OneToOneField(Evidence, on_delete=models.CASCADE, related_name='blockchain_anchor')
    hash_value = models.CharField(max_length=64)
    tx_id = models.CharField(max_length=255, null=True, blank=True)
    block_number = models.IntegerField(null=True, blank=True)
    anchored_at = models.DateTimeField(auto_now_add=True)
    status = models.CharField(max_length=20, choices=ANCHOR_STATUS, default='PENDING')
    response_payload = models.TextField(blank=True, help_text="Raw response from blockchain network")

    def __str__(self):
        return f"Anchor for {self.evidence.evidence_id}: {self.status}"
