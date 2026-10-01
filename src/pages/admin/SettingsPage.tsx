import React, { useState, useEffect } from 'react';
import { Settings, Save, RotateCcw, Building2, Sliders, ShieldCheck } from 'lucide-react';
import { Institute, AttendanceThresholds } from '../../types';
import { academicService } from '../../services/academicService';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { ConfirmDialog } from '../../components/common/ConfirmDialog';

export const SettingsPage: React.FC = () => {
  const [institute, setInstitute] = useState<Institute | null>(null);
  const [thresholds, setThresholds] = useState<AttendanceThresholds>({
    warningThreshold: 75,
    criticalThreshold: 60,
  });
  const [isLoading, setIsLoading] = useState(true);

  const { showToast } = useToast();

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    setIsLoading(true);
    try {
      const [inst, th] = await Promise.all([
        academicService.getInstitute(),
        academicService.getThresholds(),
      ]);
      setInstitute(inst);
      setThresholds(th);
    } catch (e) {
      console.error(e);
      showToast('error', 'Failed to load settings');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!institute) return;

    try {
      await Promise.all([
        academicService.updateInstitute(institute),
        academicService.updateThresholds(thresholds),
      ]);
      showToast('success', 'Settings Saved', 'System configurations updated.');
    } catch (e) {
      console.error(e);
      showToast('error', 'Error', 'Failed to save settings');
    }
  };

  if (isLoading || !institute) {
    return <div className="p-8 text-center text-xs text-slate-500">Loading system settings...</div>;
  }

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h2 className="text-xl font-bold text-slate-900 tracking-tight">System Settings & Parameters</h2>
        <p className="text-xs text-slate-500 mt-0.5">
          Configure institutional identity, academic year, and attendance shortage alert thresholds
        </p>
      </div>

      <form onSubmit={handleSaveSettings} className="space-y-6">
        {/* Institute Info */}
        <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-2xs space-y-4">
          <div className="flex items-center gap-2.5 pb-3 border-b border-slate-100">
            <Building2 className="w-5 h-5 text-blue-600" />
            <h3 className="text-sm font-bold text-slate-900">Institute Identity & Academic Year</h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                College / Institute Name *
              </label>
              <input
                type="text"
                required
                value={institute.name}
                onChange={(e) => setInstitute({ ...institute, name: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Institution Code *
              </label>
              <input
                type="text"
                required
                value={institute.code}
                onChange={(e) => setInstitute({ ...institute, code: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Active Academic Year *
              </label>
              <input
                type="text"
                required
                value={institute.academicYear}
                onChange={(e) => setInstitute({ ...institute, academicYear: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Standard Monthly College Working Days
              </label>
              <input
                type="number"
                min={1}
                max={31}
                value={institute.collegeWorkingDays || 22}
                onChange={(e) =>
                  setInstitute({ ...institute, collegeWorkingDays: Number(e.target.value) })
                }
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
              />
              <p className="text-[11px] text-slate-400 mt-1">
                Kept distinct from subject-specific teaching hours
              </p>
            </div>
          </div>
        </div>

        {/* Shortage Thresholds */}
        <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-2xs space-y-4">
          <div className="flex items-center gap-2.5 pb-3 border-b border-slate-100">
            <Sliders className="w-5 h-5 text-indigo-600" />
            <h3 className="text-sm font-bold text-slate-900">Attendance Shortage Alert Thresholds</h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Shortage Warning Threshold (%)
              </label>
              <input
                type="number"
                min={50}
                max={90}
                value={thresholds.warningThreshold}
                onChange={(e) =>
                  setThresholds({ ...thresholds, warningThreshold: Number(e.target.value) })
                }
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 font-bold text-amber-700"
              />
              <p className="text-[11px] text-slate-400 mt-1">
                Default: 75%. Students below this threshold receive Warning badges and appear on shortage rosters.
              </p>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Critical Shortage Threshold (%)
              </label>
              <input
                type="number"
                min={30}
                max={75}
                value={thresholds.criticalThreshold}
                onChange={(e) =>
                  setThresholds({ ...thresholds, criticalThreshold: Number(e.target.value) })
                }
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 font-bold text-rose-700"
              />
              <p className="text-[11px] text-slate-400 mt-1">
                Default: 60%. Severe attendance shortfall flagged for debarment risk.
              </p>
            </div>
          </div>
        </div>

        {/* Action buttons */}
        <div className="flex items-center justify-between pt-2">
          <div className="flex-1" />

          <button
            type="submit"
            className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors shadow-xs"
          >
            <Save className="w-4 h-4" />
            Save System Configurations
          </button>
        </div>
      </form>
    </div>
  );
};
