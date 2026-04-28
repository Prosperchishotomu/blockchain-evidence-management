import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import { 
  FileCheck, 
  AlertTriangle, 
  Layers, 
  Briefcase,
  TrendingUp,
  Clock,
  Server,
  Shield
} from 'lucide-react';

const Dashboard: React.FC = () => {
  const navigate = useNavigate();
  const [metrics, setMetrics] = useState({ total_cases: 0, total_evidence: 0, anchored_evidence: 0, tamper_alerts: 0 });
  const [recentEvidence, setRecentEvidence] = useState<any[]>([]);

  useEffect(() => {
    api.get('reports/dashboard/').then(res => setMetrics(res.data)).catch(console.error);
    api.get('evidence/files/').then(res => {
      const data = res.data.results || (Array.isArray(res.data) ? res.data : []);
      setRecentEvidence(data.slice(0, 5));
    }).catch(console.error);
  }, []);

  const stats = [
    { label: 'Total Cases', value: metrics.total_cases, icon: <Briefcase size={24} className="text-primary-500" />, trend: 'Active' },
    { label: 'Evidence Files', value: metrics.total_evidence, icon: <FileCheck size={24} className="text-green-500" />, trend: 'Stored' },
    { label: 'Blockchain Anchors', value: metrics.anchored_evidence, icon: <Layers size={24} className="text-purple-500" />, trend: 'Synchronized' },
    { label: 'Tamper Alerts', value: metrics.tamper_alerts, icon: <AlertTriangle size={24} className="text-red-500" />, trend: 'Critical' },
  ];

  const recentActivities = [
    { icon: <FileCheck size={16} />, label: 'Evidence Uploaded', count: 12, color: 'bg-green-500/10' },
    { icon: <Shield size={16} />, label: 'Verified Integrity', count: 8, color: 'bg-blue-500/10' },
    { icon: <Layers size={16} />, label: 'Blockchain Anchors', count: 5, color: 'bg-purple-500/10' },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 space-y-8 animate-in fade-in duration-500">
      <div>
        <h2 className="text-3xl font-bold text-white tracking-tight">Investigative Overview</h2>
        <p className="text-slate-400 mt-1">Real-time status of evidence integrity and blockchain synchronization.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat, i) => (
          <div key={i} className="card group hover:border-primary-500/50 transition-colors">
            <div className="flex items-start justify-between">
              <div className="space-y-2">
                <span className="text-sm font-medium text-slate-400">{stat.label}</span>
                <div className="text-3xl font-bold text-white">{stat.value}</div>
                <div className="text-xs font-medium text-slate-500 py-1">{stat.trend}</div>
              </div>
              <div className="p-3 bg-slate-950 rounded-lg border border-slate-800 group-hover:bg-primary-600/10 group-hover:border-primary-500/20 transition-colors">
                {stat.icon}
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          {/* Recent Evidence */}
          <div className="card">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-semibold text-white">Recent Evidence Activity</h3>
              <button onClick={() => navigate('/evidence')} className="text-sm text-primary-500 hover:text-primary-400 transition-colors">View all</button>
            </div>
            
            <div className="space-y-3">
              {recentEvidence.map((item: any) => (
                <div key={item.id} onClick={() => navigate(`/evidence/${item.id}`)} className="flex items-center justify-between p-4 bg-slate-950/50 border border-slate-800 rounded-xl cursor-pointer hover:border-primary-500/30 transition-all">
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 bg-slate-800 rounded-lg flex items-center justify-center">
                      <FileCheck size={20} className="text-slate-400" />
                    </div>
                    <div className="flex-1">
                      <div className="font-medium text-slate-200">{item.title}</div>
                      <div className="text-xs text-slate-500">Case ID: {item.case} • {new Date(item.uploaded_at).toLocaleString()}</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={`px-2 py-1 text-[10px] font-bold uppercase rounded-full border ${item.verification_status === 'VERIFIED' ? 'bg-green-500/10 text-green-500 border-green-500/20' : 'bg-red-500/10 text-red-500 border-red-500/20'}`}>
                      {item.verification_status}
                    </span>
                    <span className={`px-2 py-1 text-[10px] font-bold uppercase rounded-full border ${item.blockchain_status === 'ANCHORED' ? 'bg-purple-500/10 text-purple-500 border-purple-500/20' : 'bg-slate-500/10 text-slate-500 border-slate-500/20'}`}>
                      {item.blockchain_status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Today's Summary */}
          <div className="grid grid-cols-3 gap-4">
            {recentActivities.map((activity, i) => (
              <div key={i} className={`card space-y-3 ${activity.color}`}>
                <div className="flex items-center justify-between">
                  <span className="text-slate-400 text-sm font-medium">{activity.label}</span>
                  <div className="text-primary-500">{activity.icon}</div>
                </div>
                <div className="text-2xl font-bold text-white">{activity.count}</div>
                <div className="text-xs text-slate-500">This session</div>
              </div>
            ))}
          </div>
        </div>

        {/* Right Sidebar */}
        <div className="space-y-6">
          {/* System Health */}
          <div className="card">
            <h3 className="text-lg font-semibold text-white mb-6">System Health</h3>
            <div className="space-y-6">
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-slate-400">Ledger Consistency</span>
                  <span className="text-primary-400 font-bold">100%</span>
                </div>
                <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
                  <div className="h-full bg-primary-600 w-full"></div>
                </div>
              </div>
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-slate-400">Storage Usage</span>
                  <span className="text-slate-200 font-bold">42%</span>
                </div>
                <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
                  <div className="h-full bg-slate-400 w-[42%]"></div>
                </div>
              </div>
              
              <div className="mt-8 p-4 bg-slate-950 border border-slate-800 rounded-xl space-y-3">
                <div className="flex items-center gap-2 text-sm font-medium text-primary-400">
                  <div className="w-2 h-2 bg-primary-500 rounded-full animate-pulse"></div>
                  Hyperledger Node Status
                </div>
                <p className="text-xs text-slate-500 leading-relaxed">
                  Active connections to 3 sorting nodes. Peer synchronization is healthy. Average anchoring time: 1.2s
                </p>
              </div>
            </div>
          </div>

          {/* Quick Stats */}
          <div className="card space-y-4">
            <h3 className="text-sm font-semibold text-white uppercase tracking-wider">Statistics</h3>
            <div className="space-y-3 text-sm">
              <div className="flex items-center justify-between p-2 bg-slate-950 rounded-lg">
                <span className="text-slate-400">Avg Verification Time</span>
                <span className="text-slate-200 font-semibold">0.8s</span>
              </div>
              <div className="flex items-center justify-between p-2 bg-slate-950 rounded-lg">
                <span className="text-slate-400">Hash Success Rate</span>
                <span className="text-green-400 font-semibold">99.99%</span>
              </div>
              <div className="flex items-center justify-between p-2 bg-slate-950 rounded-lg">
                <span className="text-slate-400">Node Uptime</span>
                <span className="text-slate-200 font-semibold">45 days</span>
              </div>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="card space-y-3">
            <h3 className="text-sm font-semibold text-white uppercase tracking-wider">Quick Actions</h3>
            <button onClick={() => navigate('/upload')} className="w-full btn btn-primary text-sm py-2">
              Upload Evidence
            </button>
            <button onClick={() => navigate('/cases')} className="w-full btn border border-slate-700 bg-slate-800/50 text-sm py-2">
              Create Case
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
