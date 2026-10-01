import React, { useState, useEffect } from 'react';
import {
  FileSpreadsheet,
  Download,
  FolderArchive,
  Layers,
  Calendar,
  Building,
  CheckCircle,
  AlertTriangle,
} from 'lucide-react';
import {
  MonthlySubjectReport,
  Department,
  Section,
  Subject,
  Teacher,
} from '../../types';
import { reportService } from '../../services/reportService';
import { academicService } from '../../services/academicService';
import { subjectService } from '../../services/subjectService';
import { teacherService } from '../../services/teacherService';
import { DataTable, Column } from '../../components/common/DataTable';
import { useToast } from '../../context/ToastContext';

export const ReportsPage: React.FC = () => {
  const [departments, setDepartments] = useState<Department[]>([]);
  const [sections, setSections] = useState<Section[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [teachers, setTeachers] = useState<Teacher[]>([]);

  // Filter selection
  const [selectedMonth, setSelectedMonth] = useState('2026-09');
  const [selectedAcademicYear, setSelectedAcademicYear] = useState('2026-2027');
  const [selectedDeptId, setSelectedDeptId] = useState('');
  const [selectedSectionId, setSelectedSectionId] = useState('');
  const [selectedSubjectId, setSelectedSubjectId] = useState('');
  const [selectedTeacherId, setSelectedTeacherId] = useState('');

  // Generated preview
  const [currentReport, setCurrentReport] = useState<MonthlySubjectReport | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isBundleExporting, setIsBundleExporting] = useState(false);
  const [bundleProgress, setBundleProgress] = useState('');

  const { showToast } = useToast();

  useEffect(() => {
    loadMetadata();
  }, []);

  const loadMetadata = async () => {
    try {
      const [depts, secs, subs, tchs] = await Promise.all([
        academicService.getDepartments(),
        academicService.getSections(),
        subjectService.getSubjects(),
        teacherService.getTeachers(),
      ]);

      setDepartments(depts);
      setSections(secs);
      setSubjects(subs);
      setTeachers(tchs);

      if (depts.length > 0) setSelectedDeptId(depts[0].id);
      if (secs.length > 0) setSelectedSectionId(secs[0].id);
      if (subs.length > 0) setSelectedSubjectId(subs[0].id);
      if (tchs.length > 0) setSelectedTeacherId(tchs[0].id);
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    if (selectedSectionId && selectedSubjectId) {
      handleGeneratePreview();
    }
  }, [selectedMonth, selectedAcademicYear, selectedSectionId, selectedSubjectId, selectedTeacherId]);

  const handleGeneratePreview = async () => {
    if (!selectedSectionId || !selectedSubjectId) return;
    setIsLoading(true);
    try {
      const report = await reportService.generateSubjectReport({
        month: selectedMonth,
        academicYear: selectedAcademicYear,
        departmentId: selectedDeptId,
        sectionId: selectedSectionId,
        subjectId: selectedSubjectId,
        teacherId: selectedTeacherId,
      });
      setCurrentReport(report);
    } catch (e) {
      console.error(e);
      showToast('error', 'Report Generation Failed');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDownloadSingleCSV = () => {
    if (!currentReport) return;
    reportService.exportReportToCSV(currentReport);
    showToast('success', 'CSV Downloaded', `Attendance report for ${currentReport.subjectCode} downloaded.`);
  };

  const handleDownloadAllSubjects = async () => {
    setIsBundleExporting(true);
    try {
      await reportService.exportAllSubjectsBundle(
        {
          month: selectedMonth,
          academicYear: selectedAcademicYear,
          departmentId: selectedDeptId,
          sectionId: selectedSectionId,
          teacherId: selectedTeacherId,
        },
        (current, total, subjectName) => {
          setBundleProgress(`Generating ${current}/${total}: ${subjectName}`);
        }
      );
      showToast('success', 'Bundle Generated', 'All subject CSV reports have been successfully generated.');
    } catch (e) {
      console.error(e);
      showToast('error', 'Export Failed');
    } finally {
      setIsBundleExporting(false);
      setBundleProgress('');
    }
  };

  const previewColumns: Column<any>[] = [
    {
      header: 'Student No.',
      accessorKey: 'studentNumber',
      sortable: true,
      cell: (row) => <span className="font-mono text-xs font-semibold">{row.studentNumber}</span>,
    },
    {
      header: 'Student Name',
      accessorKey: 'studentName',
      sortable: true,
      cell: (row) => <span className="font-semibold text-slate-900 text-xs">{row.studentName}</span>,
    },
    {
      header: 'College Working Days',
      accessorKey: 'collegeWorkingDays',
      cell: (row) => <span className="text-xs text-slate-500">{row.collegeWorkingDays} Days</span>,
    },
    {
      header: 'Subject Classes Conducted',
      accessorKey: 'subjectClassesConducted',
      cell: (row) => <span className="text-xs font-medium text-slate-800">{row.subjectClassesConducted}</span>,
    },
    {
      header: 'Classes Attended',
      accessorKey: 'subjectClassesAttended',
      cell: (row) => <span className="text-xs font-semibold text-emerald-700">{row.subjectClassesAttended}</span>,
    },
    {
      header: 'Attendance %',
      accessorKey: 'attendancePercentage',
      sortable: true,
      cell: (row) => (
        <span
          className={`font-bold text-xs ${
            row.shortageWarning ? 'text-rose-700' : 'text-emerald-700'
          }`}
        >
          {row.attendancePercentage}%
        </span>
      ),
    },
    {
      header: 'Shortage Warning',
      cell: (row) =>
        row.shortageWarning ? (
          <span className="inline-flex items-center gap-1 text-[11px] font-bold text-rose-700 bg-rose-50 px-2 py-0.5 rounded border border-rose-200">
            <AlertTriangle className="w-3 h-3 text-rose-600" /> Shortage
          </span>
        ) : (
          <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
            <CheckCircle className="w-3 h-3 text-emerald-600" /> Satisfactory
          </span>
        ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900 tracking-tight">CSV Attendance Reports & Exports</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Teacher &rarr; Section &rarr; Subject &rarr; Monthly/Semester CSV Export Engine
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <button
            onClick={handleDownloadSingleCSV}
            disabled={!currentReport}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 disabled:opacity-50 transition-colors shadow-2xs"
          >
            <Download className="w-4 h-4 text-slate-500" />
            Generate Subject CSV
          </button>
          <button
            onClick={handleDownloadAllSubjects}
            disabled={isBundleExporting}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-blue-600 rounded-lg hover:bg-blue-700 disabled:opacity-50 transition-colors shadow-xs"
          >
            <FolderArchive className="w-4 h-4" />
            {isBundleExporting ? bundleProgress || 'Exporting Bundle...' : 'Generate All Subject Reports'}
          </button>
        </div>
      </div>

      {/* Report Filter Selection Card */}
      <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-2xs">
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 mb-3">
          Report Parameters
        </h3>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3 text-xs">
          <div>
            <label className="block font-semibold text-slate-600 mb-1">Month</label>
            <input
              type="month"
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(e.target.value)}
              className="w-full px-2.5 py-1.5 border border-slate-200 rounded-lg font-medium"
            />
          </div>

          <div>
            <label className="block font-semibold text-slate-600 mb-1">Academic Year</label>
            <input
              type="text"
              value={selectedAcademicYear}
              onChange={(e) => setSelectedAcademicYear(e.target.value)}
              className="w-full px-2.5 py-1.5 border border-slate-200 rounded-lg font-medium"
            />
          </div>

          <div>
            <label className="block font-semibold text-slate-600 mb-1">Department</label>
            <select
              value={selectedDeptId}
              onChange={(e) => setSelectedDeptId(e.target.value)}
              className="w-full px-2.5 py-1.5 border border-slate-200 rounded-lg"
            >
              {departments.map((d) => (
                <option key={d.id} value={d.id}>{d.name}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block font-semibold text-slate-600 mb-1">Section</label>
            <select
              value={selectedSectionId}
              onChange={(e) => setSelectedSectionId(e.target.value)}
              className="w-full px-2.5 py-1.5 border border-slate-200 rounded-lg"
            >
              {sections.map((s) => (
                <option key={s.id} value={s.id}>{s.name}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block font-semibold text-slate-600 mb-1">Subject</label>
            <select
              value={selectedSubjectId}
              onChange={(e) => setSelectedSubjectId(e.target.value)}
              className="w-full px-2.5 py-1.5 border border-slate-200 rounded-lg"
            >
              {subjects.map((s) => (
                <option key={s.id} value={s.id}>{s.code} - {s.name}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block font-semibold text-slate-600 mb-1">Faculty</label>
            <select
              value={selectedTeacherId}
              onChange={(e) => setSelectedTeacherId(e.target.value)}
              className="w-full px-2.5 py-1.5 border border-slate-200 rounded-lg"
            >
              {teachers.map((t) => (
                <option key={t.id} value={t.id}>{t.name}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Monthly & Semester Summary Card */}
      {currentReport && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-2xs">
            <span className="text-[11px] font-semibold uppercase text-slate-400">Context Hierarchy</span>
            <p className="font-bold text-slate-900 text-sm mt-1">{currentReport.teacherName}</p>
            <p className="text-xs text-slate-600 mt-0.5">
              Section {currentReport.sectionName} &bull; {currentReport.subjectName} ({currentReport.subjectCode})
            </p>
          </div>

          <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-2xs">
            <span className="text-[11px] font-semibold uppercase text-slate-400">Working Days vs Classes</span>
            <div className="flex items-center justify-between mt-1">
              <div>
                <span className="text-xs text-slate-500 block">College Working Days</span>
                <span className="text-lg font-bold text-slate-900">{currentReport.collegeWorkingDays} Days</span>
              </div>
              <div className="text-right">
                <span className="text-xs text-slate-500 block">Subject Conducted</span>
                <span className="text-lg font-bold text-indigo-700">{currentReport.classesConducted} Classes</span>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-2xs">
            <span className="text-[11px] font-semibold uppercase text-slate-400">Class Average Turnout</span>
            <p className="text-2xl font-bold text-emerald-700 mt-1">{currentReport.averageAttendancePercentage}%</p>
            <p className="text-[11px] text-slate-500 mt-0.5">Calculated across {currentReport.rows.length} students</p>
          </div>
        </div>
      )}

      {/* Live CSV Preview Table */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-bold text-slate-900">
            Report Data Preview &bull; Ready for CSV Export
          </h3>
          <span className="text-xs text-slate-400">
            Downloads compliant RFC-4180 formatted CSV
          </span>
        </div>

        <DataTable
          data={currentReport?.rows || []}
          columns={previewColumns}
          rowKey={(r) => r.studentNumber}
          isLoading={isLoading}
          pageSize={10}
        />
      </div>
    </div>
  );
};
