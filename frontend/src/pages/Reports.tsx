import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { 
  FileBox, 
  Download, 
  ShieldCheck, 
  Printer, 
  Search,
  CheckCircle2,
  FileText,
  AlertTriangle
} from 'lucide-react';

const Reports: React.FC = () => {
  const [evidence, setEvidence] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    setIsLoading(true);
    api.get('evidence/files/')
      .then(res => {
        const data = res.data.results || (Array.isArray(res.data) ? res.data : []);
        setEvidence(data);
        setIsLoading(false);
      })
      .catch(err => {
        console.error("Failed to load evidence for reporting", err);
        setEvidence([]);
        setIsLoading(false);
      });
  }, []);

  const handleDownload = (id: number, format: 'pdf' | 'csv') => {
    window.open(`${api.defaults.baseURL}reports/generate/${id}/${format}/`, '_blank');
  };

  const filteredEvidence = evidence.filter(item => 
    item.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
    item.evidence_id.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="max-w-7xl mx-auto px-4 space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div>
        <h2 className="text-3xl font-bold text-white tracking-tight">Forensic Reporting</h2>
        <p className="text-slate-400 mt-1">Generate court-ready integrity and chain-of-custody documentation.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="md:col-span-1 space-y-6">
          <div className="card space-y-4">
            <h4 className="text-xs font-bold uppercase tracking-widest text-primary-500">Global Search</h4>
            <div className="relative">
              <Search className="absolute left-3 top-2.5 text-slate-500" size={16} />
              <input 
                type="text" 
                placeholder="Evidence ID..." 
                className="input-field pl-9 text-sm"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </div>

          <div className="card space-y-4">
            <h4 className="text-xs font-bold uppercase tracking-widest text-primary-500">Quick Actions</h4>
            <div className="space-y-2">
              <button onClick={() => alert('Batch export pending configuration.')} className="w-full btn border border-slate-800 bg-slate-900/50 hover:bg-slate-800 flex items-center gap-3 text-sm px-3">
                <Printer size={16} /> Print Batch Reports
              </button>
              <button onClick={() => alert('Audit snapshot pending.')} className="w-full btn border border-slate-800 bg-slate-900/50 hover:bg-slate-800 flex items-center gap-3 text-sm px-3">
                <ShieldCheck size={16} /> Case Audit Summary
              </button>
            </div>
          </div>
        </div>

        <div className="md:col-span-3 space-y-6">
          <div className="card overflow-hidden p-0 border-slate-800">
            <div className="p-6 border-b border-slate-800 flex items-center justify-between bg-slate-900/40">
              <h3 className="text-lg font-semibold text-white flex items-center gap-2">
                <FileBox size={20} className="text-primary-500" /> Evidence Library
              </h3>
              <div className="text-xs text-slate-500">{filteredEvidence.length} items ready for reporting</div>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-950 text-slate-500 text-xs uppercase tracking-wider border-b border-slate-800">
                    <th className="px-6 py-4 font-semibold">Evidence Details</th>
                    <th className="px-6 py-4 font-semibold">Integrity Verified</th>
                    <th className="px-6 py-4 font-semibold text-right">Reports</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/50">
                  {filteredEvidence.map((item: any) => (
                    <tr key={item.id} className="hover:bg-slate-900/30 transition-colors group">
                      <td className="px-6 py-4">
                        <div className="text-sm font-medium text-slate-200">{item.title}</div>
                        <div className="text-[10px] font-mono text-slate-500 uppercase">{item.evidence_id}</div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2 text-xs">
                          {item.verification_status === 'VERIFIED' ? (
                            <CheckCircle2 size={14} className="text-green-500" />
                          ) : (
                            <AlertTriangle size={14} className="text-red-500" />
                          )}
                          <span className={item.verification_status === 'VERIFIED' ? 'text-green-400' : 'text-red-400'}>
                            {item.verification_status}
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex justify-end gap-2">
                          <button 
                            onClick={() => handleDownload(item.id, 'pdf')}
                            className="p-1.5 bg-slate-800 text-slate-400 hover:text-red-400 hover:bg-red-400/10 rounded transition-colors"
                            title="Download PDF"
                          >
                            <FileText size={16} />
                          </button>
                          <button 
                            onClick={() => handleDownload(item.id, 'csv')}
                            className="p-1.5 bg-slate-800 text-slate-400 hover:text-green-400 hover:bg-green-400/10 rounded transition-colors"
                            title="Download CSV"
                          >
                            <Download size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {filteredEvidence.length === 0 && !isLoading && (
                    <tr>
                      <td colSpan={3} className="px-6 py-12 text-center text-slate-500 italic">No evidence matching search criteria.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Reports;
