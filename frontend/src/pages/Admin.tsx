import React, { useState, useEffect } from 'react';
import { 
  Users, 
  Shield, 
  Server, 
  Settings, 
  Activity, 
  Database,
  Lock,
  UserPlus,
  Trash2,
  CheckCircle2,
  AlertCircle,
  TrendingUp,
  HardDrive,
  Clock,
  ChevronRight,
  Zap
} from 'lucide-react';
import api from '../services/api';

const Admin: React.FC = () => {
  const [users, setUsers] = useState<any[]>([]);
  const [metrics, setMetrics] = useState<any>({});
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');

  useEffect(() => {
    setIsLoading(true);
    Promise.all([
      api.get('users/'),
      api.get('reports/dashboard/')
    ])
    .then(([usersRes, metricsRes]) => {
      setUsers(usersRes.data.results || usersRes.data || []);
      setMetrics(metricsRes.data);
      setIsLoading(false);
    })
    .catch(err => {
      console.error("Failed to load admin data", err);
      setIsLoading(false);
    });
  }, []);

  const systemMetrics = [
    { label: 'Total Users', value: users.length || 0, icon: <Users size={24} className="text-blue-500" />, color: 'bg-blue-500/10 border-blue-500/20' },
    { label: 'Database Size', value: '2.4 GB', icon: <Database size={24} className="text-purple-500" />, color: 'bg-purple-500/10 border-purple-500/20' },
    { label: 'Node Status', value: '4/4 Healthy', icon: <Server size={24} className="text-green-500" />, color: 'bg-green-500/10 border-green-500/20' },
    { label: 'Active Sessions', value: '12', icon: <Activity size={24} className="text-cyan-500" />, color: 'bg-cyan-500/10 border-cyan-500/20' },
  ];

  const recentActivities = [
    { action: 'User Registration', user: 'Officer Martinez', time: '2 mins ago', status: 'success' },
    { action: 'Evidence Upload', user: 'Det. Jackson', time: '15 mins ago', status: 'success' },
    { action: 'Blockchain Anchor', user: 'System', time: '32 mins ago', status: 'success' },
    { action: 'Hash Verification', user: 'Det. Lee', time: '1 hour ago', status: 'success' },
    { action: 'Custody Transfer', user: 'Sgt. Williams', time: '2 hours ago', status: 'success' },
  ];

  const blockchainNodes = [
    { name: 'Node-01 (Primary)', status: 'online', uptime: '45 days', peers: 3, blocks: '1,245' },
    { name: 'Node-02 (Backup)', status: 'online', uptime: '45 days', peers: 3, blocks: '1,245' },
    { name: 'Node-03 (Archive)', status: 'online', uptime: '32 days', peers: 3, blocks: '1,245' },
    { name: 'Node-04 (Monitor)', status: 'online', uptime: '21 days', peers: 3, blocks: '1,245' },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      {/* Header */}
      <div>
        <h2 className="text-3xl font-bold text-white tracking-tight">System Administration</h2>
        <p className="text-slate-400 mt-1">Manage personnel, security policies, and blockchain infrastructure.</p>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {systemMetrics.map((metric, i) => (
          <div key={i} className={`card border ${metric.color}`}>
            <div className="flex items-start justify-between">
              <div>
                <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">{metric.label}</span>
                <div className="text-2xl font-bold text-white mt-2">{metric.value}</div>
              </div>
              <div className="p-2 bg-slate-900 rounded-lg">{metric.icon}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Tab Navigation */}
      <div className="flex gap-2 border-b border-slate-800">
        {[
          { id: 'overview', label: 'System Overview', icon: <Activity size={16} /> },
          { id: 'users', label: 'Personnel Management', icon: <Users size={16} /> },
          { id: 'blockchain', label: 'Blockchain Nodes', icon: <Server size={16} /> },
          { id: 'security', label: 'Security Policy', icon: <Shield size={16} /> },
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`px-4 py-3 font-medium text-sm flex items-center gap-2 border-b-2 transition-colors ${
              activeTab === tab.id
                ? 'text-primary-400 border-primary-500'
                : 'text-slate-500 border-transparent hover:text-slate-400'
            }`}
          >
            {tab.icon} {tab.label}
          </button>
        ))}
      </div>

      {/* Overview Tab */}
      {activeTab === 'overview' && (
        <div className="space-y-8">
          {/* System Health */}
          <div className="card space-y-6">
            <h3 className="text-lg font-semibold text-white flex items-center gap-2">
              <Zap size={20} className="text-primary-500" /> System Health
            </h3>
            <div className="space-y-4">
              <div>
                <div className="flex justify-between items-center mb-2">
                  <span className="text-sm text-slate-400">CPU Usage</span>
                  <span className="text-sm font-semibold text-slate-200">34%</span>
                </div>
                <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
                  <div className="h-full bg-green-500 w-1/3"></div>
                </div>
              </div>
              <div>
                <div className="flex justify-between items-center mb-2">
                  <span className="text-sm text-slate-400">Memory Usage</span>
                  <span className="text-sm font-semibold text-slate-200">56%</span>
                </div>
                <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
                  <div className="h-full bg-yellow-500 w-1/2"></div>
                </div>
              </div>
              <div>
                <div className="flex justify-between items-center mb-2">
                  <span className="text-sm text-slate-400">Disk Usage</span>
                  <span className="text-sm font-semibold text-slate-200">72%</span>
                </div>
                <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
                  <div className="h-full bg-yellow-500 w-3/4"></div>
                </div>
              </div>
            </div>
          </div>

          {/* Recent Activity Log */}
          <div className="card space-y-4">
            <h3 className="text-lg font-semibold text-white flex items-center gap-2">
              <Clock size={20} className="text-primary-500" /> Recent System Activity
            </h3>
            <div className="space-y-2">
              {recentActivities.map((activity, i) => (
                <div key={i} className="flex items-center justify-between p-3 hover:bg-slate-950 rounded-lg transition-colors">
                  <div className="flex items-center gap-3">
                    <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                    <div>
                      <div className="text-sm font-medium text-slate-200">{activity.action}</div>
                      <div className="text-xs text-slate-500">{activity.user}</div>
                    </div>
                  </div>
                  <div className="text-xs text-slate-600">{activity.time}</div>
                </div>
              ))}
            </div>
          </div>

          {/* System Status Alert */}
          <div className="p-6 border border-green-500/20 bg-green-500/5 rounded-2xl flex items-center gap-4">
            <div className="w-12 h-12 bg-green-500/20 rounded-full flex items-center justify-center border border-green-500/30">
              <CheckCircle2 className="text-green-500" size={24} />
            </div>
            <div className="flex-1">
              <h4 className="font-semibold text-green-400">All Systems Operational</h4>
              <p className="text-xs text-green-500/70 mt-1">All services operating nominally. Latest blockchain snapshot taken 4 mins ago. Database integrity: 100%.</p>
            </div>
            <span className="px-3 py-1.5 bg-green-500/20 text-green-500 border border-green-500/30 rounded-full text-xs font-bold uppercase">Online</span>
          </div>
        </div>
      )}

      {/* Users Tab */}
      {activeTab === 'users' && (
        <div className="card space-y-6">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold text-white flex items-center gap-2">
              <Users size={20} className="text-primary-500" /> Active Personnel
            </h3>
            <button className="btn btn-primary flex items-center gap-2 text-sm px-4 py-2">
              <UserPlus size={16} /> Add User
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-950 text-slate-500 text-xs uppercase tracking-wider border-b border-slate-800">
                  <th className="px-6 py-4 font-semibold">Name</th>
                  <th className="px-6 py-4 font-semibold">Email</th>
                  <th className="px-6 py-4 font-semibold">Role</th>
                  <th className="px-6 py-4 font-semibold">Status</th>
                  <th className="px-6 py-4 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {users.length > 0 ? (
                  users.slice(0, 10).map((user: any) => (
                    <tr key={user.id} className="hover:bg-slate-900/30 transition-colors">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 bg-slate-800 rounded-full flex items-center justify-center text-xs font-semibold text-slate-400">
                            {user.full_name?.charAt(0) || 'U'}
                          </div>
                          <span className="text-sm font-medium text-slate-200">{user.full_name || 'Unknown'}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-sm text-slate-400">{user.email}</td>
                      <td className="px-6 py-4">
                        <span className="px-2 py-1 bg-primary-500/10 text-primary-400 border border-primary-500/20 rounded-full text-xs font-medium">
                          {user.role || 'USER'}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`px-2 py-1 rounded-full text-xs font-medium border ${
                          user.is_active
                            ? 'bg-green-500/10 text-green-500 border-green-500/20'
                            : 'bg-red-500/10 text-red-500 border-red-500/20'
                        }`}>
                          {user.is_active ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <button className="p-1 hover:bg-slate-800 rounded transition-colors">
                          <Trash2 size={16} className="text-slate-500 hover:text-red-500" />
                        </button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={5} className="px-6 py-8 text-center text-slate-500">
                      No users found
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Blockchain Tab */}
      {activeTab === 'blockchain' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {blockchainNodes.map((node, i) => (
              <div key={i} className="card space-y-4">
                <div className="flex items-start justify-between">
                  <div>
                    <h4 className="font-semibold text-white">{node.name}</h4>
                    <div className="flex items-center gap-2 mt-1">
                      <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                      <span className="text-xs text-green-500 font-medium">Online</span>
                    </div>
                  </div>
                  <Server className="text-primary-500" size={20} />
                </div>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between text-slate-400">
                    <span>Uptime</span>
                    <span className="text-slate-200">{node.uptime}</span>
                  </div>
                  <div className="flex justify-between text-slate-400">
                    <span>Connected Peers</span>
                    <span className="text-slate-200">{node.peers}</span>
                  </div>
                  <div className="flex justify-between text-slate-400">
                    <span>Blocks Processed</span>
                    <span className="text-slate-200">{node.blocks}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Security Tab */}
      {activeTab === 'security' && (
        <div className="space-y-6">
          <div className="card space-y-6">
            <h3 className="text-lg font-semibold text-white flex items-center gap-2">
              <Lock size={20} className="text-primary-500" /> Security Configuration
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-3">
                <h4 className="text-sm font-semibold text-white border-b border-slate-800 pb-2">Hashing Algorithm</h4>
                <div className="space-y-2">
                  <div className="flex items-center justify-between p-2">
                    <span className="text-sm text-slate-400">Primary</span>
                    <span className="font-mono text-sm text-primary-400">SHA-256</span>
                  </div>
                  <div className="flex items-center justify-between p-2">
                    <span className="text-sm text-slate-400">Status</span>
                    <span className="px-2 py-1 bg-green-500/10 text-green-500 text-xs font-medium rounded">Enabled</span>
                  </div>
                </div>
              </div>

              <div className="space-y-3">
                <h4 className="text-sm font-semibold text-white border-b border-slate-800 pb-2">JWT Configuration</h4>
                <div className="space-y-2">
                  <div className="flex items-center justify-between p-2">
                    <span className="text-sm text-slate-400">Expiry</span>
                    <span className="font-mono text-sm text-primary-400">15 minutes</span>
                  </div>
                  <div className="flex items-center justify-between p-2">
                    <span className="text-sm text-slate-400">Rotation</span>
                    <span className="px-2 py-1 bg-blue-500/10 text-blue-500 text-xs font-medium rounded">Auto</span>
                  </div>
                </div>
              </div>

              <div className="space-y-3">
                <h4 className="text-sm font-semibold text-white border-b border-slate-800 pb-2">File Upload Limits</h4>
                <div className="space-y-2">
                  <div className="flex items-center justify-between p-2">
                    <span className="text-sm text-slate-400">Max Size</span>
                    <span className="font-mono text-sm text-primary-400">2 GB</span>
                  </div>
                  <div className="flex items-center justify-between p-2">
                    <span className="text-sm text-slate-400">Format Validation</span>
                    <span className="px-2 py-1 bg-green-500/10 text-green-500 text-xs font-medium rounded">Strict</span>
                  </div>
                </div>
              </div>

              <div className="space-y-3">
                <h4 className="text-sm font-semibold text-white border-b border-slate-800 pb-2">Audit Logging</h4>
                <div className="space-y-2">
                  <div className="flex items-center justify-between p-2">
                    <span className="text-sm text-slate-400">Level</span>
                    <span className="font-mono text-sm text-primary-400">Comprehensive</span>
                  </div>
                  <div className="flex items-center justify-between p-2">
                    <span className="text-sm text-slate-400">Retention</span>
                    <span className="px-2 py-1 bg-purple-500/10 text-purple-500 text-xs font-medium rounded">7 years</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="card space-y-4">
            <h3 className="text-lg font-semibold text-white">Security Alerts</h3>
            <div className="space-y-3">
              <div className="flex items-start gap-3 p-3 bg-green-500/5 border border-green-500/20 rounded-lg">
                <CheckCircle2 className="text-green-500 flex-shrink-0" size={18} />
                <div>
                  <div className="text-sm font-medium text-green-400">SSL Certificate Valid</div>
                  <div className="text-xs text-green-500/70">Expires in 342 days</div>
                </div>
              </div>
              <div className="flex items-start gap-3 p-3 bg-green-500/5 border border-green-500/20 rounded-lg">
                <CheckCircle2 className="text-green-500 flex-shrink-0" size={18} />
                <div>
                  <div className="text-sm font-medium text-green-400">Two-Factor Authentication</div>
                  <div className="text-xs text-green-500/70">Enforced for admin accounts</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Admin;
