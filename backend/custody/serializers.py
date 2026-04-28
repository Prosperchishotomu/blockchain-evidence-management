from rest_framework import serializers
from .models import ChainOfCustody
from users.serializers import UserSerializer

class ChainOfCustodySerializer(serializers.ModelSerializer):
    performed_by_detail = UserSerializer(source='performed_by', read_only=True)
    previous_custodian_detail = UserSerializer(source='previous_custodian', read_only=True)
    new_custodian_detail = UserSerializer(source='new_custodian', read_only=True)

    class Meta:
        model = ChainOfCustody
        fields = (
            'id', 'evidence', 'action', 'performed_by', 'performed_by_detail',
            'previous_custodian', 'previous_custodian_detail',
            'new_custodian', 'new_custodian_detail',
            'notes', 'timestamp', 'ip_address'
        )
        read_only_fields = ('performed_by', 'timestamp', 'ip_address')
