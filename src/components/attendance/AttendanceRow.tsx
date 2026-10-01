import React from 'react';
import { Check, X } from 'lucide-react';
import { AttendanceStatus } from '../../types';

interface AttendanceRowProps {
  index: number;
  studentNumber: string;
  studentName: string;
  status: AttendanceStatus;
  onToggle: (newStatus: AttendanceStatus) => void;
  disabled?: boolean;
}

export const AttendanceRow: React.FC<AttendanceRowProps> = ({
  index,
  studentNumber,
  studentName,
  status,
  onToggle,
  disabled = false,
}) => {
  const isPresent = status === 'present';

  return (
    <tr
      className={`transition-colors border-b border-slate-100 ${
        isPresent ? 'hover:bg-emerald-50/40' : 'bg-rose-50/20 hover:bg-rose-50/40'
      }`}
    >
      <td className="px-5 py-3 text-xs font-mono text-slate-500 w-12 text-center">{index + 1}</td>
      <td className="px-5 py-3 text-xs font-semibold font-mono text-slate-700">{studentNumber}</td>
      <td className="px-5 py-3 text-sm font-medium text-slate-900">{studentName}</td>
      <td className="px-5 py-3 text-right">
        <div className="inline-flex items-center rounded-lg p-1 bg-slate-100 border border-slate-200 shadow-2xs">
          <button
            type="button"
            disabled={disabled}
            onClick={() => onToggle('present')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition-all ${
              isPresent
                ? 'bg-emerald-600 text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            } ${disabled ? 'cursor-not-allowed opacity-60' : ''}`}
          >
            <Check className="w-3.5 h-3.5" />
            Present
          </button>
          <button
            type="button"
            disabled={disabled}
            onClick={() => onToggle('absent')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition-all ${
              !isPresent
                ? 'bg-rose-600 text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            } ${disabled ? 'cursor-not-allowed opacity-60' : ''}`}
          >
            <X className="w-3.5 h-3.5" />
            Absent
          </button>
        </div>
      </td>
    </tr>
  );
};
