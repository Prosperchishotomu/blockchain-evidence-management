import hashlib
from django.test import TestCase, Client
from django.core.files.uploadedfile import SimpleUploadedFile
from django.contrib.auth import get_user_model
from django.urls import reverse
from cases.models import Case
from .models import Evidence, VerificationRecord

User = get_user_model()


class EvidenceIntegrityTest(TestCase):
    def setUp(self):
        self.user = User.objects.create_user(
            email="test@forensic.com",
            full_name="Test User",
            role="INVESTIGATOR",
            password="password",
        )
        self.case = Case.objects.create(
            case_number="CASE-TEST-001",
            title="Integration Test Case",
            created_by=self.user,
        )

        content = b"This is some forensic evidence content."
        self.original_hash = hashlib.sha256(content).hexdigest()
        self.file = SimpleUploadedFile("evidence.txt", content)

        self.evidence = Evidence.objects.create(
            case=self.case,
            title="Test Evidence",
            file=self.file,
            file_size=len(content),
            sha256_hash=self.original_hash,
            uploaded_by=self.user,
        )

    def test_evidence_hashing_consistency(self):
        """Verify that the stored hash matches the computed hash of the file content."""
        sha256_hash = hashlib.sha256()
        for chunk in self.evidence.file.chunks():
            sha256_hash.update(chunk)
        self.assertEqual(sha256_hash.hexdigest(), self.evidence.sha256_hash)

    def test_tamper_detection(self):
        """Verify that a modification to the file content (if simulated) would be detectable."""
        # Simulated verification logic
        tampered_content = b"This is some TAMPERED forensic evidence content."
        tampered_hash = hashlib.sha256(tampered_content).hexdigest()

        self.assertNotEqual(tampered_hash, self.evidence.sha256_hash)

    def test_verification_record_creation(self):
        """Verify that VerificationRecord objects are correctly created."""
        record = VerificationRecord.objects.create(
            evidence=self.evidence,
            original_hash=self.evidence.sha256_hash,
            recalculated_hash=self.evidence.sha256_hash,
            result="VERIFIED",
            verified_by=self.user,
        )
        self.assertEqual(record.result, "VERIFIED")
        self.assertEqual(VerificationRecord.objects.count(), 1)


class EvidenceDownloadAccessTest(TestCase):
    """Test secure download endpoint with various access control scenarios."""
    
    def setUp(self):
        self.client = Client()
        
        # Create users with different roles
        self.uploader = User.objects.create_user(
            email="uploader@forensic.com",
            full_name="Evidence Uploader",
            role="INVESTIGATOR",
            password="password",
        )
        self.case_creator = User.objects.create_user(
            email="creator@forensic.com",
            full_name="Case Creator",
            role="INVESTIGATOR",
            password="password",
        )
        self.assigned_user = User.objects.create_user(
            email="assigned@forensic.com",
            full_name="Assigned User",
            role="INVESTIGATOR",
            password="password",
        )
        self.prosecutor = User.objects.create_user(
            email="prosecutor@forensic.com",
            full_name="Prosecutor",
            role="PROSECUTOR",
            password="password",
        )
        self.unauthorized_user = User.objects.create_user(
            email="unauthorized@forensic.com",
            full_name="Unauthorized User",
            role="COURT",
            password="password",
        )
        self.admin_user = User.objects.create_superuser(
            email="admin@forensic.com",
            full_name="Admin User",
            password="password",
        )

        # Create case
        self.case = Case.objects.create(
            case_number="CASE-TEST-002",
            title="Download Test Case",
            created_by=self.case_creator,
        )
        self.case.assigned_to.add(self.assigned_user)

        # Create evidence
        content = b"Sensitive forensic evidence content"
        self.file = SimpleUploadedFile("evidence.bin", content)
        self.evidence = Evidence.objects.create(
            case=self.case,
            title="Download Test Evidence",
            file=self.file,
            file_name="evidence.bin",
            file_type="application/octet-stream",
            file_size=len(content),
            sha256_hash=hashlib.sha256(content).hexdigest(),
            uploaded_by=self.uploader,
        )

    def test_unauthenticated_cannot_download(self):
        """Verify that unauthenticated users cannot download evidence."""
        url = reverse('evidence-download', kwargs={'pk': self.evidence.id})
        response = self.client.get(url)
        self.assertEqual(response.status_code, 401)

    def test_uploader_can_download(self):
        """Verify that the uploader can download their evidence."""
        self.client.force_login(self.uploader)
        url = reverse('evidence-download', kwargs={'pk': self.evidence.id})
        response = self.client.get(url)
        self.assertEqual(response.status_code, 200)
        self.assertIn('content-disposition', response)

    def test_case_creator_can_download(self):
        """Verify that the case creator can download evidence from their case."""
        self.client.force_login(self.case_creator)
        url = reverse('evidence-download', kwargs={'pk': self.evidence.id})
        response = self.client.get(url)
        self.assertEqual(response.status_code, 200)

    def test_assigned_user_can_download(self):
        """Verify that a user assigned to the case can download evidence."""
        self.client.force_login(self.assigned_user)
        url = reverse('evidence-download', kwargs={'pk': self.evidence.id})
        response = self.client.get(url)
        self.assertEqual(response.status_code, 200)

    def test_prosecutor_can_download(self):
        """Verify that PROSECUTOR role can download any evidence."""
        self.client.force_login(self.prosecutor)
        url = reverse('evidence-download', kwargs={'pk': self.evidence.id})
        response = self.client.get(url)
        self.assertEqual(response.status_code, 200)

    def test_admin_can_download(self):
        """Verify that admin/superuser can download any evidence."""
        self.client.force_login(self.admin_user)
        url = reverse('evidence-download', kwargs={'pk': self.evidence.id})
        response = self.client.get(url)
        self.assertEqual(response.status_code, 200)

    def test_unauthorized_user_cannot_download(self):
        """Verify that unauthorized users get 403 Forbidden."""
        self.client.force_login(self.unauthorized_user)
        url = reverse('evidence-download', kwargs={'pk': self.evidence.id})
        response = self.client.get(url)
        self.assertEqual(response.status_code, 403)
        self.assertIn('Permission denied', response.json()['detail'])

    def test_nonexistent_evidence_returns_404(self):
        """Verify that accessing non-existent evidence returns 404."""
        self.client.force_login(self.uploader)
        url = reverse('evidence-download', kwargs={'pk': 99999})
        response = self.client.get(url)
        self.assertEqual(response.status_code, 404)

    def test_download_response_headers(self):
        """Verify that download response has correct headers."""
        self.client.force_login(self.uploader)
        url = reverse('evidence-download', kwargs={'pk': self.evidence.id})
        response = self.client.get(url)
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response['Content-Type'], 'application/octet-stream')
        self.assertIn('attachment', response.get('Content-Disposition', ''))
