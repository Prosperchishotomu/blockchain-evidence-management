import os
import json
from django.test import TestCase
from django.conf import settings
from .services import MockBlockchainService

class BlockchainServiceTest(TestCase):
    def setUp(self):
        self.service = MockBlockchainService()
        # Ensure we are using a test ledger path if needed, but for now we test the logic
        self.ledger_path = self.service.LEDGER_FILE

    def test_genesis_block_creation(self):
        """Verify that the genesis block is created on initialization."""
        self.assertTrue(os.path.exists(self.ledger_path))
        with open(self.ledger_path, 'r') as f:
            ledger = json.load(f)
        self.assertEqual(ledger[0]['index'], 0)
        self.assertEqual(ledger[0]['previous_hash'], '0')

    def test_anchor_and_verify(self):
        """Verify that anchoring evidence and subsequently verifying it works correctly."""
        evidence_id = "TEST-EVID-001"
        evidence_hash = "f7c70c6757b42588e148cb797d08434057887d169ac46312520697951a941561"
        metadata = {"case": "CASE-001", "officer": "Miller"}
        
        receipt = self.service.anchor_evidence(evidence_id, evidence_hash, metadata)
        self.assertEqual(receipt['status'], 'SUCCESS')
        
        # Verify success
        verified, block = self.service.verify_anchored_hash(evidence_id, evidence_hash)
        self.assertTrue(verified)
        self.assertEqual(block['data']['evidence_id'], evidence_id)
        
        # Verify failure with wrong hash
        verified, block = self.service.verify_anchored_hash(evidence_id, "wrong-hash")
        self.assertFalse(verified)

    def tearDown(self):
        # Optional: cleanup test ledger if desired
        # if os.path.exists(self.ledger_path):
        #     os.remove(self.ledger_path)
        pass
