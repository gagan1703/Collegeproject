import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Users,
  Briefcase,
  CalendarCheck,
  CheckCircle,
  Clock,
  AlertTriangle,
  Percent,
  ArrowRight,
} from 'lucide-react';
import { StatCard } from '../../components/common/StatCard';
import { StatusBadge } from '../../components/common/StatusBadge';
import { DataTable, Column } from '../../components/common/DataTable';
import { LoadingState } from '../../components/common/LoadingState';
import { studentService } from '../../services/studentService';
import { teacherService } from '../../services/teacherService';
import { attendanceService } from '../../services/attendanceService';
import { analyticsService } from '../../services/analyticsService';

interface MonitoringRow {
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

export const AdminDashboard: React.FC = () => {
  const [isLoading, setIsLoading] = useState(true);
  const [stats, setStats] = useState({
    totalStudents: 0,
    totalTeachers: 0,
    todayClasses: 0,
    completedAttendance: 0,
    pendingAttendance: 0,
    below75Count: 0,
    overallAttendancePercentage: 0,
  });
  const [monitoringRows, setMonitoringRows] = useState<MonitoringRow[]>([]);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    setIsLoading(true);
    try {
      const [students, teachers, monitoring, analytics] = await Promise.all([
        studentService.getStudents(),
        teacherService.getTeachers(),
        attendanceService.getTodayAttendanceMonitoring('2026-09-11'),
        analyticsService.getStudentAttendanceStats({ month: '2026-09' }),
      ]);

      const completed = monitoring.filter((m) => m.status === 'Completed').length;
      const pending = monitoring.filter((m) => m.status === 'Pending').length;

      setStats({
        totalStudents: students.length,
        totalTeachers: teachers.length,
        todayClasses: monitoring.length,
        completedAttendance: completed,
        pendingAttendance: pending,
        below75Count: analytics.summary.studentsBelowWarningCount,
        overallAttendancePercentage: analytics.summary.averageAttendancePercentage,
      });

      setMonitoringRows(monitoring as MonitoringRow[]);
    } catch (e) {
      console.error('Failed to load dashboard data', e);
    } finally {
      setIsLoading(false);
    }
  };

  const columns: Column<MonitoringRow>[] = [
    {
      header: 'Section',
      accessorKey: 'sectionName',
      cell: (row) => <span className="font-semibold text-slate-900">{row.sectionName}</span>,
    },
    {
      header: 'Subject',
      accessorKey: 'subjectName',
      cell: (row) => (
        <div>
          <span className="font-medium text-slate-900 block">{row.subjectName}</span>
          <span className="text-xs font-mono text-slate-400">{row.subjectCode}</span>
        </div>
      ),
    },
    {
      header: 'Teacher',
      accessorKey: 'teacherName',
    },
    {
      header: 'Time & Room',
      cell: (row) => (
        <div className="text-xs">
          <span className="text-slate-700 block">{row.time}</span>
          <span className="text-slate-400">{row.room}</span>
        </div>
      ),
    },
    {
      header: 'Status',
      accessorKey: 'status',
      cell: (row) => (
        <StatusBadge
          status={row.status}
          variant={row.status === 'Completed' ? 'completed' : 'pending'}
        />
      ),
    },
    {
      header: 'Turnout',
      cell: (row) =>
        row.status === 'Completed' ? (
          <div className="text-xs">
            <span className="font-semibold text-emerald-700">
              {row.present}/{row.total} ({row.percentage}%)
            </span>
          </div>
        ) : (
          <span className="text-xs text-slate-400 italic">Not recorded yet</span>
        ),
    },
  ];

  if (isLoading) {
    return <LoadingState message="Loading college administration overview..." rows={8} />;
  }

  return (
    <div className="space-y-6">
      {/* Top Welcome & Summary Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900 tracking-tight">Academic Administration Dashboard</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Real-time attendance overview &bull; Friday, 11 September 2026 &bull; Semester 3 & 5 Active
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <Link
            to="/admin/attendance-monitoring"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors shadow-2xs"
          >
            Monitoring Grid
          </Link>
          <Link
            to="/admin/reports"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors shadow-xs"
          >
            Generate CSV Reports
          </Link>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Total Students"
          value={stats.totalStudents}
          subtitle="Enrolled across active sections"
          icon={Users}
          color="blue"
        />
        <StatCard
          title="Total Faculty"
          value={stats.totalTeachers}
          subtitle="Active teaching staff"
          icon={Briefcase}
          color="indigo"
        />
        <StatCard
          title="Today's Classes"
          value={stats.todayClasses}
          subtitle="Scheduled teaching sessions"
          icon={CalendarCheck}
          color="purple"
        />
        <StatCard
          title="Overall Attendance"
          value={`${stats.overallAttendancePercentage}%`}
          subtitle="Calculated across all sessions"
          icon={Percent}
          color="emerald"
        />
      </div>

      {/* Secondary Quick Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white rounded-xl border border-emerald-100 p-4 flex items-center gap-3.5 shadow-2xs">
          <div className="p-2.5 rounded-lg bg-emerald-50 text-emerald-600 border border-emerald-200">
            <CheckCircle className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs font-medium text-slate-500 uppercase">Completed Attendance</p>
            <p className="text-xl font-bold text-emerald-700">{stats.completedAttendance} Classes</p>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-amber-100 p-4 flex items-center gap-3.5 shadow-2xs">
          <div className="p-2.5 rounded-lg bg-amber-50 text-amber-600 border border-amber-200">
            <Clock className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs font-medium text-slate-500 uppercase">Pending Attendance</p>
            <p className="text-xl font-bold text-amber-700">{stats.pendingAttendance} Classes</p>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-rose-100 p-4 flex items-center gap-3.5 shadow-2xs">
          <div className="p-2.5 rounded-lg bg-rose-50 text-rose-600 border border-rose-200">
            <AlertTriangle className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs font-medium text-slate-500 uppercase">Students Below 75%</p>
            <p className="text-xl font-bold text-rose-700">{stats.below75Count} Students</p>
          </div>
        </div>
      </div>

      {/* Today's Attendance Monitoring Table */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <div>
            <h3 className="text-sm font-bold text-slate-900 tracking-tight">
              Today's Attendance Monitoring
            </h3>
            <p className="text-xs text-slate-500">Live submission status across all department sections</p>
          </div>
          <Link
            to="/admin/attendance-monitoring"
            className="text-xs font-semibold text-blue-600 hover:text-blue-700 inline-flex items-center gap-1"
          >
            <span>View Full Monitoring</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <DataTable
          data={monitoringRows}
          columns={columns}
          rowKey={(r) => `${r.sessionId}-${r.sectionId}`}
          pageSize={5}
        />
      </div>
    </div>
  );
};
