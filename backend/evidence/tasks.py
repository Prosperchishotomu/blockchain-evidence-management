from celery import shared_task
from evidence.models import Evidence
from blockchain.models import BlockchainAnchor
from blockchain.services import MockBlockchainService
from custody.models import ChainOfCustody
import logging

logger = logging.getLogger(__name__)

@shared_task
def anchor_evidence_task(evidence_id):
    """
    Task to anchor an evidence hash to the blockchain.
    """
    try:
        evidence = Evidence.objects.get(id=evidence_id)
        evidence.blockchain_status = 'PENDING'
        evidence.save()

        # Call the blockchain service
        blockchain = MockBlockchainService()
        metadata = {
            'case_number': evidence.case.case_number,
            'officer': evidence.uploaded_by.full_name if evidence.uploaded_by else "System",
            'timestamp': str(evidence.uploaded_at)
        }
        
        receipt = blockchain.anchor_evidence(
            evidence.evidence_id,
            evidence.sha256_hash,
            metadata
        )

        if receipt['status'] == 'SUCCESS':
            # Create Anchor record
            BlockchainAnchor.objects.create(
                evidence=evidence,
                hash_value=evidence.sha256_hash,
                tx_id=receipt['tx_id'],
                block_number=receipt['block_number'],
                status='SUCCESS',
                response_payload=str(receipt['payload'])
            )

            # Update Evidence
            evidence.blockchain_status = 'ANCHORED'
            evidence.blockchain_tx_id = receipt['tx_id']
            evidence.save()

            # Log to custody chain
            ChainOfCustody.objects.create(
                evidence=evidence,
                action='APPROVED',  # or a custom 'ANCHORED' action if added to choices
                notes=f"Successfully anchored to blockchain. TxID: {receipt['tx_id']}"
            )
            
            return f"Evidence {evidence.evidence_id} successfully anchored."
        else:
            evidence.blockchain_status = 'FAILED'
            evidence.save()
            return f"Anchoring failed for {evidence.evidence_id}"

    except Evidence.DoesNotExist:
        logger.error(f"Evidence with ID {evidence_id} not found.")
        return "Evidence not found."
    except Exception as e:
        logger.error(f"Error anchoring evidence: {str(e)}")
        return f"Error: {str(e)}"
