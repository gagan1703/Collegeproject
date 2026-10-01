import React, { useState } from 'react';
import { Search, CheckSquare, Square } from 'lucide-react';
import { Student } from '../../types';

interface ExtraStudentPickerProps {
  availableStudents: Student[];
  selectedStudentIds: string[];
  onChange: (selectedIds: string[]) => void;
}

export const ExtraStudentPicker: React.FC<ExtraStudentPickerProps> = ({
  availableStudents,
  selectedStudentIds,
  onChange,
}) => {
  const [search, setSearch] = useState('');

  const filtered = availableStudents.filter(
    (s) =>
      s.name.toLowerCase().includes(search.toLowerCase()) ||
      s.studentNumber.toLowerCase().includes(search.toLowerCase())
  );

  const toggleStudent = (id: string) => {
    if (selectedStudentIds.includes(id)) {
      onChange(selectedStudentIds.filter((sId) => sId !== id));
    } else {
      onChange([...selectedStudentIds, id]);
    }
  };

  const selectAll = () => {
    onChange(availableStudents.map((s) => s.id));
  };

  const clearAll = () => {
    onChange([]);
  };

  return (
    <div className="bg-slate-50 rounded-xl border border-slate-200 p-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-3">
        <div>
          <h4 className="text-sm font-semibold text-slate-900">
            Session-Level Student Selection (Extra Class)
          </h4>
          <p className="text-xs text-slate-500">
            Select specific students attending this extra revision/tutorial session ({selectedStudentIds.length} of {availableStudents.length} selected)
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={selectAll}
            className="px-2.5 py-1 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-md hover:bg-slate-50 transition-colors"
          >
            Select All
          </button>
          <button
            type="button"
            onClick={clearAll}
            className="px-2.5 py-1 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-md hover:bg-slate-50 transition-colors"
          >
            Clear All
          </button>
        </div>
      </div>

      <div className="relative mb-3">
        <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Filter students by name or roll number..."
          className="w-full pl-9 pr-3 py-1.5 text-xs border border-slate-200 rounded-lg bg-white focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
        />
      </div>

      <div className="max-h-56 overflow-y-auto divide-y divide-slate-200/60 bg-white rounded-lg border border-slate-200">
        {filtered.length === 0 ? (
          <p className="text-xs text-slate-400 text-center py-4">No matching students found</p>
        ) : (
          filtered.map((student) => {
            const isSelected = selectedStudentIds.includes(student.id);
            return (
              <div
                key={student.id}
                onClick={() => toggleStudent(student.id)}
                className={`flex items-center justify-between px-3 py-2 text-xs cursor-pointer select-none transition-colors ${
                  isSelected ? 'bg-blue-50/60 text-blue-900 font-medium' : 'hover:bg-slate-50 text-slate-700'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <div className="text-blue-600">
                    {isSelected ? <CheckSquare className="w-4 h-4" /> : <Square className="w-4 h-4 text-slate-300" />}
                  </div>
                  <span className="font-mono text-slate-500 text-[11px]">{student.studentNumber}</span>
                  <span>{student.name}</span>
                </div>
                <span className="text-[10px] text-slate-400">{isSelected ? 'Included' : 'Excluded'}</span>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
