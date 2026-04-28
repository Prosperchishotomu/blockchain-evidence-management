from django.core.management.base import BaseCommand
from users.models import User
from cases.models import Case
from evidence.models import Evidence
from custody.models import ChainOfCustody
from django.utils import timezone
import uuid

class Command(BaseCommand):
    help = 'Seeds the database with professional forensic data'

    def handle(self, *args, **kwargs):
        self.stdout.write('Seeding data...')

        # 1. Create Users
        admin, _ = User.objects.get_or_create(
            email='admin@vchain.gov',
            defaults={
                'full_name': 'Administrator Chief',
                'role': 'ADMIN',
                'is_staff': True,
                'is_superuser': True
            }
        )
        admin.set_password('admin123')
        admin.save()

        officer, _ = User.objects.get_or_create(
            email='miller@vchain.gov',
            defaults={
                'full_name': 'Officer Janet Miller',
                'role': 'INVESTIGATOR'
            }
        )
        officer.set_password('miller123')
        officer.save()

        prosecutor, _ = User.objects.get_or_create(
            email='lawyer@vchain.gov',
            defaults={
                'full_name': 'Prosecutor Alan Reed',
                'role': 'PROSECUTOR'
            }
        )
        prosecutor.set_password('lawyer123')
        prosecutor.save()

        # 2. Create Cases
        case1, _ = Case.objects.get_or_create(
            case_number='CASE-20260413-A12B',
            defaults={
                'title': 'The Grand Plaza Theft',
                'description': 'Investigation into the digital security breach and physical theft at Grand Plaza Mall.',
                'status': 'OPEN',
                'created_by': admin
            }
        )
        case1.assigned_to.add(officer)

        # 3. Create Sample Evidence (Metadata only for seedling)
        # Note: In a real system you'd have actual files on disk
        evidence1, _ = Evidence.objects.get_or_create(
            evidence_id='EVID-256-A1',
            defaults={
                'case': case1,
                'title': 'CCTV_Entrance_North_Copy.mp4',
                'description': 'Main entrance footage showing suspect entering at 22:45.',
                'file_name': 'CCTV_Entrance_North_Copy.mp4',
                'file_type': 'video/mp4',
                'file_size': 125000000,
                'sha256_hash': 'f7c70c6757b42588e148cb797d08434057887d169ac46312520697951a941561',
                'uploaded_by': officer,
                'verification_status': 'VERIFIED',
                'blockchain_status': 'ANCHORED',
                'blockchain_tx_id': '0x4228062cc2754ecfa226b528569bd5ee'
            }
        )

        # 4. Create Custody Chain
        ChainOfCustody.objects.get_or_create(
            evidence=evidence1,
            action='CREATED',
            defaults={
                'performed_by': officer,
                'notes': 'Initial collection from site DVR.'
            }
        )

        self.stdout.write(self.style.SUCCESS('Successfully seeded forensic database.'))
 
