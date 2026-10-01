import React from 'react';
import { Users, UserCheck, UserX, Percent } from 'lucide-react';

interface AttendanceStatsProps {
  total: number;
  present: number;
  absent: number;
}

export const AttendanceStats: React.FC<AttendanceStatsProps> = ({
  total,
  present,
  absent,
}) => {
  const percentage = total > 0 ? Math.round((present / total) * 100) : 0;

  return (
    <div className="bg-white rounded-xl border border-slate-200/80 p-4 shadow-2xs">
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-lg bg-slate-100 text-slate-700">
            <Users className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs text-slate-500 font-medium uppercase">Total Students</p>
            <p className="text-xl font-bold text-slate-900">{total}</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-lg bg-emerald-50 text-emerald-600 border border-emerald-100">
            <UserCheck className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs text-slate-500 font-medium uppercase">Present</p>
            <p className="text-xl font-bold text-emerald-700">{present}</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-lg bg-rose-50 text-rose-600 border border-rose-100">
            <UserX className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs text-slate-500 font-medium uppercase">Absent</p>
            <p className="text-xl font-bold text-rose-700">{absent}</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-lg bg-blue-50 text-blue-600 border border-blue-100">
            <Percent className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs text-slate-500 font-medium uppercase">Turnout</p>
            <p className="text-xl font-bold text-blue-700">{percentage}%</p>
          </div>
        </div>
      </div>

      {/* Visual turnout bar */}
      <div className="mt-4 pt-3 border-t border-slate-100">
        <div className="w-full h-2 bg-rose-100 rounded-full overflow-hidden flex">
          <div
            className="h-full bg-emerald-500 transition-all duration-300"
            style={{ width: `${percentage}%` }}
          />
        </div>
      </div>
    </div>
  );
};
