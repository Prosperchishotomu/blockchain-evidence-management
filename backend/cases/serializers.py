from rest_framework import serializers
from .models import Case
from users.serializers import UserSerializer

class CaseSerializer(serializers.ModelSerializer):
    created_by_detail = UserSerializer(source='created_by', read_only=True)
    assigned_to_detail = UserSerializer(source='assigned_to', many=True, read_only=True)
    evidence_count = serializers.IntegerField(source='evidence_items.count', read_only=True)
    case_number = serializers.SerializerMethodField()

    class Meta:
        model = Case
        fields = (
            'id', 'case_number', 'title', 'description', 'status', 
            'created_by', 'created_by_detail', 'assigned_to', 'assigned_to_detail',
            'evidence_count', 'created_at', 'updated_at'
        )
        read_only_fields = ('id', 'created_by', 'created_by_detail', 'assigned_to_detail', 'evidence_count', 'created_at', 'updated_at')

    def get_case_number(self, obj):
        return obj.case_number

    def create(self, validated_data):
        validated_data['case_number'] = Case.generate_case_number()
        validated_data['created_by'] = self.context['request'].user
        return super().create(validated_data)
