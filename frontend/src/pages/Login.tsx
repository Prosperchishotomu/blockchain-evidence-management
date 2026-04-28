import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate, Navigate } from 'react-router-dom';
import { ShieldCheck, Lock, Mail, Loader2, ArrowRight } from 'lucide-react';

const Login: React.FC = () => {
  const { login, user } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');
    try {
      await login(email, password);
      navigate('/');
    } catch (err: any) {
      setError('Invalid credentials or network error. Please try again.');
      setIsLoading(false);
    }
  };

  if (user) {
    return <Navigate to="/" />;
  }

  return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center p-6 bg-[radial-gradient(circle_at_top_right,_var(--tw-gradient-stops))] from-primary-900/20 via-slate-950 to-slate-950">
      <div className="w-full max-w-md space-y-8 animate-in fade-in duration-1000">
        <div className="text-center space-y-4">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-primary-600 rounded-3xl shadow-2xl shadow-primary-500/40 rotate-12 transition-transform hover:rotate-0 duration-500">
            <ShieldCheck className="text-white" size={40} />
          </div>
          <div>
            <h1 className="text-4xl font-bold text-white tracking-tight">V-CHAIN</h1>
            <p className="text-slate-400 mt-2 font-medium">Evidence Protection System</p>
          </div>
        </div>

        <div className="card border-slate-800 shadow-2xl space-y-6">
          <div className="space-y-2 text-center">
            <h2 className="text-xl font-semibold text-white">Authorized Access Only</h2>
            <p className="text-sm text-slate-500">Sign in to manage forensic integrity</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="p-3 bg-red-400/10 border border-red-500/20 rounded-lg text-red-400 text-xs font-medium">
                {error}
              </div>
            )}
            
            <div className="space-y-1.5">
              <label className="text-sm text-slate-400 font-medium ml-1">Work Email</label>
              <div className="relative group">
                <Mail className="absolute left-3 top-2.5 text-slate-500 group-focus-within:text-primary-500 transition-colors" size={18} />
                <input 
                  type="email" 
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="input-field pl-10" 
                  placeholder="name@agency.gov" 
                  required 
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-sm text-slate-400 font-medium ml-1">Password</label>
              <div className="relative group">
                <Lock className="absolute left-3 top-2.5 text-slate-500 group-focus-within:text-primary-500 transition-colors" size={18} />
                <input 
                  type="password" 
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="input-field pl-10" 
                  placeholder="••••••••" 
                  required 
                />
              </div>
            </div>

            <button 
              type="submit" 
              disabled={isLoading}
              className="btn btn-primary w-full h-12 flex items-center justify-center gap-2 mt-6"
            >
              {isLoading ? (
                <Loader2 size={20} className="animate-spin" />
              ) : (
                <>
                  Secure Login <ArrowRight size={18} />
                </>
              )}
            </button>
          </form>

          <div className="relative py-4">
            <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-slate-800"></div></div>
            <div className="relative flex justify-center text-xs uppercase"><span className="bg-slate-900 px-2 text-slate-500 font-bold tracking-widest">Legal Notice</span></div>
          </div>

          <p className="text-[10px] text-slate-600 text-center leading-relaxed">
            This is a restricted access forensic terminal. Unauthorized access, tampering, or dissemination of evidence data is punishable under federal law. All actions are audited on the immutable ledger.
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;
