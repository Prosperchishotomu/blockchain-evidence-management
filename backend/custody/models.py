from django.db import models
from django.conf import settings
from evidence.models import Evidence

class ChainOfCustody(models.Model):
    ACTION_CHOICES = (
        ('CREATED', 'Evidence Created / Registered'),
        ('VIEWED', 'Evidence Viewed'),
        ('DOWNLOADED', 'Evidence Downloaded'),
        ('VERIFIED', 'Integrity Verified'),
        ('TRANSFERRED', 'Custody Transferred'),
        ('APPROVED', 'Approved for Court'),
        ('ARCHIVED', 'Evidence Archived'),
    )

    evidence = models.ForeignKey(Evidence, on_delete=models.CASCADE, related_name='custody_chain')
    action = models.CharField(max_length=20, choices=ACTION_CHOICES)
    performed_by = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True, related_name='custody_actions')
    
    previous_custodian = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True, related_name='custody_transfers_from')
    new_custodian = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True, related_name='custody_transfers_to')
    
    notes = models.TextField(blank=True)
    timestamp = models.DateTimeField(auto_now_add=True)
    ip_address = models.GenericIPAddressField(null=True, blank=True)
    
    class Meta:
        ordering = ['-timestamp']
        verbose_name_plural = "Chain of Custody Entries"

    def __str__(self):
        return f"{self.get_action_display()} - {self.evidence.evidence_id} by {self.performed_by}"
