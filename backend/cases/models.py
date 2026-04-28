from django.db import models
from django.conf import settings
import random
import string

class Case(models.Model):
    STATUS_CHOICES = (
        ('OPEN', 'Open Analysis'),
        ('IN_PROGRESS', 'In Progress'),
        ('REVIEW', 'Under Review'),
        ('DEFERRED', 'Deferred'),
        ('CLOSED', 'Closed / Court Presented'),
    )

    case_number = models.CharField(max_length=50, unique=True, unique_for_date='created_at', help_text="Unique Forensic Case ID")
    title = models.CharField(max_length=255)
    description = models.TextField(blank=True, null=True)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='OPEN')
    created_by = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True, related_name='created_cases')
    assigned_to = models.ManyToManyField(settings.AUTH_USER_MODEL, related_name='assigned_cases', blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f"{self.case_number}: {self.title}"

    @classmethod
    def generate_case_number(cls):
        alphabet = string.ascii_uppercase + string.digits
        for _ in range(10):
            length = random.choice([5, 6])
            candidate = ''.join(random.choices(alphabet, k=length))
            if not cls.objects.filter(case_number=candidate).exists():
                return candidate
        # Fallback to a longer random identifier if the short pool collides
        return ''.join(random.choices(alphabet, k=8))
