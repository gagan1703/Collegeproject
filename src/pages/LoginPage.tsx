import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { GraduationCap, Eye, EyeOff, Loader2, AlertCircle, ArrowLeft } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import apiClient from '../services/apiClient';

// ===================== Institute Verify Step =====================

interface InstituteInfo {
  id: string;
  name: string;
  code: string;
  academicYear: string;
}

type LoginStep = 'institute' | 'credentials';

export const LoginPage: React.FC = () => {
  const { login } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [step, setStep] = useState<LoginStep>('institute');
  const [instituteCode, setInstituteCode] = useState('');
  const [verifiedInstitute, setVerifiedInstitute] = useState<InstituteInfo | null>(null);
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  // Step 1: Verify institute code
  const handleVerifyInstitute = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!instituteCode.trim()) {
      setError('Please enter your college portal code.');
      return;
    }
    setIsLoading(true);
    try {
      const res = await apiClient.get(`/auth/institute/${instituteCode.trim().toUpperCase()}`);
      const inst: InstituteInfo = res.data.data;
      setVerifiedInstitute(inst);
      setStep('credentials');
    } catch (err: any) {
      const msg = err.response?.data?.message || 'No college found with that code. Please check and try again.';
      setError(msg);
    } finally {
      setIsLoading(false);
    }
  };

  // Step 2: Login with credentials
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!identifier.trim() || !password) {
      setError('Please enter your credentials.');
      return;
    }
    setIsLoading(true);
    try {
      await login(verifiedInstitute!.code, identifier.trim(), password);
      showToast('success', 'Welcome!', 'Logged in successfully.');
      navigate('/', { replace: true });
    } catch (err: any) {
      const msg = err.response?.data?.message || 'Invalid credentials. Please try again.';
      setError(msg);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-indigo-600 rounded-2xl mb-4 shadow-xl shadow-indigo-900/50">
            <GraduationCap className="w-9 h-9 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-white tracking-tight">EduAttend ERP</h1>
          <p className="text-slate-400 text-sm mt-1">College Attendance Management System</p>
        </div>

        {/* Card */}
        <div className="bg-white/5 backdrop-blur border border-white/10 rounded-2xl p-8 shadow-2xl">

          {step === 'institute' ? (
            <>
              <h2 className="text-lg font-semibold text-white mb-1">Find Your College</h2>
              <p className="text-slate-400 text-sm mb-6">
                Enter your college portal code to continue.
              </p>
              <form onSubmit={handleVerifyInstitute} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-1.5">
                    College Portal Code
                  </label>
                  <input
                    type="text"
                    value={instituteCode}
                    onChange={(e) => setInstituteCode(e.target.value.toUpperCase())}
                    placeholder="e.g. AITS"
                    className="w-full px-4 py-2.5 bg-white/8 border border-white/15 rounded-xl text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all uppercase font-mono tracking-widest text-sm"
                    disabled={isLoading}
                    autoFocus
                  />
                </div>

                {error && (
                  <div className="flex items-start gap-2 p-3 bg-red-500/10 border border-red-500/20 rounded-xl">
                    <AlertCircle className="w-4 h-4 text-red-400 flex-shrink-0 mt-0.5" />
                    <p className="text-red-300 text-xs leading-relaxed">{error}</p>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={isLoading || !instituteCode.trim()}
                  className="w-full py-2.5 px-4 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold rounded-xl transition-all flex items-center justify-center gap-2"
                >
                  {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
                  {isLoading ? 'Verifying...' : 'Continue'}
                </button>
              </form>

              <div className="mt-6 pt-5 border-t border-white/10 text-center">
                <p className="text-slate-500 text-xs">
                  New college?{' '}
                  <Link to="/register" className="text-indigo-400 hover:text-indigo-300 font-medium transition-colors">
                    Register your institution
                  </Link>
                </p>
              </div>
            </>
          ) : (
            <>
              {/* Back button + institute banner */}
              <div className="flex items-center gap-2 mb-5">
                <button
                  onClick={() => { setStep('institute'); setError(''); setPassword(''); }}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
                >
                  <ArrowLeft className="w-4 h-4" />
                </button>
                <div className="flex-1 min-w-0">
                  <p className="text-xs text-slate-400">Signing in to</p>
                  <p className="text-sm font-semibold text-white truncate">{verifiedInstitute?.name}</p>
                </div>
                <span className="text-xs font-mono bg-indigo-600/20 text-indigo-300 px-2 py-0.5 rounded-lg border border-indigo-500/20">
                  {verifiedInstitute?.code}
                </span>
              </div>

              <h2 className="text-lg font-semibold text-white mb-1">Sign In</h2>
              <p className="text-slate-400 text-sm mb-6">
                Use your email or Employee ID and password.
              </p>

              <form onSubmit={handleLogin} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-1.5">
                    Email or Employee ID
                  </label>
                  <input
                    type="text"
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    placeholder="admin@college.edu or EMP101"
                    className="w-full px-4 py-2.5 bg-white/8 border border-white/15 rounded-xl text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all text-sm"
                    disabled={isLoading}
                    autoFocus
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-1.5">
                    Password
                  </label>
                  <div className="relative">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full px-4 py-2.5 pr-11 bg-white/8 border border-white/15 rounded-xl text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all text-sm"
                      disabled={isLoading}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200 transition-colors"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                {error && (
                  <div className="flex items-start gap-2 p-3 bg-red-500/10 border border-red-500/20 rounded-xl">
                    <AlertCircle className="w-4 h-4 text-red-400 flex-shrink-0 mt-0.5" />
                    <p className="text-red-300 text-xs leading-relaxed">{error}</p>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={isLoading || !identifier.trim() || !password}
                  className="w-full py-2.5 px-4 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold rounded-xl transition-all flex items-center justify-center gap-2"
                >
                  {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
                  {isLoading ? 'Signing in...' : 'Sign In'}
                </button>
              </form>

              <div className="mt-5 p-3 bg-white/5 rounded-xl border border-white/10">
                <p className="text-slate-400 text-xs font-medium mb-1.5">Demo credentials</p>
                <p className="text-slate-300 text-xs">Admin: <code className="font-mono text-indigo-300">admin@aits.edu</code> / <code className="font-mono text-indigo-300">Admin@123</code></p>
                <p className="text-slate-300 text-xs mt-0.5">Teacher: <code className="font-mono text-emerald-300">EMP101</code> / <code className="font-mono text-emerald-300">Teacher@123</code></p>
              </div>
            </>
          )}
        </div>

        <p className="text-center text-slate-600 text-xs mt-6">
          © {new Date().getFullYear()} EduAttend ERP · Secure Multi-Tenant College Management
        </p>
      </div>
    </div>
  );
};
