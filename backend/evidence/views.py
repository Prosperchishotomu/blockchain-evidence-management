from rest_framework import viewsets, permissions, status
from rest_framework.response import Response
from rest_framework.decorators import action
from django.http import FileResponse, Http404
from .models import Evidence, VerificationRecord
from .serializers import EvidenceSerializer, VerificationRecordSerializer
from .tasks import anchor_evidence_task
from custody.models import ChainOfCustody
from blockchain.services import MockBlockchainService
import hashlib
import logging

logger = logging.getLogger(__name__)

class EvidenceViewSet(viewsets.ModelViewSet):
    queryset = Evidence.objects.all()
    serializer_class = EvidenceSerializer
    permission_classes = [permissions.IsAuthenticated]

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        if not serializer.is_valid():
            print(f"Evidence Serializer errors: {serializer.errors}")
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
        self.perform_create(serializer)
        headers = self.get_success_headers(serializer.data)
        return Response(serializer.data, status=status.HTTP_201_CREATED, headers=headers)

    def perform_create(self, serializer):
        evidence = serializer.save()
        
        # Log creation in custody chain
        ChainOfCustody.objects.create(
            evidence=evidence,
            action='CREATED',
            performed_by=self.request.user,
            notes="Initial registration."
        )

        # Trigger async blockchain anchoring (optional - non-blocking)
        try:
            anchor_evidence_task.delay(evidence.id)
        except Exception as e:
            print(f"Warning: Failed to queue blockchain anchoring task: {e}")
            # Continue anyway - blockchain anchoring can happen later

    def get_queryset(self):
        queryset = super().get_queryset()
        case_id = self.request.query_params.get('case', None)
        if case_id:
            queryset = queryset.filter(case_id=case_id)
        return queryset

    @action(detail=True, methods=['get'], url_path='download', permission_classes=[permissions.IsAuthenticated])
    def download(self, request, pk=None):
        """Securely serve the evidence file if the requester has access.

        Access is granted when the user is staff/superuser, uploader, case creator,
        assigned to the case, or has appropriate role (PROSECUTOR, INVESTIGATOR).
        """
        try:
            evidence = self.get_object()
        except Exception as e:
            logger.warning(f"Download attempt for non-existent evidence {pk} by user {request.user.id}")
            raise Http404("Evidence not found")

        user = request.user

        # Role-based and ownership access checks
        has_access = False
        access_reason = None

        # Admins always have access
        if getattr(user, 'is_staff', False) or getattr(user, 'is_superuser', False):
            has_access = True
            access_reason = "ADMIN_ACCESS"
        # User is the uploader
        elif evidence.uploaded_by and evidence.uploaded_by_id == user.id:
            has_access = True
            access_reason = "UPLOADER"
        # User created the case
        elif evidence.case and evidence.case.created_by and evidence.case.created_by_id == user.id:
            has_access = True
            access_reason = "CASE_CREATOR"
        # User is assigned to the case
        elif evidence.case and evidence.case.assigned_to.filter(id=user.id).exists():
            has_access = True
            access_reason = "CASE_ASSIGNED"
        # Role-based access: PROSECUTOR and INVESTIGATOR can access all evidence
        elif getattr(user, 'role', None) in ['PROSECUTOR', 'INVESTIGATOR']:
            has_access = True
            access_reason = f"ROLE_{user.role}"

        # Log the access attempt
        if has_access:
            logger.info(
                f"Evidence download: evidence_id={evidence.evidence_id}, "
                f"user={user.email}, role={getattr(user, 'role', 'N/A')}, "
                f"reason={access_reason}"
            )
        else:
            logger.warning(
                f"Unauthorized download attempt: evidence_id={evidence.evidence_id}, "
                f"user={user.email}, role={getattr(user, 'role', 'N/A')}"
            )
            return Response(
                {'detail': 'Permission denied to download this file.'},
                status=status.HTTP_403_FORBIDDEN
            )

        # Serve the file
        try:
            evidence.file.open('rb')
            response = FileResponse(evidence.file, as_attachment=True, filename=evidence.file_name)
            if evidence.file_type:
                response['Content-Type'] = evidence.file_type
            return response
        except Exception as e:
            logger.error(f"Error serving file for evidence {evidence.id}: {str(e)}")
            raise Http404("File not available")

class IntegrityVerificationView(viewsets.ViewSet):
    """
    Manual integrity verification endpoint.
    Recalculates hash and compares against storage and blockchain.
    """
    permission_classes = [permissions.IsAuthenticated]

    def create(self, request, pk=None):
        try:
            evidence = Evidence.objects.get(pk=pk)
            
            # Recalculate hash
            sha256_hash = hashlib.sha256()
            for chunk in evidence.file.chunks():
                sha256_hash.update(chunk)
            current_hash = sha256_hash.hexdigest()
            
            evidence.current_hash = current_hash
            is_valid = (current_hash == evidence.sha256_hash)
            
            # Check Blockchain
            blockchain = MockBlockchainService()
            bc_valid, bc_data = blockchain.verify_anchored_hash(evidence.evidence_id, current_hash)
            
            result_status = 'VERIFIED' if (is_valid and bc_valid) else 'TAMPERED'
            evidence.verification_status = result_status
            evidence.save()

            # Record verification
            record = VerificationRecord.objects.create(
                evidence=evidence,
                original_hash=evidence.sha256_hash,
                recalculated_hash=current_hash,
                result=result_status,
                verified_by=request.user
            )

            # Log to custody chain
            ChainOfCustody.objects.create(
                evidence=evidence,
                action='VERIFIED',
                performed_by=request.user,
                notes=f"Integrity check performed. Result: {result_status}"
            )

            return Response({
                'status': result_status,
                'current_hash': current_hash,
                'original_hash': evidence.sha256_hash,
                'blockchain_verified': bc_valid,
                'timestamp': record.verified_at
            })

        except Evidence.DoesNotExist:
            return Response({'error': 'Evidence not found'}, status=status.HTTP_404_NOT_FOUND)
