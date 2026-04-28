import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import { FileText, Search, Filter, Layers, ShieldCheck, AlertTriangle, ArrowRight, FileCheck, BarChart3, TrendingUp } from 'lucide-react';

const EvidenceList: React.FC = () => {
  const navigate = useNavigate();
  const [evidence, setEvidence] = useState<any[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  useEffect(() => {
    api.get('evidence/files/').then(res => {
      const data = res.data.results || (Array.isArray(res.data) ? res.data : []);
      setEvidence(data);
    }).catch(console.error);
  }, []);

  const filteredEvidence = evidence.filter(item => {
    const matchesSearch = item.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
                         item.evidence_id.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || item.verification_status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const stats = [
    { label: 'Total Evidence', value: evidence.length, icon: <FileCheck size={20} className="text-primary-500" /> },
    { label: 'Verified', value: evidence.filter((e: any) => e.verification_status === 'VERIFIED').length, icon: <ShieldCheck size={20} className="text-green-500" /> },
    { label: 'Anchored', value: evidence.filter((e: any) => e.blockchain_status === 'ANCHORED').length, icon: <Layers size={20} className="text-purple-500" /> },
    { label: 'Pending', value: evidence.filter((e: any) => e.verification_status === 'PENDING').length, icon: <AlertTriangle size={20} className="text-yellow-500" /> },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
        <div>
          <h2 className="text-3xl font-bold text-white tracking-tight">Evidence Vault</h2>
          <p className="text-slate-400 mt-1">Full repository of cryptographically secured digital evidence.</p>
        </div>
        <button onClick={() => navigate('/upload')} className="btn btn-primary flex items-center gap-2">
          <FileCheck size={18} /> Register New Evidence
        </button>
      </div>

      {/* Stats */}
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

      {/* Search & Filter */}
      <div className="card space-y-6">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-2.5 text-slate-500" size={18} />
            <input 
              type="text" 
              placeholder="Search evidence ID, title, or hash..." 
              className="input-field pl-10"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <select 
            className="input-field border border-slate-700 bg-slate-800/50"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="all">All Status</option>
            <option value="VERIFIED">Verified</option>
            <option value="PENDING">Pending</option>
            <option value="TAMPERED">Tampered</option>
          </select>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-separate border-spacing-y-3">
            <thead>
              <tr className="text-slate-500 text-xs uppercase tracking-wider">
                <th className="px-4 py-2 font-semibold">Evidence Details</th>
                <th className="px-4 py-2 font-semibold">Integrity</th>
                <th className="px-4 py-2 font-semibold">Blockchain</th>
                <th className="px-4 py-2 font-semibold">Upload Date</th>
                <th className="px-4 py-2 font-semibold text-right">Action</th>
              </tr>
            </thead>
            <tbody>
              {filteredEvidence.map((item: any) => (
                <tr 
                  key={item.id} 
                  onClick={() => navigate(`/evidence/${item.id}`)}
                  className="bg-slate-900/40 hover:bg-slate-900/60 border border-slate-800 rounded-xl cursor-pointer transition-all group"
                >
                  <td className="px-4 py-4 rounded-l-xl border-y border-l border-slate-800 group-hover:border-primary-500/30">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-slate-800 rounded-lg group-hover:bg-primary-500/10 transition-colors">
                        <FileText size={20} className="text-slate-400 group-hover:text-primary-500" />
                      </div>
                      <div>
                        <div className="text-sm font-bold text-slate-200">{item.title}</div>
                        <div className="text-[10px] font-mono text-slate-500 uppercase">{item.evidence_id}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-4 border-y border-slate-800 group-hover:border-primary-500/30">
                    <span className={`px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider rounded-full border ${
                      item.verification_status === 'VERIFIED' ? 'bg-green-500/10 text-green-500 border-green-500/20' : 
                      item.verification_status === 'TAMPERED' ? 'bg-red-500/10 text-red-500 border-red-500/20' :
                      'bg-slate-800 text-slate-400 border-slate-700'
                    }`}>
                      {item.verification_status === 'VERIFIED' ? <ShieldCheck size={10} className="inline mr-1 mb-0.5" /> : null}
                      {item.verification_status === 'TAMPERED' ? <AlertTriangle size={10} className="inline mr-1 mb-0.5" /> : null}
                      {item.verification_status}
                    </span>
                  </td>
                  <td className="px-4 py-4 border-y border-slate-800 group-hover:border-primary-500/30">
                    <span className={`px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider rounded-full border ${
                      item.blockchain_status === 'ANCHORED' ? 'bg-purple-500/10 text-purple-500 border-purple-500/20' : 'bg-slate-500/10 text-slate-500 border-slate-500/20'
                    }`}>
                      <Layers size={10} className="inline mr-1 mb-0.5" />
                      {item.blockchain_status}
                    </span>
                  </td>
                  <td className="px-4 py-4 border-y border-slate-800 group-hover:border-primary-500/30">
                    <div className="text-xs text-slate-400">{new Date(item.uploaded_at).toLocaleDateString()}</div>
                    <div className="text-[10px] text-slate-600 font-mono">{new Date(item.uploaded_at).toLocaleTimeString()}</div>
                  </td>
                  <td className="px-4 py-4 rounded-r-xl border-y border-r border-slate-800 group-hover:border-primary-500/30 text-right">
                    <ArrowRight size={18} className="inline text-slate-600 group-hover:text-primary-500 transition-colors" />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {filteredEvidence.length === 0 && (
            <div className="py-20 text-center">
              <div className="w-16 h-16 bg-slate-900 rounded-full flex items-center justify-center mx-auto mb-4 border border-slate-800">
                <Search size={24} className="text-slate-600" />
              </div>
              <h3 className="text-lg font-medium text-slate-300">No evidence found</h3>
              <p className="text-slate-500 text-sm">Try adjusting your search or filters.</p>
            </div>
          )}
        </div>
      </div>

      {/* Additional Info Section */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="card space-y-4">
          <h3 className="text-sm font-bold uppercase tracking-widest text-primary-500">File Management</h3>
          <div className="space-y-2 text-sm">
            <div className="flex items-center justify-between p-2 bg-slate-950 rounded-lg">
              <span className="text-slate-400">Total Storage Used</span>
              <span className="text-slate-200 font-semibold">2.4 GB</span>
            </div>
            <div className="flex items-center justify-between p-2 bg-slate-950 rounded-lg">
              <span className="text-slate-400">Average File Size</span>
              <span className="text-slate-200 font-semibold">64 MB</span>
            </div>
            <div className="flex items-center justify-between p-2 bg-slate-950 rounded-lg">
              <span className="text-slate-400">Hash Computation Rate</span>
              <span className="text-green-400 font-semibold">99.99%</span>
            </div>
          </div>
        </div>

        <div className="card space-y-4">
          <h3 className="text-sm font-bold uppercase tracking-widest text-primary-500">Bulk Actions</h3>
          <div className="space-y-2">
            <button onClick={() => alert('Batch verification pending.')} className="w-full btn border border-slate-800 bg-slate-900/50 text-sm py-2 text-left px-3">
              Verify Selected Evidence
            </button>
            <button onClick={() => alert('Batch export pending.')} className="w-full btn border border-slate-800 bg-slate-900/50 text-sm py-2 text-left px-3">
              Export as PDF Report
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EvidenceList;
