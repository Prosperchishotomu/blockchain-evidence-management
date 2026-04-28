# V-CHAIN: Blockchain-Based Digital Evidence Protection System

V-CHAIN is a production-oriented forensic management platform designed to ensure the integrity, traceability, and legality of digital evidence in criminal investigations. Utilizing a robust tech stack, it provides a cryptographically secured chain of custody backed by a simulated Hyperledger Fabric blockchain ledger.

## 🚀 System Architecture

The application is built on a modular microservices-inspired architecture:

- **Frontend**: React (TypeScript) with a modern, high-fidelity UI powered by Tailwind CSS and Lucide icons.
- **Backend API**: Python Django with Django REST Framework (DRF), providing secure, role-based endpoints.
- **Database**: PostgreSQL for persistent, structured storage of case and evidence metadata.
- **Asynchronous Processing**: Celery with Redis for background hashing (SHA-256) and blockchain anchoring jobs.
- **Integrity Layer**: Custom-built SHA-256 hashing service and a Mock Blockchain Ledger to simulate audit-grade immutability.
- **Security**: JWT Authentication with scoped permissions (Admin, Investigator, Supervisor, Court).

## 📁 Project Structure

```bash
Cryptography/
├── backend/                # Project Root (Django)
│   ├── config/             # Main project settings & URL routing
│   ├── users/              # Auth, JWT, and User Profile management
│   ├── cases/              # Investigation Case management
│   ├── evidence/           # File handling, SHA-256 Hashing, and Verification
│   ├── custody/            # Append-only Chain of Custody logs
│   ├── audit/              # Sensitive action middleware and audit trails
│   ├── blockchain/         # Hyperledger Fabric abstraction & Persistence layer
│   ├── analytics_reports/  # PDF/CSV Report generation engine
│   └── media/              # Secure media storage (Local for Dev)
└── frontend/               # React TypeScript Application
    ├── src/
    │   ├── components/     # High-fidelity reusable UI components
    │   ├── context/        # Auth and state management
    │   ├── pages/          # Full-page forensic interfaces
    │   └── services/       # Axios API layer
    └── public/             # Static assets
```

## 🔒 Forensic Workflows

### 1. Evidence Registration
Investigators upload digital assets (text, images, video, etc.). The system immediately:
- Generates an immutable UUID for the evidence record.
- Computes a SHA-256 hash in a background Celery worker.
- Anchors the hash and metadata into the permanent Blockchain ledger.
- Initializes the Chain of Custody record.

### 2. Integrity Verification
At any point, the system can perform a "Spot Audit." It re-processes the stored file, generates a fresh hash, and compares it against:
- The originally recorded hash in PostgreSQL.
- The anchored record in the `blockchain_ledger.json`.
- Alerts are instantly triggered if even a single bit of the file has been altered.

### 3. Chain of Custody
Every interaction (viewing, downloading, transferring) is recorded in an append-only log with:
- Performed By (Actor)
- Source IP Address
- Global Timestamp
- Action Descriptor & Notes

## 🛠️ Setup & Installation

### Prerequisites
- Python 3.12+
- Node.js & npm
- Redis (for Celery workers)
- PostgreSQL

### Backend Setup
1. `cd backend`
2. `pip install -r requirements.txt` (Ensure `django-environ`, `celery`, `redis`, `psycopg2-binary`, `reportlab` are included)
3. Create a `.env` file with `DEBUG=True` and `DATABASE_URL`.
4. `python manage.py migrate`
5. `python manage.py runserver`
6. (Separate terminal) `celery -A config worker -l info`

### Frontend Setup
1. `cd frontend`
2. `npm install`
3. `npm run dev`

## Deliverables (Checklist)
- [x] Full System Architecture Explanation
- [x] Django Model & DRF Serializer Suite
- [x] React TypeScript Frontend with Modern Styling
- [x] SHA-256 Hashing & Tamper Detection Workflows
- [x] Hyperledger Fabric Abstraction (Mocked)
- [x] PDF/CSV Automated Reporting
- [x] Comprehensive JWT Role-Based Access Control

##  Evaluation & Tests
The backend includes a comprehensive test suite for verifying the cryptographic integrity:
- `python manage.py test evidence` (Validates hashing logic)
- `python manage.py test blockchain` (Validates ledger persistence)

---
*Created for Professor Chishotomu - Cryptography & Digital Forensics Capstone.*
