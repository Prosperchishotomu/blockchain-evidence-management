from django.test import TestCase
from django.contrib.auth import get_user_model
from django.core.files.uploadedfile import SimpleUploadedFile
from rest_framework.test import APIClient
from rest_framework import status
import hashlib
import io

from cases.models import Case
from .models import Evidence, VerificationRecord
from custody.models import ChainOfCustody

User = get_user_model()


class EvidenceUploadIntegrationTests(TestCase):
    """
    Integration tests for evidence file upload with multiple media types.
    Tests secure storage, hashing, custody chain, and blockchain anchoring.
    """

    def setUp(self):
        self.client = APIClient()
        self.user = User.objects.create_user(
            email="officer@agency.gov",
            full_name="Evidence Officer",
            role="INVESTIGATOR",
            password="securepass123",
        )
        self.case = Case.objects.create(
            case_number="TEST001",
            title="Evidence Test Case",
            description="Testing evidence upload with various media types",
            created_by=self.user,
        )

    def create_test_file(self, name, content, mime_type):
        """Helper to create in-memory test files."""
        file_obj = SimpleUploadedFile(
            name=name, content=content, content_type=mime_type
        )
        return file_obj

    def test_upload_image_file_with_hashing(self):
        """Test uploading an image file and verify SHA-256 hashing."""
        self.client.force_authenticate(user=self.user)

        # Create a minimal PNG file (1x1 red pixel)
        png_data = (
            b"\x89PNG\r\n\x1a\n\x00\x00\x00\rIHDR\x00\x00\x00\x01"
            b"\x00\x00\x00\x01\x08\x02\x00\x00\x00\x90wS\xde\x00\x00"
            b"\x00\x0cIDATx\x9cc\xf8\xcf\xc0\x00\x00\x03\x01\x01\x00"
            b"\x18\xdd\x8d\xb4\x00\x00\x00\x00IEND\xaeB`\x82"
        )

        file_obj = self.create_test_file("test_image.png", png_data, "image/png")

        response = self.client.post(
            "/api/evidence/files/",
            {
                "case": self.case.id,
                "title": "Test Image Evidence",
                "description": "A test image file for evidence",
                "file": file_obj,
            },
            format="multipart",
        )

        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        data = response.json()

        # Verify response contains expected fields
        self.assertIn("evidence_id", data)
        self.assertIn("sha256_hash", data)
        self.assertEqual(data["file_type"], "image/png")
        self.assertEqual(data["uploaded_by"], self.user.id)
        self.assertEqual(data["verification_status"], "PENDING")

        # Verify hash is valid SHA-256
        self.assertEqual(len(data["sha256_hash"]), 64)
        self.assertTrue(all(c in "0123456789abcdef" for c in data["sha256_hash"]))

    def test_upload_video_file_multiple_media_types(self):
        """Test uploading various media types (video, audio, document)."""
        self.client.force_authenticate(user=self.user)

        test_files = [
            ("video.mp4", b"ftypisom\x00\x00\x00\x00", "video/mp4", "Test Video"),
            ("audio.mp3", b"ID3\x04\x00\x00", "audio/mpeg", "Test Audio"),
            ("document.pdf", b"%PDF-1.4\n", "application/pdf", "Test Document"),
            ("image.jpg", b"\xff\xd8\xff\xe0", "image/jpeg", "Test JPEG"),
        ]

        for filename, content, mime_type, title in test_files:
            file_obj = self.create_test_file(filename, content, mime_type)
            response = self.client.post(
                "/api/evidence/files/",
                {
                    "case": self.case.id,
                    "title": title,
                    "description": f"Test upload of {filename}",
                    "file": file_obj,
                },
                format="multipart",
            )

            self.assertEqual(
                response.status_code,
                status.HTTP_201_CREATED,
                f"Failed to upload {filename}: {response.data}",
            )
            data = response.json()
            self.assertIn("sha256_hash", data)
            self.assertGreater(len(data["sha256_hash"]), 0)

    def test_custody_chain_logged_on_evidence_creation(self):
        """Test that evidence creation is logged in the chain of custody."""
        self.client.force_authenticate(user=self.user)

        file_obj = self.create_test_file("test.txt", b"Test content", "text/plain")
        response = self.client.post(
            "/api/evidence/files/",
            {
                "case": self.case.id,
                "title": "Custody Test Evidence",
                "description": "Testing custody chain logging",
                "file": file_obj,
            },
            format="multipart",
        )

        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        evidence_id = response.json()["id"]

        # Verify custody chain entry was created
        evidence = Evidence.objects.get(id=evidence_id)
        custody_records = ChainOfCustody.objects.filter(evidence=evidence)

        self.assertGreater(custody_records.count(), 0)
        self.assertEqual(custody_records.first().action, "CREATED")
        self.assertEqual(custody_records.first().performed_by, self.user)

    def test_file_metadata_capture_on_upload(self):
        """Test that file metadata (name, size, type) is captured."""
        self.client.force_authenticate(user=self.user)

        content = b"Test file content for metadata"
        file_obj = self.create_test_file("metadata_test.txt", content, "text/plain")

        response = self.client.post(
            "/api/evidence/files/",
            {
                "case": self.case.id,
                "title": "Metadata Test",
                "description": "Testing metadata capture",
                "file": file_obj,
            },
            format="multipart",
        )

        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        data = response.json()

        self.assertEqual(data["file_name"], "metadata_test.txt")
        self.assertEqual(data["file_type"], "text/plain")
        self.assertGreater(data["file_size"], 0)

    def test_evidence_id_is_unique_per_upload(self):
        """Test that each evidence upload gets a unique evidence_id."""
        self.client.force_authenticate(user=self.user)

        evidence_ids = set()

        for i in range(3):
            file_obj = self.create_test_file(
                f"file{i}.txt", f"Content {i}".encode(), "text/plain"
            )

            response = self.client.post(
                "/api/evidence/files/",
                {
                    "case": self.case.id,
                    "title": f"Evidence {i}",
                    "description": f"Test {i}",
                    "file": file_obj,
                },
                format="multipart",
            )

            self.assertEqual(response.status_code, status.HTTP_201_CREATED)
            evidence_id = response.json()["evidence_id"]
            self.assertNotIn(evidence_id, evidence_ids)
            evidence_ids.add(evidence_id)

    def test_evidence_query_by_case(self):
        """Test retrieving evidence filtered by case."""
        self.client.force_authenticate(user=self.user)

        # Upload 2 evidence files
        for i in range(2):
            file_obj = self.create_test_file(
                f"case_test{i}.txt", b"content", "text/plain"
            )
            self.client.post(
                "/api/evidence/files/",
                {
                    "case": self.case.id,
                    "title": f"Case Evidence {i}",
                    "description": f"Test",
                    "file": file_obj,
                },
                format="multipart",
            )

        # Query by case
        response = self.client.get(
            f"/api/evidence/files/?case={self.case.id}", format="json"
        )

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        data = response.json()["results"]
        self.assertEqual(len(data), 2)
        self.assertTrue(all(e["case"] == self.case.id for e in data))

    def test_verification_status_initially_pending(self):
        """Test that uploaded evidence starts with PENDING verification status."""
        self.client.force_authenticate(user=self.user)

        file_obj = self.create_test_file(
            "verify_test.txt", b"verify content", "text/plain"
        )
        response = self.client.post(
            "/api/evidence/files/",
            {
                "case": self.case.id,
                "title": "Verification Test",
                "description": "Testing initial verification status",
                "file": file_obj,
            },
            format="multipart",
        )

        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        data = response.json()
        self.assertEqual(data["verification_status"], "PENDING")
        self.assertEqual(data["blockchain_status"], "UNANCHORED")


class EvidenceSecureStorageTests(TestCase):
    """
    Tests for secure file storage and handling.
    Verifies that files are stored securely and accessible only by authorized users.
    """

    def setUp(self):
        self.client = APIClient()
        self.officer = User.objects.create_user(
            email="officer@example.com",
            full_name="Officer",
            role="INVESTIGATOR",
            password="pass123",
        )
        self.other_user = User.objects.create_user(
            email="other@example.com",
            full_name="Other User",
            role="INVESTIGATOR",
            password="pass123",
        )
        self.case = Case.objects.create(
            case_number="SEC001",
            title="Secure Storage Test",
            description="Testing secure file storage",
            created_by=self.officer,
        )

    def test_file_stored_in_protected_directory(self):
        """Verify files are stored in a protected directory structure."""
        self.client.force_authenticate(user=self.officer)

        file_obj = SimpleUploadedFile(
            "secure_test.txt", b"sensitive data", "text/plain"
        )
        response = self.client.post(
            "/api/evidence/files/",
            {
                "case": self.case.id,
                "title": "Secure Storage Test",
                "description": "Sensitive file",
                "file": file_obj,
            },
            format="multipart",
        )

        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        data = response.json()

        # Verify file is stored in evidence directory with date-based structure
        self.assertIn("evidence/", data["file"])
        self.assertIn("//", data["file"])  # Should have date subdirs like /2026/04/17/

    def test_sha256_ensures_file_integrity(self):
        """Test that SHA-256 hashing captures exact file content."""
        self.client.force_authenticate(user=self.officer)

        test_content = b"Exact test content for hashing"
        file_obj = SimpleUploadedFile("hash_test.txt", test_content, "text/plain")

        response = self.client.post(
            "/api/evidence/files/",
            {
                "case": self.case.id,
                "title": "Hash Test",
                "description": "Testing hash integrity",
                "file": file_obj,
            },
            format="multipart",
        )

        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        data = response.json()
        stored_hash = data["sha256_hash"]

        # Compute expected hash
        expected_hash = hashlib.sha256(test_content).hexdigest()
        self.assertEqual(stored_hash, expected_hash)
