import React, { useState, useEffect } from 'react';
import {
  BarChart3,
  AlertTriangle,
  Flame,
  Award,
  BookOpen,
  Calendar,
  Users,
  CheckCircle,
  HelpCircle,
} from 'lucide-react';
import {
  StudentAttendanceStat,
  AnalyticsSummary,
  Department,
  Section,
  Subject,
} from '../../types';
import { analyticsService } from '../../services/analyticsService';
import { academicService } from '../../services/academicService';
import { subjectService } from '../../services/subjectService';
import { StatCard } from '../../components/common/StatCard';
import { StatusBadge } from '../../components/common/StatusBadge';
import { DataTable, Column } from '../../components/common/DataTable';
import { FilterBar, FilterConfig } from '../../components/common/FilterBar';

export const AttendanceAnalyticsPage: React.FC = () => {
  const [summary, setSummary] = useState<AnalyticsSummary | null>(null);
  const [students, setStudents] = useState<StudentAttendanceStat[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [sections, setSections] = useState<Section[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Filters
  const [selectedDeptId, setSelectedDeptId] = useState('all');
  const [selectedSectionId, setSelectedSectionId] = useState('all');
  const [selectedSubjectId, setSelectedSubjectId] = useState('all');
  const [search, setSearch] = useState('');
  const [shortageFilter, setShortageFilter] = useState<'all' | 'warning' | 'critical'>('all');

  useEffect(() => {
    loadFilters();
  }, []);

  useEffect(() => {
    loadAnalytics();
  }, [selectedDeptId, selectedSectionId, selectedSubjectId]);

  const loadFilters = async () => {
    try {
      const [depts, secs, subs] = await Promise.all([
        academicService.getDepartments(),
        academicService.getSections(),
        subjectService.getSubjects(),
      ]);
      setDepartments(depts);
      setSections(secs);
      setSubjects(subs);
    } catch (e) {
      console.error(e);
    }
  };

  const loadAnalytics = async () => {
    setIsLoading(true);
    try {
      const res = await analyticsService.getStudentAttendanceStats({
        departmentId: selectedDeptId === 'all' ? undefined : selectedDeptId,
        sectionId: selectedSectionId === 'all' ? undefined : selectedSectionId,
        subjectId: selectedSubjectId === 'all' ? undefined : selectedSubjectId,
        month: '2026-09',
      });
      setSummary(res.summary);
      setStudents(res.students);
    } catch (e) {
      console.error(e);
    } finally {
      setIsLoading(false);
    }
  };

  const filteredStudents = students.filter((s) => {
    const matchesSearch =
      s.studentName.toLowerCase().includes(search.toLowerCase()) ||
      s.studentNumber.toLowerCase().includes(search.toLowerCase());
    const matchesShortage =
      shortageFilter === 'all' ||
      (shortageFilter === 'warning' && (s.shortageCategory === 'warning' || s.shortageCategory === 'critical')) ||
      (shortageFilter === 'critical' && s.shortageCategory === 'critical');
    return matchesSearch && matchesShortage;
  });

  const filterConfigs: FilterConfig[] = [
    {
      id: 'department',
      label: 'Departments',
      value: selectedDeptId,
      options: departments.map((d) => ({ value: d.id, label: d.name })),
      onChange: setSelectedDeptId,
    },
    {
      id: 'section',
      label: 'Sections',
      value: selectedSectionId,
      options: sections.map((s) => ({ value: s.id, label: s.name })),
      onChange: setSelectedSectionId,
    },
    {
      id: 'subject',
      label: 'Subjects',
      value: selectedSubjectId,
      options: subjects.map((s) => ({ value: s.id, label: `${s.code} - ${s.name}` })),
      onChange: setSelectedSubjectId,
    },
  ];

  const columns: Column<StudentAttendanceStat>[] = [
    {
      header: 'Roll / Student No.',
      accessorKey: 'studentNumber',
      sortable: true,
      cell: (row) => (
        <span className="font-mono text-xs font-semibold px-2 py-1 rounded bg-slate-100 text-slate-800">
          {row.studentNumber}
        </span>
      ),
    },
    {
      header: 'Student Name',
      accessorKey: 'studentName',
      sortable: true,
      cell: (row) => (
        <div>
          <span className="font-semibold text-slate-900 block text-xs">{row.studentName}</span>
          <span className="text-[11px] text-slate-400">{row.sectionName}</span>
        </div>
      ),
    },
    {
      header: 'College Working Days',
      accessorKey: 'collegeWorkingDays',
      cell: (row) => (
        <span className="text-xs text-slate-500 font-medium">{row.collegeWorkingDays} Days</span>
      ),
    },
    {
      header: 'Classes Conducted',
      accessorKey: 'classesConducted',
      sortable: true,
      cell: (row) => (
        <span className="text-xs font-semibold text-slate-800">{row.classesConducted} Classes</span>
      ),
    },
    {
      header: 'Classes Attended',
      accessorKey: 'classesAttended',
      sortable: true,
      cell: (row) => (
        <span className="text-xs font-semibold text-emerald-700">{row.classesAttended} Classes</span>
      ),
    },
    {
      header: 'Attendance %',
      accessorKey: 'attendancePercentage',
      sortable: true,
      cell: (row) => {
        const isCritical = row.shortageCategory === 'critical';
        const isWarning = row.shortageCategory === 'warning';
        return (
          <div className="flex items-center gap-2">
            <div className="w-16 h-2 bg-slate-100 rounded-full overflow-hidden">
              <div
                className={`h-full ${
                  isCritical ? 'bg-rose-500' : isWarning ? 'bg-amber-500' : 'bg-emerald-500'
                }`}
                style={{ width: `${Math.min(row.attendancePercentage, 100)}%` }}
              />
            </div>
            <span
              className={`font-bold text-xs ${
                isCritical
                  ? 'text-rose-700'
                  : isWarning
                  ? 'text-amber-700'
                  : 'text-emerald-700'
              }`}
            >
              {row.attendancePercentage}%
            </span>
          </div>
        );
      },
    },
    {
      header: 'Status & Shortage Alert',
      accessorKey: 'shortageCategory',
      cell: (row) => (
        <StatusBadge
          status={row.shortageCategory}
          variant={row.shortageCategory}
        />
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900 tracking-tight">Attendance Analytics & Shortage Auditing</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Strict database calculation: Attended / Conducted &times; 100 &bull; Independent of working calendar days
          </p>
        </div>

        {/* Shortage Filter Quick Pill */}
        <div className="flex items-center bg-white p-1 rounded-xl border border-slate-200 shadow-2xs">
          <button
            onClick={() => setShortageFilter('all')}
            className={`px-3 py-1 text-xs font-semibold rounded-lg transition-colors ${
              shortageFilter === 'all'
                ? 'bg-slate-900 text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            All Students
          </button>
          <button
            onClick={() => setShortageFilter('warning')}
            className={`px-3 py-1 text-xs font-semibold rounded-lg transition-colors ${
              shortageFilter === 'warning'
                ? 'bg-amber-500 text-white shadow-xs'
                : 'text-amber-700 hover:text-amber-900'
            }`}
          >
            Shortage (&lt; 75%)
          </button>
          <button
            onClick={() => setShortageFilter('critical')}
            className={`px-3 py-1 text-xs font-semibold rounded-lg transition-colors ${
              shortageFilter === 'critical'
                ? 'bg-rose-600 text-white shadow-xs'
                : 'text-rose-700 hover:text-rose-900'
            }`}
          >
            Critical (&lt; 60%)
          </button>
        </div>
      </div>

      {/* Formula Explanation Alert */}
      <div className="bg-emerald-50/70 border border-emerald-200 rounded-xl p-3.5 flex items-start gap-3 text-xs text-emerald-900">
        <HelpCircle className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
        <div>
          <span className="font-bold">Accreditation Compliant Metric:</span> Attendance % is strictly calculated as{' '}
          <code>(Subject Classes Attended &divide; Subject Classes Conducted) &times; 100</code>.
          Notice that <strong>College Working Days (22 Days)</strong> and <strong>Subject Classes Conducted</strong> are displayed and logged as separate dimensions.
        </div>
      </div>

      {/* KPI Cards */}
      {summary && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <StatCard
            title="Classes Conducted"
            value={summary.totalClassesConducted}
            subtitle="Teaching sessions logged"
            icon={BookOpen}
            color="blue"
          />
          <StatCard
            title="Average Attendance"
            value={`${summary.averageAttendancePercentage}%`}
            subtitle="Across filtered cohort"
            icon={BarChart3}
            color="emerald"
          />
          <StatCard
            title="Shortage Warning (<75%)"
            value={summary.studentsBelowWarningCount}
            subtitle="Risk of exam debarment"
            icon={AlertTriangle}
            color="amber"
          />
          <StatCard
            title="Critical Shortage (<60%)"
            value={summary.studentsBelowCriticalCount}
            subtitle="Severe attendance deficit"
            icon={Flame}
            color="rose"
          />
        </div>
      )}

      {/* Secondary Metrics */}
      {summary && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-white rounded-xl border border-slate-200/80 p-4 flex items-center justify-between shadow-2xs">
            <span className="text-xs text-slate-500 font-medium">Highest Student Attendance</span>
            <span className="text-base font-bold text-emerald-700">{summary.highestAttendancePercentage}%</span>
          </div>
          <div className="bg-white rounded-xl border border-slate-200/80 p-4 flex items-center justify-between shadow-2xs">
            <span className="text-xs text-slate-500 font-medium">Lowest Student Attendance</span>
            <span className="text-base font-bold text-rose-700">{summary.lowestAttendancePercentage}%</span>
          </div>
          <div className="bg-white rounded-xl border border-slate-200/80 p-4 flex items-center justify-between shadow-2xs">
            <span className="text-xs text-slate-500 font-medium">Students in Sample</span>
            <span className="text-base font-bold text-slate-800">{summary.totalStudentsMonitored} Students</span>
          </div>
        </div>
      )}

      {/* Filters Bar */}
      <FilterBar
        searchQuery={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search student by name or roll number..."
        filters={filterConfigs}
        onResetFilters={() => {
          setSelectedDeptId('all');
          setSelectedSectionId('all');
          setSelectedSubjectId('all');
          setSearch('');
          setShortageFilter('all');
        }}
      />

      {/* Student Attendance Shortage Table */}
      <DataTable
        data={filteredStudents}
        columns={columns}
        rowKey={(r) => r.studentId}
        isLoading={isLoading}
        pageSize={10}
      />
    </div>
  );
};
