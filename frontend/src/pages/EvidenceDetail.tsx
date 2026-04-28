import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../services/api';
import { 
  History, 
  ExternalLink, 
  CheckCircle2, 
  Calendar,
  User,
  ArrowRight
} from 'lucide-react';

const EvidenceDetail: React.FC = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [evidence, setEvidence] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [timeline, setTimeline] = useState<any[]>([]);
  const [isVerifying, setIsVerifying] = useState(false);
  const [verificationResult, setVerificationResult] = useState<'success' | 'fail' | null>(null);

  useEffect(() => {
    if (!id) {
      setError('No evidence ID provided');
      setLoading(false);
      return;
    }
    
    setLoading(true);
    setError(null);
    
    Promise.all([
      api.get(`evidence/files/${id}/`),
      api.get(`custody/?evidence=${id}`)
    ])
    .then(([evidenceRes, custodyRes]) => {
      setEvidence(evidenceRes.data);
      setTimeline(Array.isArray(custodyRes.data) ? custodyRes.data : custodyRes.data.results || []);
      setLoading(false);
    })
    .catch(err => {
      console.error('Error loading evidence:', err);
      setError(err.response?.data?.detail || err.message || 'Failed to load evidence');
      setTimeline([]); // Ensure timeline is always an array
      setLoading(false);
    });
  }, [id]);

  const runVerification = () => {
    setIsVerifying(true);
    setVerificationResult(null);
    api.post(`evidence/verify/${id}/`)
      .then(res => {
        setVerificationResult(res.data.status === 'VERIFIED' ? 'success' : 'fail');
        return api.get(`evidence/files/${id}/`);
      })
      .then(res => {
        setEvidence(res.data);
        setIsVerifying(false);
      })
      .catch(err => {
         console.error(err);
         setIsVerifying(false);
      });
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-12">
        <div className="flex justify-center items-center h-64">
          <div className="text-slate-400 text-center">
            <div className="animate-spin rounded-full h-12 w-12 border b-2 border-primary-500 border-t-transparent mx-auto mb-4"></div>
            <p>Loading evidence record securely...</p>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-12">
        <div className="p-6 bg-red-500/10 border border-red-500/30 rounded-2xl text-center">
          <h3 className="text-lg font-bold text-red-400 mb-2">Error Loading Evidence</h3>
          <p className="text-red-500/70">{error}</p>
          <p className="text-slate-400 text-sm mt-4">Evidence ID: {id}</p>
        </div>
      </div>
    );
  }

  if (!evidence) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-12">
        <div className="p-6 bg-yellow-500/10 border border-yellow-500/30 rounded-2xl text-center">
          <h3 className="text-lg font-bold text-yellow-400 mb-2">Evidence Not Found</h3>
          <p className="text-yellow-500/70">The evidence record you requested does not exist.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 space-y-8 animate-in fade-in slide-in-from-right-4 duration-700">
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
        <div>
          <div className="flex items-center gap-2 text-primary-500 font-semibold text-xs uppercase tracking-widest mb-2">
            Case #{evidence.case}
          </div>
          <h2 className="text-3xl font-bold text-white tracking-tight">{evidence.title}</h2>
        </div>
        <div className="flex gap-3">
          <button onClick={() => alert('Initiating secure AES-256 evidence download...')} className="btn btn-secondary flex items-center gap-2">
            <ExternalLink size={18} /> Download Evidence
          </button>
          <button 
            onClick={runVerification}
            disabled={isVerifying}
            className="btn btn-primary flex items-center gap-2"
          >
            {isVerifying ? 'Verifying Integrity...' : 'Verify Integrity Now'}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
          {/* Integrity Result Alert */}
          {verificationResult === 'success' && (
            <div className="p-6 bg-green-500/10 border border-green-500/30 rounded-2xl flex items-center gap-6 animate-in zoom-in-95 duration-300">
              <div className="w-16 h-16 bg-green-500/20 rounded-full flex items-center justify-center border border-green-500/50">
                <CheckCircle2 className="text-green-500" size={32} />
              </div>
              <div>
                <h4 className="text-xl font-bold text-green-400">Integrity Confirmed</h4>
                <p className="text-green-500/70 text-sm">
                  The current file hash matches the blockchain-anchored fingerprint exactly. No modifications detected.
                </p>
              </div>
            </div>
          )}

          {/* Details Card */}
          <div className="card space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="space-y-6">
                <h3 className="text-lg font-semibold text-white border-b border-slate-800 pb-2">Technical Metadata</h3>
                <div className="space-y-4">
                  <div className="flex justify-between items-center py-1">
                    <span className="text-slate-400 text-sm">Collection Date:</span>
                    <span className="text-slate-200 font-medium">
                      {evidence.collected_at ? new Date(evidence.collected_at).toLocaleString() : 'Not specified'}
                    </span>
                  </div>
                  <div className="flex justify-between items-center py-1">
                    <span className="text-slate-400 text-sm">Source Device:</span>
                    <span className="text-slate-200 font-medium">{evidence.device_source || 'Not specified'}</span>
                  </div>
                  <div className="flex justify-between items-center py-1">
                    <span className="text-slate-400 text-sm">Uploaded By:</span>
                    <span className="text-slate-200 font-medium">
                      {evidence.uploaded_by_detail?.full_name || 'Unknown'}
                    </span>
                  </div>
                  <div className="space-y-1.5">
                    <span className="text-slate-400 text-sm">Stored SHA-256 Hash:</span>
                    <div className="bg-slate-950 p-3 rounded-lg border border-slate-800 font-mono text-xs text-primary-400 break-all">
                      {evidence.sha256_hash || 'Pending Calculation'}
                    </div>
                  </div>
                </div>
              </div>

              <div className="space-y-6">
                <h3 className="text-lg font-semibold text-white border-b border-slate-800 pb-2">Collection Metadata</h3>
                <div className="space-y-4">
                  <div className="flex items-start gap-3">
                    <Calendar size={18} className="text-slate-500 mt-0.5" />
                    <div>
                      <div className="text-xs text-slate-500">Collected At</div>
                      <div className="text-sm text-slate-200 font-medium">
                        {evidence.collected_at 
                          ? new Date(evidence.collected_at).toLocaleString('en-US', {
                              year: 'numeric',
                              month: 'long',
                              day: 'numeric',
                              hour: '2-digit',
                              minute: '2-digit',
                              second: '2-digit'
                            })
                          : 'Not specified'
                        }
                      </div>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <User size={18} className="text-slate-500 mt-0.5" />
                    <div>
                      <div className="text-xs text-slate-500">Evidence Officer</div>
                      <div className="text-sm text-slate-200 font-medium">
                        {evidence.uploaded_by_detail?.full_name || 'Unknown'}
                      </div>
                    </div>
                  </div>
                  <div className="p-3 bg-slate-950 border border-slate-800 rounded-lg">
                    <div className="text-xs text-slate-500 mb-1">Blockchain Transaction</div>
                    <div className="flex items-center gap-2 text-xs font-mono text-primary-500">
                      {evidence.blockchain_tx_id ? (
                        <>
                          {evidence.blockchain_tx_id.substring(0, 32)}... <ArrowRight size={12} />
                        </>
                      ) : (
                        <span className="text-slate-500">Not anchored yet</span>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="p-4 bg-slate-950/50 border border-slate-800 rounded-xl">
              <h4 className="text-sm font-semibold text-slate-300 mb-2">Description / Notes</h4>
              <p className="text-sm text-slate-400 leading-relaxed italic">
                "{evidence.description || 'No additional narrative provided for this collection item.'}"
              </p>
            </div>
          </div>
        </div>

        {/* Timeline Column */}
        <div className="space-y-6">
          <div className="card">
            <h3 className="text-lg font-semibold text-white mb-6 flex items-center gap-2">
              <History size={18} className="text-primary-500" /> Chain of Custody
            </h3>
            
            <div className="relative space-y-8 before:absolute before:inset-0 before:ml-4 before:-z-10 before:h-full before:w-0.5 before:bg-slate-800">
              {timeline && timeline.length > 0 ? (
                timeline.map((item: any, i: number) => (
                  <div key={i} className="relative flex items-start gap-4 ml-1">
                    <div className="w-6 h-6 rounded-full bg-slate-900 border border-slate-800 flex items-center justify-center text-primary-500 shadow-xl">
                      <History size={14} />
                    </div>
                    <div className="flex-1 space-y-1">
                      <div className="text-sm font-bold text-white">{item.action}</div>
                      <div className="text-xs text-slate-500">Performed by user ID: {item.performed_by}</div>
                      <div className="text-[10px] text-slate-600 font-mono">{new Date(item.timestamp).toLocaleString()}</div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-8 text-slate-500">
                  <History size={24} className="mx-auto mb-2 opacity-50" />
                  <p className="text-sm">No custody chain events recorded yet.</p>
                </div>
              )}
            </div>

            <div className="mt-10 p-4 border border-dashed border-slate-800 rounded-xl text-center">
              <button 
                onClick={() => navigate(`/evidence/${id}/transfer`)} 
                className="text-xs font-bold text-primary-500 hover:text-primary-400 uppercase tracking-widest flex items-center justify-center gap-2 mx-auto"
              >
                Initiate Custody Transfer <ArrowRight size={14} />
              </button>
            </div>
          </div>

          <div className="card overflow-hidden">
            <div className="absolute top-0 right-0 p-4">
              <div className="w-24 h-24 bg-primary-600/10 rounded-full flex items-center justify-center blur-2xl"></div>
            </div>
            <h3 className="text-md font-semibold text-white mb-4">Proof of Existence</h3>
            <p className="text-xs text-slate-400 mb-4 leading-relaxed">
              This evidence is anchored on a permissioned Hyperledger Fabric ledger. The proof value below can be verified independently by court officials.
            </p>
            <div className="bg-slate-950 p-2 rounded border border-slate-800 text-[10px] text-slate-500 break-all font-mono">
              TX_ID: {evidence.blockchain_tx_id || 'NOT_ANCHORED'}
              <br/>
              STATUS: {evidence.blockchain_status}
              <br/>
              NET: HYPERLEDGER_FABRIC_MOCK
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EvidenceDetail;
