from rest_framework import serializers
from .models import Evidence, VerificationRecord
from users.serializers import UserSerializer
import magic

class EvidenceSerializer(serializers.ModelSerializer):
    uploaded_by_detail = UserSerializer(source='uploaded_by', read_only=True)
    evidence_id = serializers.SerializerMethodField()
    
    class Meta:
        model = Evidence
        fields = (
            'id', 'evidence_id', 'case', 'title', 'description',
            'file', 'file_name', 'file_type', 'file_size',
            'sha256_hash', 'current_hash', 'verification_status',
            'blockchain_status', 'blockchain_tx_id',
            'uploaded_by', 'uploaded_by_detail', 'collected_at', 'device_source', 'uploaded_at'
        )
        read_only_fields = (
            'evidence_id', 'file_name', 'file_type', 'file_size', 'sha256_hash',
            'current_hash', 'verification_status', 'blockchain_status',
            'blockchain_tx_id', 'uploaded_by', 'uploaded_at'
        )

    def get_evidence_id(self, obj):
        return obj.evidence_id

    def validate(self, data):
        # Additional validation if needed
        return data

    def create(self, validated_data):
        # Auto-generate evidence_id
        validated_data['evidence_id'] = Evidence.generate_evidence_id()
        
        file_obj = validated_data['file']
        
        # Meta info extraction
        validated_data['file_name'] = file_obj.name
        validated_data['file_size'] = file_obj.size
        
        # Detect file type using magic
        mime = magic.Magic(mime=True)
        validated_data['file_type'] = mime.from_buffer(file_obj.read(1024))
        file_obj.seek(0) # Reset pointer
        
        # Compute SHA-256
        import hashlib
        sha256_hash = hashlib.sha256()
        for chunk in file_obj.chunks():
            sha256_hash.update(chunk)
        validated_data['sha256_hash'] = sha256_hash.hexdigest()
        
        validated_data['uploaded_by'] = self.context['request'].user
        
        return super().create(validated_data)

class VerificationRecordSerializer(serializers.ModelSerializer):
    verified_by_detail = UserSerializer(source='verified_by', read_only=True)

    class Meta:
        model = VerificationRecord
        fields = '__all__'
        read_only_fields = ('verified_by', 'verified_at')
