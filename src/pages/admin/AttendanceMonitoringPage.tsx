import React, { useState, useEffect } from 'react';
import { Eye, CalendarCheck, CheckCircle2, Clock, Users, ArrowRight } from 'lucide-react';
import { attendanceService } from '../../services/attendanceService';
import { studentService } from '../../services/studentService';
import { DataTable, Column } from '../../components/common/DataTable';
import { FilterBar, FilterConfig } from '../../components/common/FilterBar';
import { StatusBadge } from '../../components/common/StatusBadge';
import { Drawer } from '../../components/common/Drawer';
import { Student, AttendanceRecord } from '../../types';

interface MonitoringItem {
  sessionId: string;
  date: string;
  subjectName: string;
  subjectCode: string;
  sectionId: string;
  sectionName: string;
  teacherName: string;
  room: string;
  time: string;
  type: 'regular' | 'extra';
  status: 'Completed' | 'Pending';
  total: number;
  present: number;
  absent: number;
  percentage: number;
}

export const AttendanceMonitoringPage: React.FC = () => {
  const [rows, setRows] = useState<MonitoringItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('all');

  // Drilldown drawer
  const [selectedRow, setSelectedRow] = useState<MonitoringItem | null>(null);
  const [sessionStudents, setSessionStudents] = useState<Student[]>([]);
  const [sessionRecords, setSessionRecords] = useState<AttendanceRecord[]>([]);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setIsLoading(true);
    try {
      const data = await attendanceService.getTodayAttendanceMonitoring('2026-09-11');
      setRows(data as MonitoringItem[]);
    } catch (e) {
      console.error(e);
    } finally {
      setIsLoading(false);
    }
  };

  const handleOpenDetails = async (row: MonitoringItem) => {
    setSelectedRow(row);
    try {
      const [students, records] = await Promise.all([
        studentService.getStudentsBySection(row.sectionId),
        attendanceService.getAttendanceRecords({
          teachingSessionId: row.sessionId,
          sectionId: row.sectionId,
        }),
      ]);
      setSessionStudents(students);
      setSessionRecords(records);
    } catch (e) {
      console.error(e);
    }
  };

  const filteredRows = rows.filter((r) => {
    if (statusFilter === 'all') return true;
    return r.status.toLowerCase() === statusFilter.toLowerCase();
  });

  const filterConfigs: FilterConfig[] = [
    {
      id: 'status',
      label: 'Status',
      value: statusFilter,
      options: [
        { value: 'completed', label: 'Completed' },
        { value: 'pending', label: 'Pending' },
      ],
      onChange: setStatusFilter,
    },
  ];

  const columns: Column<MonitoringItem>[] = [
    {
      header: 'Section',
      accessorKey: 'sectionName',
      sortable: true,
      cell: (row) => (
        <span className="font-bold text-xs px-2.5 py-1 rounded bg-purple-50 text-purple-700 border border-purple-200">
          {row.sectionName}
        </span>
      ),
    },
    {
      header: 'Subject',
      accessorKey: 'subjectName',
      sortable: true,
      cell: (row) => (
        <div>
          <span className="font-semibold text-slate-900 block">{row.subjectName}</span>
          <span className="text-xs font-mono text-slate-400">{row.subjectCode}</span>
        </div>
      ),
    },
    {
      header: 'Faculty / Teacher',
      accessorKey: 'teacherName',
      sortable: true,
      cell: (row) => <span className="font-medium text-slate-800">{row.teacherName}</span>,
    },
    {
      header: 'Time & Venue',
      cell: (row) => (
        <div className="text-xs">
          <span className="text-slate-800 font-mono block">{row.time}</span>
          <span className="text-slate-400">{row.room}</span>
        </div>
      ),
    },
    {
      header: 'Type',
      accessorKey: 'type',
      cell: (row) => <StatusBadge status={row.type} />,
    },
    {
      header: 'Submission Status',
      accessorKey: 'status',
      cell: (row) => (
        <StatusBadge
          status={row.status}
          variant={row.status === 'Completed' ? 'completed' : 'pending'}
        />
      ),
    },
    {
      header: 'Turnout / Percentage',
      cell: (row) =>
        row.status === 'Completed' ? (
          <div className="flex items-center gap-2">
            <div className="w-16 h-2 bg-rose-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-emerald-500"
                style={{ width: `${row.percentage}%` }}
              />
            </div>
            <span className="font-semibold text-xs text-emerald-700">
              {row.present}/{row.total} ({row.percentage}%)
            </span>
          </div>
        ) : (
          <span className="text-xs text-slate-400 italic">Pending attendance</span>
        ),
    },
    {
      header: 'Action',
      cell: (row) => (
        <button
          onClick={() => handleOpenDetails(row)}
          className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-blue-600 hover:text-blue-800 hover:bg-blue-50 rounded-md transition-colors"
        >
          <Eye className="w-3.5 h-3.5" />
          <span>Details</span>
        </button>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900 tracking-tight">Today's Attendance Monitoring</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Real-time feed of class attendance submissions &bull; Friday, 11 September 2026
          </p>
        </div>
      </div>

      <FilterBar
        filters={filterConfigs}
        onResetFilters={() => setStatusFilter('all')}
      />

      <DataTable
        data={filteredRows}
        columns={columns}
        rowKey={(r) => `${r.sessionId}-${r.sectionId}`}
        isLoading={isLoading}
        pageSize={8}
      />

      {/* Drilldown Drawer for Session */}
      <Drawer
        isOpen={Boolean(selectedRow)}
        onClose={() => setSelectedRow(null)}
        title={selectedRow ? `${selectedRow.subjectName} (${selectedRow.sectionName})` : 'Session Details'}
        subtitle={selectedRow ? `Conducted by ${selectedRow.teacherName} &bull; ${selectedRow.date} ${selectedRow.time}` : ''}
        width="lg"
      >
        {selectedRow && (
          <div className="space-y-5">
            {/* Session Stats Header */}
            <div className="grid grid-cols-3 gap-3 p-4 rounded-xl bg-slate-50 border border-slate-200 text-center">
              <div>
                <p className="text-xs text-slate-500 uppercase">Total</p>
                <p className="text-xl font-bold text-slate-900">{selectedRow.total}</p>
              </div>
              <div>
                <p className="text-xs text-emerald-600 uppercase font-semibold">Present</p>
                <p className="text-xl font-bold text-emerald-700">{selectedRow.present}</p>
              </div>
              <div>
                <p className="text-xs text-rose-600 uppercase font-semibold">Absent</p>
                <p className="text-xl font-bold text-rose-700">{selectedRow.absent}</p>
              </div>
            </div>

            {selectedRow.status === 'Pending' ? (
              <div className="p-8 text-center text-slate-500 bg-amber-50/50 rounded-xl border border-amber-200/60">
                <Clock className="w-8 h-8 text-amber-500 mx-auto mb-2" />
                <p className="font-semibold text-sm text-amber-900">Attendance Not Yet Submitted</p>
                <p className="text-xs text-amber-700 mt-1">
                  The faculty member ({selectedRow.teacherName}) has not completed the roll call for this class yet.
                </p>
              </div>
            ) : (
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700 mb-2">
                  Student Attendance Roster
                </h4>
                <div className="border border-slate-200 rounded-xl overflow-hidden divide-y divide-slate-100 max-h-96 overflow-y-auto">
                  {sessionStudents.map((student) => {
                    const record = sessionRecords.find((r) => r.studentId === student.id);
                    const isPresent = record?.status === 'present';
                    return (
                      <div
                        key={student.id}
                        className="flex items-center justify-between px-4 py-2.5 text-xs hover:bg-slate-50"
                      >
                        <div className="flex items-center gap-3">
                          <span className="font-mono text-slate-500">{student.studentNumber}</span>
                          <span className="font-medium text-slate-900">{student.name}</span>
                        </div>
                        <StatusBadge
                          status={isPresent ? 'present' : 'absent'}
                          variant={isPresent ? 'present' : 'absent'}
                        />
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}
      </Drawer>
    </div>
  );
};
