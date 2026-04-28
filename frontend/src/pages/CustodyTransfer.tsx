import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../services/api';
import { ArrowRight, Users, FileCheck, AlertCircle } from 'lucide-react';

const CustodyTransfer: React.FC = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [evidence, setEvidence] = useState<any>(null);
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [transferring, setTransferring] = useState(false);
  const [formData, setFormData] = useState({ new_custodian: '', notes: '' });
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;
    
    Promise.all([
      api.get(`evidence/files/${id}/`),
      api.get('users/list/')
    ])
    .then(([evidenceRes, usersRes]) => {
      setEvidence(evidenceRes.data);
      setUsers(Array.isArray(usersRes.data) ? usersRes.data : usersRes.data.results || []);
      setLoading(false);
    })
    .catch(err => {
      console.error('Error loading data:', err);
      setError(err.response?.data?.detail || 'Failed to load evidence or users');
      setLoading(false);
    });
  }, [id]);

  const handleTransfer = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.new_custodian) {
      setError('Please select a new custodian');
      return;
    }

    setTransferring(true);
    setError(null);

    try {
      // Create custody transfer record
      await api.post('custody/logs/', {
        evidence: id,
        action: 'TRANSFERRED',
        new_custodian: formData.new_custodian,
        notes: formData.notes || 'Custody transferred',
      });

      // Show success
      alert('✓ Custody transfer recorded and logged to immutable chain');
      navigate(`/evidence/${id}`);
    } catch (err: any) {
      console.error('Transfer failed:', err);
      setError(err.response?.data?.detail || 'Failed to transfer custody');
    } finally {
      setTransferring(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-12">
        <div className="flex justify-center items-center h-64">
          <div className="text-slate-400 text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-4 border-primary-500 border-t-transparent mx-auto mb-4"></div>
            <p>Loading custody transfer form...</p>
          </div>
        </div>
      </div>
    );
  }

  if (!evidence) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-12">
        <div className="p-6 bg-red-500/10 border border-red-500/30 rounded-2xl text-center">
          <h3 className="text-lg font-bold text-red-400 mb-2">Error Loading Evidence</h3>
          <p className="text-red-500/70">{error || 'Evidence not found'}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div>
        <h2 className="text-3xl font-bold text-white tracking-tight mb-2">Custody Transfer</h2>
        <p className="text-slate-400">Record a transfer of custody for evidence with immutable logging</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          {/* Current Evidence */}
          <div className="card">
            <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
              <FileCheck size={20} className="text-primary-500" />
              Evidence Details
            </h3>
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-xs text-slate-500 uppercase tracking-widest">Evidence ID</p>
                  <p className="text-lg font-mono text-primary-400 mt-1">{evidence.evidence_id}</p>
                </div>
                <div>
                  <p className="text-xs text-slate-500 uppercase tracking-widest">Case #</p>
                  <p className="text-lg font-semibold text-white mt-1">{evidence.case}</p>
                </div>
              </div>
              <div>
                <p className="text-xs text-slate-500 uppercase tracking-widest mb-2">Title</p>
                <p className="text-white">{evidence.title}</p>
              </div>
              <div>
                <p className="text-xs text-slate-500 uppercase tracking-widest mb-2">SHA-256 Hash</p>
                <p className="bg-slate-950 p-3 rounded-lg border border-slate-800 font-mono text-xs text-primary-400 break-all">
                  {evidence.sha256_hash}
                </p>
              </div>
            </div>
          </div>

          {/* Transfer Form */}
          <div className="card">
            <h3 className="text-lg font-semibold text-white mb-6 flex items-center gap-2">
              <Users size={20} className="text-primary-500" />
              Transfer Details
            </h3>

            <form onSubmit={handleTransfer} className="space-y-6">
              <div>
                <label className="block text-sm font-semibold text-slate-300 mb-3">
                  Transfer To <span className="text-red-500">*</span>
                </label>
                <select
                  value={formData.new_custodian}
                  onChange={(e) => setFormData({ ...formData, new_custodian: e.target.value })}
                  className="input-field w-full"
                  required
                >
                  <option value="">Select new custodian...</option>
                  {users.map((user) => (
                    <option key={user.id} value={user.id}>
                      {user.full_name} ({user.role})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-300 mb-3">
                  Transfer Reason / Notes
                </label>
                <textarea
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  placeholder="e.g., Transfer to prosecutor for court presentation"
                  className="input-field w-full resize-none"
                  rows={4}
                />
              </div>

              {error && (
                <div className="p-3 bg-red-500/10 border border-red-500/30 rounded-lg flex gap-3">
                  <AlertCircle size={18} className="text-red-500 flex-shrink-0 mt-0.5" />
                  <p className="text-red-500/70 text-sm">{error}</p>
                </div>
              )}

              <div className="p-4 bg-slate-950/50 border border-slate-800 rounded-lg text-sm text-slate-400">
                <p className="font-semibold text-slate-300 mb-2">⚠️ Important:</p>
                <ul className="space-y-1 text-xs">
                  <li>✓ This transfer will be logged to the immutable chain of custody</li>
                  <li>✓ All transfers are timestamped and attributed to you</li>
                  <li>✓ The evidence hash remains unchanged and verifiable</li>
                </ul>
              </div>

              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => navigate(`/evidence/${id}`)}
                  className="btn btn-secondary flex-1"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={transferring}
                  className="btn btn-primary flex-1 flex items-center justify-center gap-2"
                >
                  {transferring ? 'Recording Transfer...' : (
                    <>
                      <ArrowRight size={18} />
                      Complete Transfer
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>

        {/* Info Panel */}
        <div className="space-y-4">
          <div className="card">
            <h4 className="text-sm font-semibold text-white mb-4">What Happens?</h4>
            <ul className="space-y-3 text-sm text-slate-400">
              <li className="flex gap-2">
                <span className="text-primary-500 font-bold">1.</span>
                <span>Transfer recorded to custody chain</span>
              </li>
              <li className="flex gap-2">
                <span className="text-primary-500 font-bold">2.</span>
                <span>Timestamp and user logged automatically</span>
              </li>
              <li className="flex gap-2">
                <span className="text-primary-500 font-bold">3.</span>
                <span>Evidence hash remains verified</span>
              </li>
              <li className="flex gap-2">
                <span className="text-primary-500 font-bold">4.</span>
                <span>New custodian notified</span>
              </li>
            </ul>
          </div>

          <div className="card bg-blue-500/5 border border-blue-500/20">
            <p className="text-xs text-blue-400 font-semibold uppercase tracking-widest mb-2">Chain of Custody</p>
            <p className="text-sm text-blue-300/70">
              Each transfer is immutably recorded with timestamp, user, and reason for audit compliance.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CustodyTransfer;
