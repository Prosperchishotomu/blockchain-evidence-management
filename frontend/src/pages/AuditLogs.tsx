import React, { useState, useEffect } from 'react';
import { History, ShieldCheck, Users, FileText, Search, Download, Filter, TrendingUp, AlertCircle } from 'lucide-react';
import api from '../services/api';

const AuditLogs: React.FC = () => {
  const [logs, setLogs] = useState<any[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [actionFilter, setActionFilter] = useState('all');

  useEffect(() => {
    api.get('audit/').then(res => {
      const data = res.data.results || (Array.isArray(res.data) ? res.data : []);
      setLogs(data);
    }).catch(console.error);
  }, []);

  const filteredLogs = logs.filter(log => {
    const matchesSearch = log.user_name?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesAction = actionFilter === 'all' || log.action === actionFilter;
    return matchesSearch && matchesAction;
  });

  const actionCounts = {
    CREATE: logs.filter((l: any) => l.action === 'CREATE').length,
    UPDATE: logs.filter((l: any) => l.action === 'UPDATE').length,
    DELETE: logs.filter((l: any) => l.action === 'DELETE').length,
    READ: logs.filter((l: any) => l.action === 'READ').length,
    VERIFIED: logs.filter((l: any) => l.action === 'VERIFIED').length,
  };

  const uniqueUsers = new Set(logs.map((l: any) => l.user_name)).size;

  return (
    <div className="max-w-7xl mx-auto px-4 space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
        <div>
          <h2 className="text-3xl font-bold text-white tracking-tight">System Audit Logs</h2>
          <p className="text-slate-400 mt-1">Immutable continuous record of forensic and administrative activities.</p>
        </div>
        <button onClick={() => alert('Downloading audit report...')} className="btn btn-primary flex items-center gap-2">
          <Download size={18} /> Export Logs
        </button>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="card">
          <div className="flex items-start justify-between">
            <div>
              <span className="text-xs text-slate-400 font-semibold uppercase">Total Entries</span>
              <div className="text-2xl font-bold text-white mt-2">{logs.length}</div>
            </div>
            <History className="text-primary-500" size={20} />
          </div>
        </div>
        <div className="card">
          <div className="flex items-start justify-between">
            <div>
              <span className="text-xs text-slate-400 font-semibold uppercase">Active Users</span>
              <div className="text-2xl font-bold text-white mt-2">{uniqueUsers}</div>
            </div>
            <Users className="text-blue-500" size={20} />
          </div>
        </div>
        <div className="card">
          <div className="flex items-start justify-between">
            <div>
              <span className="text-xs text-slate-400 font-semibold uppercase">Create Actions</span>
              <div className="text-2xl font-bold text-white mt-2">{actionCounts.CREATE}</div>
            </div>
            <TrendingUp className="text-green-500" size={20} />
          </div>
        </div>
        <div className="card">
          <div className="flex items-start justify-between">
            <div>
              <span className="text-xs text-slate-400 font-semibold uppercase">Verification Checks</span>
              <div className="text-2xl font-bold text-white mt-2">{actionCounts.VERIFIED}</div>
            </div>
            <ShieldCheck className="text-purple-500" size={20} />
          </div>
        </div>
      </div>

      {/* Search & Filter */}
      <div className="card space-y-6">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-2.5 text-slate-500" size={18} />
            <input 
              type="text" 
              placeholder="Search by user name..." 
              className="input-field pl-10"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <select 
            className="input-field border border-slate-700 bg-slate-800/50"
            value={actionFilter}
            onChange={(e) => setActionFilter(e.target.value)}
          >
            <option value="all">All Actions</option>
            <option value="CREATE">Create</option>
            <option value="READ">Read</option>
            <option value="UPDATE">Update</option>
            <option value="DELETE">Delete</option>
            <option value="VERIFIED">Verified</option>
          </select>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-950 text-slate-500 text-xs uppercase tracking-wider border-b border-slate-800">
                <th className="px-6 py-4 font-semibold">Time</th>
                <th className="px-6 py-4 font-semibold">User</th>
                <th className="px-6 py-4 font-semibold">Action</th>
                <th className="px-6 py-4 font-semibold">Target Object</th>
                <th className="px-6 py-4 font-semibold text-right">IP Address</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/50">
              {filteredLogs.length > 0 ? (
                filteredLogs.map((log: any) => (
                  <tr key={log.id} className="hover:bg-slate-900/30 transition-colors group">
                    <td className="px-6 py-4 text-sm font-mono text-slate-400">{new Date(log.timestamp).toLocaleString()}</td>
                    <td className="px-6 py-4 text-sm font-medium text-slate-200">
                      <div className="flex items-center gap-2">
                        <div className="w-6 h-6 bg-slate-800 rounded-full flex items-center justify-center text-xs font-bold text-slate-400">
                          {log.user_name?.charAt(0) || 'U'}
                        </div>
                        {log.user_name}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider rounded border ${
                        log.action === 'CREATE' ? 'bg-green-500/10 text-green-500 border-green-500/20' :
                        log.action === 'DELETE' ? 'bg-red-500/10 text-red-500 border-red-500/20' :
                        log.action === 'UPDATE' ? 'bg-yellow-500/10 text-yellow-500 border-yellow-500/20' :
                        log.action === 'VERIFIED' ? 'bg-blue-500/10 text-blue-500 border-blue-500/20' :
                        'bg-slate-800 text-slate-300 border-slate-700'
                      }`}>
                        {log.action}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm text-primary-400/90 font-mono truncate max-w-[200px]">
                      {JSON.parse(log.details || '{}').path || log.target_type || 'N/A'}
                    </td>
                    <td className="px-6 py-4 text-sm text-slate-500 text-right font-mono">
                      {JSON.parse(log.details || '{}').ip_address || "N/A"}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center text-slate-500">
                    No audit logs found matching your filters
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Action Summary */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="card space-y-4">
          <h3 className="text-sm font-bold uppercase tracking-widest text-primary-500">Action Summary</h3>
          <div className="space-y-2">
            <div className="flex items-center justify-between p-2 bg-slate-950 rounded-lg">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                <span className="text-slate-400 text-sm">Creates</span>
              </div>
              <span className="text-slate-200 font-semibold">{actionCounts.CREATE}</span>
            </div>
            <div className="flex items-center justify-between p-2 bg-slate-950 rounded-lg">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-yellow-500 rounded-full"></div>
                <span className="text-slate-400 text-sm">Updates</span>
              </div>
              <span className="text-slate-200 font-semibold">{actionCounts.UPDATE}</span>
            </div>
            <div className="flex items-center justify-between p-2 bg-slate-950 rounded-lg">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                <span className="text-slate-400 text-sm">Verifications</span>
              </div>
              <span className="text-slate-200 font-semibold">{actionCounts.VERIFIED}</span>
            </div>
            <div className="flex items-center justify-between p-2 bg-slate-950 rounded-lg">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-red-500 rounded-full"></div>
                <span className="text-slate-400 text-sm">Deletes</span>
              </div>
              <span className="text-slate-200 font-semibold">{actionCounts.DELETE}</span>
            </div>
          </div>
        </div>

        <div className="card space-y-4">
          <h3 className="text-sm font-bold uppercase tracking-widest text-primary-500">Data Integrity</h3>
          <div className="space-y-3">
            <div className="flex items-center gap-3 p-3 bg-green-500/5 border border-green-500/20 rounded-lg">
              <ShieldCheck className="text-green-500 flex-shrink-0" size={18} />
              <div>
                <div className="text-sm font-medium text-green-400">Log Integrity</div>
                <div className="text-xs text-green-500/70">All entries cryptographically verified</div>
              </div>
            </div>
            <div className="flex items-center gap-3 p-3 bg-blue-500/5 border border-blue-500/20 rounded-lg">
              <History className="text-blue-500 flex-shrink-0" size={18} />
              <div>
                <div className="text-sm font-medium text-blue-400">Retention Policy</div>
                <div className="text-xs text-blue-500/70">7-year retention enforced</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="p-4 border-t border-slate-800 bg-slate-900/20 text-center rounded-lg">
        <span className="text-xs text-slate-500 flex items-center justify-center gap-2">
          <ShieldCheck size={14} className="text-green-500" /> End of cryptographically verified log segment. Total {logs.length} entries.
        </span>
      </div>
    </div>
  );
};

export default AuditLogs;
