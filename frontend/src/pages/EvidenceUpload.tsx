import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import { 
  Upload, 
  X, 
  CheckCircle2, 
  Loader2, 
  ShieldCheck,
  ChevronDown,
  File as FileIcon
} from 'lucide-react';

const EvidenceUpload: React.FC = () => {
  const navigate = useNavigate();
  const [isUploading, setIsUploading] = useState(false);
  const [uploadComplete, setUploadComplete] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [cases, setCases] = useState<any[]>([]);

  useEffect(() => {
    api.get('cases/list/').then(res => {
      const data = res.data.results || (Array.isArray(res.data) ? res.data : []);
      setCases(data);
    }).catch(console.error);
  }, []);

  const handleUpload = (e: any) => {
    e.preventDefault();
    if (!file) return;
    setIsUploading(true);
    
    const formData = new FormData();
    formData.append('file', file);
    formData.append('case', e.target.case.value);
    formData.append('title', e.target.title.value);
    formData.append('description', e.target.description.value);
    formData.append('collected_at', e.target.collected_at.value || new Date().toISOString());
    formData.append('device_source', e.target.device_source.value);

    api.post('evidence/files/', formData, { headers: { 'Content-Type': 'multipart/form-data' } })
      .then(() => {
        setIsUploading(false);
        setUploadComplete(true);
        setFile(null);
      })
      .catch(err => {
        console.error("Upload failed", err);
        setIsUploading(false);
      });
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-8 animate-in slide-in-from-bottom-4 duration-500">
      <div className="space-y-8">
        <div className="rounded-[2rem] border border-slate-800 bg-slate-950/95 p-8 shadow-[0_48px_100px_-55px_rgba(15,23,42,0.85)]">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="space-y-3">
              <p className="text-sm uppercase tracking-[0.28em] text-primary-400 font-semibold">Evidence Intake</p>
              <h2 className="text-4xl font-bold text-white tracking-tight">Register New Evidence</h2>
              <p className="max-w-2xl text-slate-400 leading-7">
                Attach case evidence with a strong cryptographic fingerprint and maintain a clean chain of custody for every investigation.
              </p>
            </div>
            <div className="rounded-3xl border border-slate-800 bg-slate-900/70 px-4 py-3 text-sm text-slate-300">
              <div className="font-semibold text-white">{cases.length} case{cases.length === 1 ? '' : 's'} available</div>
              <div className="mt-1 text-slate-500">Choose a case and upload securely.</div>
            </div>
          </div>

          <form onSubmit={handleUpload} className="mt-10 grid gap-8 lg:grid-cols-[1.2fr_0.9fr]">
            <div className="space-y-6">
              <div className="card space-y-6">
                <div className="space-y-2">
                  <h3 className="text-lg font-semibold text-white">Metadata Details</h3>
                  <p className="text-sm text-slate-400">Select the case and add context for the evidence item.</p>
                </div>

                <div className="space-y-5">
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-slate-400">Case Number</label>
                    <div className="relative">
                      <select
                        name="case"
                        defaultValue=""
                        className="input-field bg-slate-950 text-white pr-12"
                        required
                      >
                        <option value="" disabled>Select a case</option>
                        {cases.length === 0 ? (
                          <option value="" disabled>No cases available</option>
                        ) : (
                          cases.map(c => (
                            <option key={c.id} value={c.id} className="bg-slate-950 text-white">
                              {c.case_number} - {c.title}
                            </option>
                          ))
                        )}
                      </select>
                      <div className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-slate-500">
                        <ChevronDown size={18} />
                      </div>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-medium text-slate-400">Evidence Title</label>
                    <input name="title" type="text" className="input-field" placeholder="e.g. BodyCam Footage - 23:15" required />
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-medium text-slate-400">Description</label>
                    <textarea name="description" className="input-field min-h-[170px] resize-none" placeholder="Detail notes about collection..."></textarea>
                  </div>
                </div>
              </div>

              <div className="card space-y-6">
                <div className="space-y-2">
                  <h3 className="text-lg font-semibold text-white">Source Information</h3>
                  <p className="text-sm text-slate-400">Details about when and where evidence was collected.</p>
                </div>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-slate-400">Collection Date/Time</label>
                    <input 
                      name="collected_at"
                      type="datetime-local" 
                      className="input-field" 
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-slate-400">Source Device</label>
                    <input 
                      name="device_source"
                      type="text" 
                      className="input-field" 
                      placeholder="e.g., Axon Body 3, iPhone 14, Forensic Drive" 
                      required
                    />
                  </div>
                </div>
              </div>
            </div>

            <div className="space-y-6">
              <div 
                className={`card border-2 border-dashed transition-all cursor-pointer min-h-[420px] flex flex-col justify-between p-8 text-center ${
                  file ? 'border-primary-500/50 bg-primary-500/5' : 'border-slate-800 hover:border-slate-700'
                }`}
                onClick={() => document.getElementById('file-upload')?.click()}
              >
                <input 
                  type="file" 
                  id="file-upload" 
                  className="hidden" 
                  onChange={(e) => setFile(e.target.files?.[0] || null)}
                />

                <div className="space-y-6">
                  <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-3xl bg-slate-900 border border-slate-800 text-primary-500">
                    <FileIcon size={36} />
                  </div>

                  {file ? (
                    <div className="space-y-3">
                      <p className="text-lg font-semibold text-white truncate">{file.name}</p>
                      <p className="text-sm text-slate-400">{(file.size / 1024 / 1024).toFixed(2)} MB</p>
                      <button 
                        type="button"
                        onClick={(e) => { e.stopPropagation(); setFile(null); }}
                        className="text-sm font-semibold text-red-400 hover:text-red-300 transition-colors"
                      >
                        <X size={16} className="inline" /> Remove file
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      <p className="text-xl font-semibold text-white">Drop file here or click to select</p>
                      <p className="text-sm text-slate-400">Supported: Video, Audio, Image, Documents. Max 2GB.</p>
                    </div>
                  )}
                </div>

                <div className="mt-4 rounded-3xl bg-slate-900/70 border border-slate-800 px-4 py-3 text-left text-sm text-slate-400">
                  <p className="font-semibold text-slate-100">What happens next?</p>
                  <p className="mt-2 leading-6">
                    Once submitted, your file will be hashed and linked to the selected case. This creates a tamper-evident record for chain of custody review.
                  </p>
                </div>
              </div>

              <button 
                type="submit" 
                disabled={isUploading || !file}
                className="btn btn-primary w-full h-14 text-lg flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isUploading ? (
                  <>
                    <Loader2 size={24} className="animate-spin" />
                    Computing Cryptographic Hash...
                  </>
                ) : (
                  'Submit & Link to Blockchain'
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default EvidenceUpload;
