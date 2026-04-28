# V-CHAIN System Testing & Deployment Guide

## Overview

The V-CHAIN forensic evidence system supports comprehensive testing of case management and secure file uploads. This guide covers running tests, understanding the implementation, and deploying to production.

---

## Part 1: Running Tests

### Unit & Integration Tests

Run all tests for the cases app:
```bash
python manage.py test cases
```

Run all tests for the evidence app:
```bash
python manage.py test evidence
```

Run specific test class:
```bash
python manage.py test cases.tests.CaseGenerationTests
```

Run a specific test method:
```bash
python manage.py test cases.tests.CaseAPIIntegrationTests.test_case_creation_endpoint_generates_unique_case_number
```

Run all tests in the entire project:
```bash
python manage.py test
```

### Running Tests with Coverage

Install coverage tool:
```bash
pip install coverage
```

Generate coverage report:
```bash
coverage run --source='.' manage.py test
coverage report
coverage html  # Creates htmlcov/index.html for visual report
```

---

## Part 2: Test Coverage

### Case Creation Tests

The `cases/tests.py` file contains the following test suites:

#### `CaseGenerationTests`
- ✅ **test_generate_case_number_random_unique_length** - Verifies case numbers are 5-6 characters, alphanumeric, and uppercase
- ✅ **test_serializer_create_assigns_unique_case_number** - Ensures unique case numbers are assigned only when saved

#### `CaseAPIIntegrationTests`
- ✅ **test_case_creation_endpoint_generates_unique_case_number** - Tests the REST API endpoint creates cases with auto-generated numbers
- ✅ **test_case_numbers_are_unique_across_multiple_creates** - Verifies no duplicate case numbers in rapid succession
- ✅ **test_case_created_by_is_set_to_requesting_user** - Ensures the authenticated user is recorded as creator
- ✅ **test_admin_can_view_all_cases** - Verifies admin role permissions
- ✅ **test_investigator_can_only_see_own_cases** - Enforces case visibility rules per user

### Evidence Upload Tests

The `evidence/test_integration.py` file contains:

#### `EvidenceUploadIntegrationTests`
- ✅ **test_upload_image_file_with_hashing** - Tests image upload with SHA-256 hash verification
- ✅ **test_upload_video_file_multiple_media_types** - Tests video, audio, document, and JPEG uploads
- ✅ **test_custody_chain_logged_on_evidence_creation** - Verifies chain of custody is recorded
- ✅ **test_file_metadata_capture_on_upload** - Checks filename, type, and size are stored
- ✅ **test_evidence_id_is_unique_per_upload** - Ensures each upload gets a unique evidence_id
- ✅ **test_evidence_query_by_case** - Tests filtering evidence by case ID
- ✅ **test_verification_status_initially_pending** - Confirms initial PENDING verification status

#### `EvidenceSecureStorageTests`
- ✅ **test_file_stored_in_protected_directory** - Verifies files use `evidence/%Y/%m/%d/` structure
- ✅ **test_sha256_ensures_file_integrity** - Validates hash computation accuracy

---

## Part 3: Secure File Storage Architecture

### Storage Strategy

V-CHAIN uses a **date-based directory structure** for secure file storage:

```
MEDIA_ROOT/
├── evidence/
│   ├── 2026/
│   │   ├── 04/
│   │   │   ├── 17/
│   │   │   │   ├── file_abc123.pdf
│   │   │   │   ├── video_xyz789.mp4
│   │   │   │   └── ...
```

**Benefits:**
- Prevents filename collisions
- Organizes by upload date
- Scalable for large deployments
- Supports easy archival and backup

### Supported Media Types

✅ **Video**: MP4, AVI, MOV, WebM, MKV  
✅ **Audio**: MP3, WAV, AAC, FLAC  
✅ **Images**: JPEG, PNG, GIF, TIFF, BMP  
✅ **Documents**: PDF, DOCX, XLSX, PPTX, TXT  
✅ **Archives**: ZIP, TAR, 7Z  

The system accepts **any file type** and determines MIME type using the `python-magic` library:

```python
import magic
mime = magic.Magic(mime=True)
file_type = mime.from_buffer(file_obj.read(1024))
```

### Security Features

#### 1. Cryptographic Hashing
Every file receives a **SHA-256 hash** computed in chunks:
```python
def compute_hash(self):
    sha256_hash = hashlib.sha256()
    for byte_block in self.file.chunks():
        sha256_hash.update(byte_block)
    return sha256_hash.hexdigest()
```

**Purpose:**
- Provides tamper-evident proof
- Enables integrity verification
- Court-admissible evidence fingerprint

#### 2. File Access Control
Files are protected by:
- Django's FileField upload restrictions
- User authentication (JWT tokens)
- Role-based access control (RBAC)
- Audit logging of all file accesses

#### 3. Chain of Custody Logging
Every file operation is recorded:
```
CREATED       → Initial upload by Officer
TRANSFERRED   → Custody transfer
VERIFIED      → Integrity check performed
RELEASED      → Case closure/evidence release
```

#### 4. Blockchain Anchoring (Optional)
Files are optionally anchored to Hyperledger Fabric:
- Immutable timestamp
- Third-party verification
- Court admissibility enhancement

---

## Part 4: Manual Testing with cURL/Postman

### 1. Create a Case

**Request:**
```bash
curl -X POST http://localhost:8000/api/cases/list/ \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Test Investigation Case",
    "description": "Manual test of case creation",
    "status": "OPEN"
  }'
```

**Response:**
```json
{
  "id": 1,
  "case_number": "ABC12",
  "title": "Test Investigation Case",
  "description": "Manual test of case creation",
  "status": "OPEN",
  "created_by": 1,
  "created_by_detail": {
    "id": 1,
    "username": "investigator"
  },
  "created_at": "2026-04-17T14:30:00Z",
  "updated_at": "2026-04-17T14:30:00Z"
}
```

### 2. Upload Evidence File

**Request:**
```bash
curl -X POST http://localhost:8000/api/evidence/files/ \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -F "case=1" \
  -F "title=Test Evidence Video" \
  -F "description=Manual test upload" \
  -F "file=@/path/to/video.mp4"
```

**Response:**
```json
{
  "id": 1,
  "evidence_id": "EVD001",
  "case": 1,
  "title": "Test Evidence Video",
  "description": "Manual test upload",
  "file": "/media/evidence/2026/04/17/video_abc123.mp4",
  "file_name": "video.mp4",
  "file_type": "video/mp4",
  "file_size": 1048576,
  "sha256_hash": "a1b2c3d4e5f6...",
  "verification_status": "PENDING",
  "blockchain_status": "UNANCHORED",
  "uploaded_by": 1,
  "uploaded_at": "2026-04-17T14:35:00Z"
}
```

### 3. Verify Evidence Integrity

**Request:**
```bash
curl -X POST http://localhost:8000/api/evidence/verify/1/ \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

**Response:**
```json
{
  "status": "VERIFIED",
  "current_hash": "a1b2c3d4e5f6...",
  "original_hash": "a1b2c3d4e5f6...",
  "blockchain_verified": true,
  "timestamp": "2026-04-17T14:40:00Z"
}
```

### 4. Securely Download Evidence File

**Endpoint:** `GET /api/evidence/files/{id}/download/`

**Access Control Rules:**
- ✅ **Admin/Superuser** - Always allowed
- ✅ **File Uploader** - Can download their own evidence
- ✅ **Case Creator** - Can download evidence from their case
- ✅ **Case Assigned Users** - Can download if assigned to the case
- ✅ **PROSECUTOR Role** - Can download any evidence
- ✅ **INVESTIGATOR Role** - Can download based on case assignment
- ❌ **COURT Role** - Denied unless specifically assigned
- ❌ **Unauthorized Users** - Returns 403 Forbidden

**Request (as uploader or authorized user):**
```bash
curl -X GET http://localhost:8000/api/evidence/files/1/download/ \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -o downloaded_evidence.mp4
```

**Success Response:**
- **Status:** 200 OK
- **Headers:** `Content-Disposition: attachment; filename="evidence.mp4"`
- **Body:** Binary file content

**Error Responses:**

Unauthorized access:
```bash
curl -X GET http://localhost:8000/api/evidence/files/1/download/ \
  -H "Authorization: Bearer UNAUTHORIZED_TOKEN"
```

Response (403 Forbidden):
```json
{
  "detail": "Permission denied to download this file."
}
```

Non-existent evidence:
```bash
curl -X GET http://localhost:8000/api/evidence/files/99999/download/ \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

Response (404 Not Found):
```json
{
  "detail": "Evidence not found"
}
```

**Logging:**
All download attempts are logged with:
- Evidence ID
- User email and role
- Access reason (UPLOADER, CASE_CREATOR, CASE_ASSIGNED, ROLE_PROSECUTOR, ADMIN_ACCESS)
- Timestamp

**Example Log Entries:**
```
INFO  Evidence download: evidence_id=EVD001, user=investigator@agency.gov, role=INVESTIGATOR, reason=CASE_ASSIGNED
WARNING  Unauthorized download attempt: evidence_id=EVD001, user=court@agency.gov, role=COURT
```

---

## Part 5: Testing Download Endpoint with Unit Tests

Run download endpoint tests:
```bash
python manage.py test evidence.tests.EvidenceDownloadAccessTest
```

**Test Suite Covers:**
- ✅ Unauthenticated users are denied (401)
- ✅ Uploader can download (200)
- ✅ Case creator can download (200)
- ✅ Assigned users can download (200)
- ✅ PROSECUTOR role can download any evidence (200)
- ✅ Admin/superuser can download (200)
- ✅ Unauthorized users are denied (403)
- ✅ Non-existent evidence returns 404
- ✅ Response headers include correct Content-Type and Content-Disposition

---

## Part 6: Getting JWT Tokens for Testing

### Login Endpoint

**Request:**
```bash
curl -X POST http://localhost:8000/api/users/login/ \
  -H "Content-Type: application/json" \
  -d '{
    "email": "investigator@agency.gov",
    "password": "securepass123"
  }'
```

**Response:**
```json
{
  "access": "eyJ0eXAiOiJKV1QiLCJhbGc...",
  "refresh": "eyJ0eXAiOiJKV1QiLCJhbGc..."
}
```

Use the `access` token in subsequent requests:
```bash
Authorization: Bearer eyJ0eXAiOiJKV1QiLCJhbGc...
```

---

## Part 7: Deployment Checklist

### Pre-Production

- [ ] Run full test suite: `python manage.py test`
- [ ] Check code coverage: `coverage report`
- [ ] Verify all migrations applied: `python manage.py migrate`
- [ ] Collect static files: `python manage.py collectstatic`
- [ ] Update `.env` with production settings
- [ ] Set `DEBUG=False` in settings
- [ ] Rotate `SECRET_KEY` to a new value
- [ ] Configure allowed hosts: `ALLOWED_HOSTS=['your-domain.com']`
- [ ] Set up database backups
- [ ] Configure secure file storage (S3/Azure recommended)
- [ ] Enable HTTPS only
- [ ] Set CORS properly: `CORS_ALLOW_ALL_ORIGINS=False`

### Production File Storage

For production, upgrade to cloud storage:

```python
# Using AWS S3
DEFAULT_FILE_STORAGE = 'storages.backends.s3boto3.S3Boto3Storage'

# Configure in .env:
AWS_ACCESS_KEY_ID=your_key
AWS_SECRET_ACCESS_KEY=your_secret
AWS_STORAGE_BUCKET_NAME=v-chain-evidence
AWS_S3_REGION_NAME=us-east-1
```

---

## Part 8: Troubleshooting

### Test Failures

**Problem:** Tests fail with "No such table"  
**Solution:** Run migrations before tests
```bash
python manage.py migrate
python manage.py test
```

**Problem:** Hash mismatch on verification  
**Solution:** Ensure file chunks are read sequentially
```python
# CORRECT: Sequential chunk reading
for chunk in file.chunks():
    hasher.update(chunk)

# INCORRECT: Reading entire file
hasher.update(file.read())
```

### File Upload Issues

**Problem:** "400 Bad Request" on file upload  
**Solution:** Verify Content-Type header
```bash
curl -F "file=@test.mp4" # Automatically sets correct MIME type
```

**Problem:** "Permission denied" on file storage  
**Solution:** Ensure MEDIA_ROOT directory is writable
```bash
chmod -R 755 backend/media/
```

---

## Summary

✅ **Case numbers** are randomly generated (5-6 chars, unique)  
✅ **Evidence files** support all media types with SHA-256 hashing  
✅ **Secure storage** uses date-based directory structure  
✅ **Chain of custody** is immutably recorded  
✅ **Comprehensive tests** ensure system reliability  
✅ **Production-ready** deployment guidelines provided  

For questions or issues, refer to the test files or contact the development team.
