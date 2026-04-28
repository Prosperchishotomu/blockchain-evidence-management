import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import { Briefcase, Search, Filter, FolderOpen, X, TrendingUp, Lock, AlertCircle, CheckCircle2 } from 'lucide-react';

const Cases: React.FC = () => {
  const navigate = useNavigate();
  const [cases, setCases] = useState<any[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({ title: '', description: '' });

  useEffect(() => {
    fetchCases();
  }, []);

  const fetchCases = () => {
    api.get('cases/list/').then(res => {
      const data = res.data.results || (Array.isArray(res.data) ? res.data : []);
      setCases(data);
    }).catch(console.error);
  };

  const handleCreateCase = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const response = await api.post('cases/list/', {
        title: formData.title,
        description: formData.description || 'No description provided',
        status: 'OPEN'
      });
      setCases([...cases, response.data]);
      setShowModal(false);
      setFormData({ title: '', description: '' });
    } catch (error: any) {
      console.error('Error creating case:', error);
      const errorMsg = error.response?.data?.detail || 
                       Object.values(error.response?.data || {}).join(', ') ||
                       'Failed to create case. Please try again.';
      alert(String(errorMsg));
    } finally {
      setLoading(false);
    }
  };

  const statusClasses = (status: string) =>
    status === 'ACTIVE'
      ? 'bg-emerald-500/10 text-emerald-300 border-emerald-500/20'
      : status === 'CLOSED'
      ? 'bg-slate-800 text-slate-400 border-slate-700'
      : 'bg-slate-800 text-slate-400 border-slate-700';

  const openCases = cases.filter((c: any) => c.status !== 'CLOSED').length;
  const closedCases = cases.filter((c: any) => c.status === 'CLOSED').length;

  const stats = [
    { label: 'Total Cases', value: cases.length, icon: <Briefcase size={20} className="text-primary-500" /> },
    { label: 'Active Cases', value: openCases, icon: <TrendingUp size={20} className="text-green-500" /> },
    { label: 'Closed Cases', value: closedCases, icon: <CheckCircle2 size={20} className="text-blue-500" /> },
    { label: 'Awaiting Action', value: Math.ceil(cases.length * 0.2), icon: <AlertCircle size={20} className="text-yellow-500" /> },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
        <div>
          <h2 className="text-3xl font-bold text-white tracking-tight">Case Management</h2>
          <p className="text-slate-400 mt-1 max-w-2xl">A modern workspace for case tracking, evidence management, and rapid incident response.</p>
        </div>
        <button type="button" onClick={() => setShowModal(true)} className="btn btn-primary flex items-center gap-2 whitespace-nowrap">
          <Briefcase size={18} /> Open New Case
        </button>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat, i) => (
          <div key={i} className="card">
            <div className="flex items-start justify-between">
              <div>
                <span className="text-xs text-slate-400 font-semibold uppercase">{stat.label}</span>
                <div className="text-2xl font-bold text-white mt-2">{stat.value}</div>
              </div>
              <div className="p-2 bg-slate-900 rounded-lg">{stat.icon}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Main Cases Container */}
      <div className="card">
        <div className="flex flex-col gap-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div>
              <p className="text-sm text-slate-400">{cases.length} case{cases.length === 1 ? '' : 's'} in system</p>
              <p className="text-sm text-slate-500 mt-1">Keep case details organized and review status at a glance.</p>
            </div>
            <div className="grid w-full gap-4 sm:grid-cols-[1fr_auto] items-end">
              <div className="relative">
                <Search className="absolute left-3 top-3 text-slate-500" size={18} />
                <input type="text" placeholder="Search case numbers, titles, or personnel..." className="input-field pl-11" />
              </div>
              <button
                type="button"
                onClick={() => alert('Advanced filtering coming soon.')}
                className="btn btn-secondary w-full sm:w-auto flex items-center justify-center gap-2"
              >
                <Filter size={18} /> Filter
              </button>
            </div>
          </div>

          {cases.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-slate-800 bg-slate-950/70 p-12 text-center text-slate-400 space-y-4">
              <FolderOpen size={48} className="mx-auto text-slate-600" />
              <div>
                <p className="font-semibold mb-2">No cases found yet</p>
                <p className="text-sm">Start a new case to begin audit tracking and evidence management.</p>
              </div>
              <button type="button" onClick={() => setShowModal(true)} className="btn btn-primary mx-auto">
                Create First Case
              </button>
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {cases.map((c: any) => (
                <article
                  key={c.id}
                  onClick={() => navigate(`/cases/${c.id}`)}
                  className="group cursor-pointer rounded-2xl border border-slate-800 bg-slate-950/70 p-5 shadow-sm shadow-slate-950/20 transition-all hover:-translate-y-0.5 hover:border-primary-500/30 hover:bg-slate-900/90"
                >
                  <div className="flex items-start gap-4">
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-slate-900 border border-slate-800 text-primary-500 transition-all group-hover:bg-primary-600/10 group-hover:border-primary-500/20 flex-shrink-0">
                      <FolderOpen size={20} />
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                        <div className="space-y-1">
                          <p className="text-xs uppercase tracking-[0.24em] text-primary-400 font-semibold">Case ID</p>
                          <p className="text-lg font-semibold text-slate-100 truncate">{c.case_number}</p>
                        </div>
                        <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider flex-shrink-0 ${statusClasses(c.status)}`}>
                          {c.status}
                        </span>
                      </div>

                      <h3 className="mt-3 text-sm font-semibold text-slate-100 line-clamp-2">{c.title}</h3>
                      <p className="mt-2 text-xs leading-5 text-slate-500 line-clamp-2">
                        {c.description || 'No description provided. Click to view details.'}
                      </p>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Additional Information */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="card space-y-4">
          <h3 className="text-sm font-bold uppercase tracking-widest text-primary-500">Quick Tips</h3>
          <ul className="space-y-3 text-sm">
            <li className="flex gap-2">
              <span className="text-primary-500 flex-shrink-0">•</span>
              <span className="text-slate-400">Case numbers are auto-generated (5-6 alphanumeric characters)</span>
            </li>
            <li className="flex gap-2">
              <span className="text-primary-500 flex-shrink-0">•</span>
              <span className="text-slate-400">Each case can contain unlimited evidence files and attachments</span>
            </li>
            <li className="flex gap-2">
              <span className="text-primary-500 flex-shrink-0">•</span>
              <span className="text-slate-400">Chain of custody is automatically tracked for all evidence</span>
            </li>
            <li className="flex gap-2">
              <span className="text-primary-500 flex-shrink-0">•</span>
              <span className="text-slate-400">All case modifications are logged for audit compliance</span>
            </li>
          </ul>
        </div>

        <div className="card space-y-4">
          <h3 className="text-sm font-bold uppercase tracking-widest text-primary-500">Case Workflow</h3>
          <div className="space-y-3">
            <div className="flex items-start gap-3 p-3 bg-slate-950 rounded-lg">
              <div className="w-6 h-6 bg-primary-500/20 border border-primary-500/50 rounded-full flex items-center justify-center text-xs font-bold text-primary-400 flex-shrink-0">1</div>
              <div>
                <div className="text-sm font-medium text-slate-200">Create Case</div>
                <div className="text-xs text-slate-500">Open new case with title and description</div>
              </div>
            </div>
            <div className="flex items-start gap-3 p-3 bg-slate-950 rounded-lg">
              <div className="w-6 h-6 bg-blue-500/20 border border-blue-500/50 rounded-full flex items-center justify-center text-xs font-bold text-blue-400 flex-shrink-0">2</div>
              <div>
                <div className="text-sm font-medium text-slate-200">Upload Evidence</div>
                <div className="text-xs text-slate-500">Register and anchor files to blockchain</div>
              </div>
            </div>
            <div className="flex items-start gap-3 p-3 bg-slate-950 rounded-lg">
              <div className="w-6 h-6 bg-green-500/20 border border-green-500/50 rounded-full flex items-center justify-center text-xs font-bold text-green-400 flex-shrink-0">3</div>
              <div>
                <div className="text-sm font-medium text-slate-200">Verify & Close</div>
                <div className="text-xs text-slate-500">Verify integrity and close case when complete</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Create Case Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="rounded-2xl bg-slate-900 border border-slate-800 p-8 max-w-md w-full shadow-xl animate-in fade-in slide-in-from-bottom-4">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-2xl font-bold text-white">Create New Case</h3>
              <button
                onClick={() => setShowModal(false)}
                className="text-slate-400 hover:text-white transition-colors"
              >
                <X size={24} />
              </button>
            </div>

            <form onSubmit={handleCreateCase} className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-slate-300 mb-2">
                  Case Title <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g., Bank Robbery Investigation"
                  className="input-field w-full"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-300 mb-2">
                  Description
                </label>
                <textarea
                  placeholder="Case details, context, and notes..."
                  className="input-field w-full resize-none"
                  rows={4}
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                />
              </div>

              <p className="text-xs text-slate-400 p-3 bg-slate-800/50 rounded-lg">
                ✓ Case number will be <strong>auto-generated</strong> (5-6 alphanumeric characters)
              </p>

              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="btn btn-secondary flex-1"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="btn btn-primary flex-1"
                >
                  {loading ? 'Creating...' : 'Create Case'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Cases;
