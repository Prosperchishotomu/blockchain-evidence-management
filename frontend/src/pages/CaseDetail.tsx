import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../services/api';
import { 
  User, 
  Clock, 
  FileText, 
  Plus, 
  ArrowLeft,
  FileCheck,
  ChevronRight
} from 'lucide-react';

const CaseDetail: React.FC = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [caseData, setCaseData] = useState<any>(null);
  const [evidence, setEvidence] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    setIsLoading(true);
    
    // Fetch case details
    api.get(`cases/list/${id}/`)
      .then(res => {
        setCaseData(res.data);
        // Fetch evidence for this case
        return api.get(`evidence/files/?case=${id}`);
      })
      .then(res => {
        setEvidence(res.data.results || res.data);
        setIsLoading(false);
      })
      .catch(err => {
        console.error("Failed to load case data", err);
        setIsLoading(false);
      });
  }, [id]);

  if (isLoading) return <div className="p-8 text-slate-400">Loading forensic case files...</div>;
  if (!caseData) return <div className="p-8 text-red-500">Case not found. Please verify the case ID.</div>;

  return (
    <div className="max-w-7xl mx-auto px-4 space-y-8 animate-in fade-in slide-in-from-right-4 duration-700">
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
        <div className="space-y-2">
          <button 
            onClick={() => navigate('/cases')}
            className="flex items-center gap-2 text-slate-500 hover:text-primary-500 text-xs font-semibold uppercase tracking-widest transition-colors mb-2"
          >
            <ArrowLeft size={14} /> Back to Cases
          </button>
          <div className="flex items-center gap-3">
            <h2 className="text-3xl font-bold text-white tracking-tight">{caseData.case_number}</h2>
            <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
              caseData.status === 'ACTIVE' ? 'bg-green-500/10 text-green-500 border border-green-500/20' : 
              'bg-slate-800 text-slate-400 border border-slate-700'
            }`}>
              {caseData.status}
            </span>
          </div>
          <h3 className="text-xl font-semibold text-slate-300">{caseData.title}</h3>
        </div>
        <button 
          onClick={() => navigate('/upload', { state: { caseId: id } })}
          className="btn btn-primary flex items-center gap-2"
        >
          <Plus size={18} /> Add Evidence to Case
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Case Info Column */}
        <div className="space-y-6">
          <div className="card space-y-6">
            <h4 className="text-sm font-bold uppercase tracking-widest text-primary-500 border-b border-slate-800 pb-2">Investigative Context</h4>
            
            <div className="space-y-4">
              <div className="flex items-start gap-3">
                <Clock size={16} className="text-slate-500 mt-0.5" />
                <div>
                  <div className="text-[10px] uppercase text-slate-500 font-bold">Registration Date</div>
                  <div className="text-sm text-slate-200">{new Date(caseData.created_at).toLocaleString()}</div>
                </div>
              </div>
              
              <div className="flex items-start gap-3">
                <User size={16} className="text-slate-500 mt-0.5" />
                <div>
                  <div className="text-[10px] uppercase text-slate-500 font-bold">Assigned Investigator</div>
                  <div className="text-sm text-slate-200">{caseData.assigned_to || 'Officer Miller'}</div>
                </div>
              </div>

              <div className="space-y-2">
                <div className="text-[10px] uppercase text-slate-500 font-bold">Case Description</div>
                <p className="text-xs text-slate-400 leading-relaxed bg-slate-950 p-3 rounded-xl border border-slate-800">
                  {caseData.description || 'No additional notes provided for this case file.'}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Evidence List Column */}
        <div className="lg:col-span-2 space-y-6">
          <div className="flex items-center justify-between">
            <h4 className="text-lg font-bold text-white flex items-center gap-2">
              <FileCheck size={20} className="text-primary-500" /> Linked Evidence ({evidence.length})
            </h4>
          </div>

          <div className="space-y-3">
            {evidence.map((item: any) => (
              <div 
                key={item.id}
                onClick={() => navigate(`/evidence/${item.id}`)}
                className="card p-4 hover:border-primary-500/30 transition-all group cursor-pointer flex items-center justify-between"
              >
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 bg-slate-900 border border-slate-800 rounded-lg flex items-center justify-center group-hover:bg-primary-500/10 transition-colors">
                    <FileText size={20} className="text-slate-400 group-hover:text-primary-500" />
                  </div>
                  <div>
                    <div className="font-semibold text-slate-200 group-hover:text-white transition-colors">{item.title}</div>
                    <div className="text-[10px] text-slate-500 font-mono flex items-center gap-2">
                      {item.evidence_id} • 
                      <span className={item.verification_status === 'VERIFIED' ? 'text-green-500' : 'text-red-500'}>
                        {item.verification_status}
                      </span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <div className="hidden md:block text-right">
                    <div className="text-[10px] text-slate-600 font-mono">{new Date(item.uploaded_at).toLocaleDateString()}</div>
                  </div>
                  <ChevronRight size={18} className="text-slate-700 group-hover:text-primary-500 transition-colors" />
                </div>
              </div>
            ))}

            {evidence.length === 0 && (
              <div className="py-12 border border-dashed border-slate-800 rounded-2xl text-center">
                <p className="text-slate-500 text-sm">This case currently contains no anchored digital evidence.</p>
                <button 
                  onClick={() => navigate('/upload', { state: { caseId: id } })}
                  className="mt-4 text-xs font-bold text-primary-500 hover:text-primary-400 uppercase tracking-widest"
                >
                  Anchor First File
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default CaseDetail;
