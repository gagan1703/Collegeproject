import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { GraduationCap, Eye, EyeOff, Loader2, AlertCircle, ArrowLeft, Building2, CheckCircle } from 'lucide-react';
import apiClient, { tokenStorage } from '../services/apiClient';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export const RegisterInstitutePage: React.FC = () => {
  const navigate = useNavigate();
  const { refreshUserProfile } = useAuth();
  const { showToast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const [form, setForm] = useState({
    instituteName: '',
    instituteCode: '',
    email: '',
    phone: '',
    address: '',
    academicYear: '2026-2027',
    adminName: '',
    adminEmail: '',
    adminPassword: '',
  });

  const handleChange = (field: string, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    setError('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!form.instituteName || !form.instituteCode || !form.email || !form.adminName || !form.adminEmail || !form.adminPassword) {
      setError('Please fill in all required fields.');
      return;
    }

    if (form.adminPassword.length < 8) {
      setError('Admin password must be at least 8 characters.');
      return;
    }

    setIsLoading(true);
    try {
      const res = await apiClient.post('/auth/register-institute', {
        instituteName: form.instituteName.trim(),
        instituteCode: form.instituteCode.trim().toUpperCase(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        address: form.address.trim(),
        academicYear: form.academicYear.trim(),
        adminName: form.adminName.trim(),
        adminEmail: form.adminEmail.trim(),
        adminPassword: form.adminPassword,
      });

      const { accessToken, refreshToken } = res.data.data;
      tokenStorage.setTokens(accessToken, refreshToken);
      await refreshUserProfile();
      setSuccess(true);
      showToast('success', 'Institution Registered!', 'Your admin account has been created.');
      setTimeout(() => navigate('/admin/dashboard', { replace: true }), 1500);
    } catch (err: any) {
      const msg = err.response?.data?.message || 'Registration failed. Please try again.';
      setError(msg);
    } finally {
      setIsLoading(false);
    }
  };

  if (success) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 flex items-center justify-center p-4">
        <div className="text-center">
          <CheckCircle className="w-16 h-16 text-emerald-400 mx-auto mb-4" />
          <h2 className="text-xl font-bold text-white mb-2">Institution Registered!</h2>
          <p className="text-slate-400 text-sm">Redirecting to your dashboard…</p>
        </div>
      </div>
    );
  }

  const inputClass = "w-full px-4 py-2.5 bg-white/8 border border-white/15 rounded-xl text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all text-sm";
  const labelClass = "block text-sm font-medium text-slate-300 mb-1.5";

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 flex items-center justify-center p-4">
      <div className="w-full max-w-xl">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-indigo-600 rounded-2xl mb-4 shadow-xl shadow-indigo-900/50">
            <GraduationCap className="w-9 h-9 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-white">Register Institution</h1>
          <p className="text-slate-400 text-sm mt-1">Set up your college on EduAttend ERP</p>
        </div>

        <div className="bg-white/5 backdrop-blur border border-white/10 rounded-2xl p-8 shadow-2xl">
          <div className="flex items-center gap-2 mb-6">
            <Link to="/login" className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors">
              <ArrowLeft className="w-4 h-4" />
            </Link>
            <div>
              <h2 className="text-lg font-semibold text-white">Institution Details</h2>
              <p className="text-slate-400 text-xs">All fields marked * are required</p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Institution Section */}
            <div className="flex items-center gap-2 mb-2">
              <Building2 className="w-4 h-4 text-indigo-400" />
              <span className="text-xs font-semibold text-indigo-300 uppercase tracking-wider">Institution Info</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label className={labelClass}>Institution Name *</label>
                <input
                  type="text"
                  value={form.instituteName}
                  onChange={(e) => handleChange('instituteName', e.target.value)}
                  placeholder="e.g. Apex Institute of Technology"
                  className={inputClass}
                  disabled={isLoading}
                />
              </div>

              <div>
                <label className={labelClass}>Portal Code * <span className="text-slate-500 text-xs">(unique short code)</span></label>
                <input
                  type="text"
                  value={form.instituteCode}
                  onChange={(e) => handleChange('instituteCode', e.target.value.toUpperCase())}
                  placeholder="AITS"
                  className={`${inputClass} uppercase font-mono tracking-widest`}
                  disabled={isLoading}
                  maxLength={20}
                />
              </div>

              <div>
                <label className={labelClass}>Academic Year *</label>
                <input
                  type="text"
                  value={form.academicYear}
                  onChange={(e) => handleChange('academicYear', e.target.value)}
                  placeholder="2026-2027"
                  className={inputClass}
                  disabled={isLoading}
                />
              </div>

              <div>
                <label className={labelClass}>Official Email *</label>
                <input
                  type="email"
                  value={form.email}
                  onChange={(e) => handleChange('email', e.target.value)}
                  placeholder="info@college.edu"
                  className={inputClass}
                  disabled={isLoading}
                />
              </div>

              <div>
                <label className={labelClass}>Phone</label>
                <input
                  type="text"
                  value={form.phone}
                  onChange={(e) => handleChange('phone', e.target.value)}
                  placeholder="+91 98765 43210"
                  className={inputClass}
                  disabled={isLoading}
                />
              </div>

              <div className="sm:col-span-2">
                <label className={labelClass}>Address</label>
                <input
                  type="text"
                  value={form.address}
                  onChange={(e) => handleChange('address', e.target.value)}
                  placeholder="Campus address"
                  className={inputClass}
                  disabled={isLoading}
                />
              </div>
            </div>

            {/* Admin Section */}
            <div className="flex items-center gap-2 mt-6 mb-2 pt-4 border-t border-white/10">
              <span className="text-xs font-semibold text-emerald-300 uppercase tracking-wider">Admin Account</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className={labelClass}>Admin Full Name *</label>
                <input
                  type="text"
                  value={form.adminName}
                  onChange={(e) => handleChange('adminName', e.target.value)}
                  placeholder="Dr. Principal Name"
                  className={inputClass}
                  disabled={isLoading}
                />
              </div>

              <div>
                <label className={labelClass}>Admin Email *</label>
                <input
                  type="email"
                  value={form.adminEmail}
                  onChange={(e) => handleChange('adminEmail', e.target.value)}
                  placeholder="admin@college.edu"
                  className={inputClass}
                  disabled={isLoading}
                />
              </div>

              <div className="sm:col-span-2">
                <label className={labelClass}>Admin Password * <span className="text-slate-500 text-xs">(min 8 chars)</span></label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={form.adminPassword}
                    onChange={(e) => handleChange('adminPassword', e.target.value)}
                    placeholder="••••••••"
                    className={`${inputClass} pr-11`}
                    disabled={isLoading}
                    minLength={8}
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
            </div>

            {error && (
              <div className="flex items-start gap-2 p-3 bg-red-500/10 border border-red-500/20 rounded-xl">
                <AlertCircle className="w-4 h-4 text-red-400 flex-shrink-0 mt-0.5" />
                <p className="text-red-300 text-xs leading-relaxed">{error}</p>
              </div>
            )}

            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-2.5 px-4 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold rounded-xl transition-all flex items-center justify-center gap-2 mt-2"
            >
              {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
              {isLoading ? 'Registering…' : 'Register Institution & Create Admin'}
            </button>

            <p className="text-center text-slate-500 text-xs mt-2">
              Already registered?{' '}
              <Link to="/login" className="text-indigo-400 hover:text-indigo-300 font-medium transition-colors">
                Sign in
              </Link>
            </p>
          </form>
        </div>
      </div>
    </div>
  );
};
