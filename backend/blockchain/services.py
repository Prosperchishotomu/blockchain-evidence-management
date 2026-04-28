import hashlib
import json
import os
import time
from django.conf import settings

class MockBlockchainService:
    """
    A persistent mock blockchain service that simulates a distributed ledger.
    It writes 'blocks' to a local JSON file to ensure persistence across restarts.
    """
    
    LEDGER_FILE = os.path.join(settings.BASE_DIR, 'blockchain_ledger.json')

    def __init__(self):
        if not os.path.exists(self.LEDGER_FILE):
            self._initialize_genesis_block()

    def _initialize_genesis_block(self):
        genesis_block = {
            'index': 0,
            'timestamp': time.time(),
            'data': 'Genesis Block - Evidence Protection System',
            'previous_hash': '0',
            'hash': self._calculate_hash(0, time.time(), 'Genesis Block', '0')
        }
        self._save_ledger([genesis_block])

    def _calculate_hash(self, index, timestamp, data, previous_hash):
        value = f"{index}{timestamp}{data}{previous_hash}".encode()
        return hashlib.sha256(value).hexdigest()

    def _read_ledger(self):
        with open(self.LEDGER_FILE, 'r') as f:
            return json.load(f)

    def _save_ledger(self, ledger):
        with open(self.LEDGER_FILE, 'w') as f:
            json.dump(ledger, f, indent=4)

    def anchor_evidence(self, evidence_id, evidence_hash, metadata):
        """
        Simulates anchoring an evidence hash to the blockchain.
        Returns a transaction receipt.
        """
        ledger = self._read_ledger()
        last_block = ledger[-1]
        
        new_index = last_block['index'] + 1
        new_timestamp = time.time()
        new_data = {
            'evidence_id': evidence_id,
            'evidence_hash': evidence_hash,
            'metadata': metadata
        }
        
        new_hash = self._calculate_hash(
            new_index, 
            new_timestamp, 
            json.dumps(new_data, sort_keys=True), 
            last_block['hash']
        )
        
        new_block = {
            'index': new_index,
            'timestamp': new_timestamp,
            'data': new_data,
            'previous_hash': last_block['hash'],
            'hash': new_hash
        }
        
        ledger.append(new_block)
        self._save_ledger(ledger)
        
        return {
            'tx_id': f"0x{new_hash[:32]}",
            'block_number': new_index,
            'status': 'SUCCESS',
            'payload': new_block
        }

    def verify_anchored_hash(self, evidence_id, evidence_hash):
        """
        Verifies if an evidence hash exists and is valid on the blockchain.
        """
        ledger = self._read_ledger()
        for block in ledger:
            if block['index'] == 0: continue
            
            data = block['data']
            if data['evidence_id'] == evidence_id and data['evidence_hash'] == evidence_hash:
                return True, block
        return False, None
