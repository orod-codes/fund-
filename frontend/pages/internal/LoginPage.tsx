
import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { ShieldCheck, Mail, Lock, Heart, ArrowRight, Zap, X, AlertCircle } from 'lucide-react';
import { UserRole } from '../../types';
import { authAPI } from '../../services/api';

interface LoginPageProps {
  onLogin: (user: { name: string; role: UserRole }) => void;
}

const AyrabLogo = ({ className = "h-8 w-8" }) => (
  <svg viewBox="0 0 100 100" className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
    <circle cx="50" cy="50" r="48" fill="#ffffff" />
    <rect x="25" y="32" width="35" height="7" rx="1" fill="#004685" />
    <rect x="40" y="44" width="35" height="7" rx="1" fill="#004685" />
    <rect x="25" y="56" width="35" height="7" rx="1" fill="#004685" />
    <rect x="40" y="68" width="35" height="7" rx="1" fill="#004685" />
  </svg>
);

const LoginPage: React.FC<LoginPageProps> = ({ onLogin }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLodaing, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsLoading(true);
    
    try {
      const response = await authAPI.login(email, password);
      if (response && response.success && response.user) {
        onLogin({ 
          name: response.user.name, 
          role: response.user.role === 'admin' ? UserRole.SUPER_ADMIN : UserRole.SUPER_ADMIN 
        });
        navigate('/admin');
      } else {
        setError('Invalid response from server. Please try again.');
        setIsLoading(false);
      }
    } catch (error: any) {
      const errorMessage = error.message || 'Invalid credentials. Please check your email and password.';
      setError(errorMessage);
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-white flex flex-col md:flex-row">
      <div className="hidden md:flex md:w-1/2 bg-[#004685] p-20 flex-col justify-between relative overflow-hidden text-white">
        <div className="absolute top-0 right-0 w-[800px] h-[800px] bg-blue-900/50 rounded-full -mr-[300px] -mt-[300px] mix-blend-multiply opacity-50"></div>
        
        <Link to="/" className="flex items-center space-x-3 relative z-10">
          <AyrabLogo className="h-12 w-12" />
          <div className="flex flex-col leading-none">
            <span className="text-3xl font-black tracking-tighter uppercase">Ayrab Tech</span>
            <span className="text-[10px] font-black tracking-[0.3em] uppercase opacity-70">Solution</span>
          </div>
        </Link>

        <div className="relative z-10 space-y-6">
          <h2 className="text-5xl font-extrabold leading-tight">Advanced Systems for Global Good</h2>
          <p className="text-xl text-blue-100 leading-relaxed max-w-lg">
            Ayrab Tech Solution's core engine powering secure philanthropy, mission intelligence, and financial transparency.
          </p>
        </div>

        <div className="relative z-10 text-blue-200 text-sm font-medium">
          © {new Date().getFullYear()} Ayrab Tech Solution. All Rights Reserved.
        </div>
      </div>

      <div className="flex-grow flex items-center justify-center p-8 md:p-24">
        <div className="w-full max-w-md space-y-10">
          <div className="space-y-2">
            <h1 className="text-3xl font-black text-gray-900">Portal Login</h1>
            <p className="text-gray-500 font-medium">Internal access for verified staff and partners.</p>
          </div>

          <form onSubmit={handleLogin} className="space-y-6">
            {/* Error Message */}
            {error && (
              <div className="bg-red-50 border border-red-200 rounded-2xl p-4 flex items-start gap-3 animate-in slide-in-from-top-2">
                <AlertCircle className="h-5 w-5 text-red-600 flex-shrink-0 mt-0.5" />
                <div className="flex-1">
                  <p className="text-sm font-semibold text-red-900">Login Failed</p>
                  <p className="text-sm text-red-700 mt-1">{error}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setError(null)}
                  className="text-red-400 hover:text-red-600 transition-colors"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            )}

            <div className="space-y-4">
              <div className="relative group">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400 group-focus-within:text-[#004685] transition-colors" />
                <input 
                  type="email" 
                  required
                  placeholder="admin@ayrabtech.com"
                  className={`w-full pl-12 pr-4 py-4 bg-gray-50 border rounded-2xl focus:ring-2 focus:ring-[#004685] focus:bg-white transition-all outline-none font-medium ${
                    error ? 'border-red-300 focus:border-red-400' : 'border-gray-100'
                  }`}
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    setError(null);
                  }}
                />
              </div>
              <div className="relative group">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400 group-focus-within:text-[#004685] transition-colors" />
                <input 
                  type="password" 
                  required
                  placeholder="••••••••"
                  className={`w-full pl-12 pr-4 py-4 bg-gray-50 border rounded-2xl focus:ring-2 focus:ring-[#004685] focus:bg-white transition-all outline-none font-medium ${
                    error ? 'border-red-300 focus:border-red-400' : 'border-gray-100'
                  }`}
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    setError(null);
                  }}
                />
              </div>
            </div>

            <button 
              type="submit" 
              disabled={isLodaing}
              className={`w-full py-4 bg-[#004685] text-white rounded-2xl font-bold text-lg shadow-xl shadow-blue-100 hover:bg-[#003366] transition-all flex items-center justify-center space-x-2 active:scale-95 ${isLodaing ? 'opacity-70 cursor-not-allowed' : ''}`}
            >
              {isLodaing ? (
                <div className="h-6 w-6 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
              ) : (
                <>
                  <span>Authenticate Access</span>
                  <ArrowRight size={20} />
                </>
              )}
            </button>
          </form>

          <div className="pt-10 border-t border-gray-100 flex items-center space-x-3 text-gray-500">
            <ShieldCheck size={20} className="text-[#004685]" />
            <p className="text-xs leading-relaxed"> Secured by Ayrab Tech Forensic Protocols. Unauthorized access is strictly monitored.</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;