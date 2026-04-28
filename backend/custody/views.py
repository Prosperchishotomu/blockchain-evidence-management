from rest_framework import viewsets, permissions, status
from rest_framework.response import Response
from .models import ChainOfCustody
from .serializers import ChainOfCustodySerializer

class ChainOfCustodyViewSet(viewsets.ModelViewSet):
    """
    Append-only log viewset. Allows reads and new entries only.
    Updates and deletes are disabled for immutability.
    """
    queryset = ChainOfCustody.objects.all()
    serializer_class = ChainOfCustodySerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        evidence_id = self.request.query_params.get('evidence', None)
        if evidence_id:
            return ChainOfCustody.objects.filter(evidence_id=evidence_id)
        return super().get_queryset()

    def update(self, request, *args, **kwargs):
        """Disable updates - chain of custody is immutable"""
        return Response(
            {'detail': 'Cannot modify chain of custody records - they are immutable'},
            status=status.HTTP_403_FORBIDDEN
        )

    def destroy(self, request, *args, **kwargs):
        """Disable deletes - chain of custody is immutable"""
        return Response(
            {'detail': 'Cannot delete chain of custody records - they are immutable'},
            status=status.HTTP_403_FORBIDDEN
        )

    def perform_create(self, serializer):
        """Auto-set performed_by to current user"""
        serializer.save(performed_by=self.request.user)
