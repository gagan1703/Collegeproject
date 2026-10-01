import React, { useState, useEffect } from 'react';
import { History, Eye, Edit3, CheckCircle2, XCircle, ShieldAlert } from 'lucide-react';
import {
  TeachingSession,
  Subject,
  Teacher,
  Section,
  Student,
  AttendanceRecord,
  AttendanceStatus,
} from '../../types';
import { attendanceService } from '../../services/attendanceService';
import { subjectService } from '../../services/subjectService';
import { teacherService } from '../../services/teacherService';
import { academicService } from '../../services/academicService';
import { studentService } from '../../services/studentService';
import { DataTable, Column } from '../../components/common/DataTable';
import { FilterBar, FilterConfig } from '../../components/common/FilterBar';
import { StatusBadge } from '../../components/common/StatusBadge';
import { Modal } from '../../components/common/Modal';
import { useToast } from '../../context/ToastContext';

interface SessionHistoryRow {
  session: TeachingSession;
  subjectName: string;
  subjectCode: string;
  teacherName: string;
  sectionNames: string;
  totalMarked: number;
  presentCount: number;
  turnoutPercentage: number;
}

export const AttendanceHistoryPage: React.FC = () => {
  const [historyRows, setHistoryRows] = useState<SessionHistoryRow[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [sections, setSections] = useState<Section[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Filters
  const [selectedSubjectId, setSelectedSubjectId] = useState('all');
  const [selectedTeacherId, setSelectedTeacherId] = useState('all');

  // Drilldown / Edit Modal
  const [selectedSession, setSelectedSession] = useState<TeachingSession | null>(null);
  const [sessionStudents, setSessionStudents] = useState<Student[]>([]);
  const [sessionRecords, setSessionRecords] = useState<AttendanceRecord[]>([]);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const { showToast } = useToast();

  useEffect(() => {
    loadHistory();
  }, []);

  const loadHistory = async () => {
    setIsLoading(true);
    try {
      const [sessions, subs, tchs, secs, allRecords] = await Promise.all([
        attendanceService.getSessions(),
        subjectService.getSubjects(),
        teacherService.getTeachers(),
        academicService.getSections(),
        attendanceService.getAttendanceRecords(),
      ]);

      setSubjects(subs);
      setTeachers(tchs);
      setSections(secs);

      const rows: SessionHistoryRow[] = sessions.map((sess) => {
        const sub = subs.find((s) => s.id === sess.subjectId);
        const tch = tchs.find((t) => t.id === sess.teacherId);
        const secNames = sess.sectionIds
          .map((id) => secs.find((sec) => sec.id === id)?.name || id)
          .join(', ');

        const relevantRecords = allRecords.filter((r) => r.teachingSessionId === sess.id);
        const totalMarked = relevantRecords.length;
        const presentCount = relevantRecords.filter((r) => r.status === 'present').length;
        const turnoutPercentage =
          totalMarked > 0 ? Math.round((presentCount / totalMarked) * 100) : 0;

        return {
          session: sess,
          subjectName: sub?.name || 'Unknown',
          subjectCode: sub?.code || 'N/A',
          teacherName: tch?.name || 'Unknown Faculty',
          sectionNames: secNames,
          totalMarked,
          presentCount,
          turnoutPercentage,
        };
      });

      setHistoryRows(rows);
    } catch (e) {
      console.error(e);
      showToast('error', 'Failed to load attendance logs');
    } finally {
      setIsLoading(false);
    }
  };

  const handleOpenDetails = async (session: TeachingSession) => {
    setSelectedSession(session);
    try {
      const [records, allStudents] = await Promise.all([
        attendanceService.getAttendanceRecords({ teachingSessionId: session.id }),
        studentService.getStudents(),
      ]);

      // If extra class, only show selected students; otherwise show students in section
      let targetStudents = allStudents.filter((s) => session.sectionIds.includes(s.sectionId));
      if (session.type === 'extra' && session.selectedStudentIds) {
        targetStudents = allStudents.filter((s) => session.selectedStudentIds?.includes(s.id));
      }

      setSessionStudents(targetStudents);
      setSessionRecords(records);
      setIsEditModalOpen(true);
    } catch (e) {
      console.error(e);
    }
  };

  const handleToggleStudentStatus = (studentId: string) => {
    setSessionRecords((prev) =>
      prev.map((rec) => {
        if (rec.studentId === studentId) {
          const nextStatus: AttendanceStatus = rec.status === 'present' ? 'absent' : 'present';
          return { ...rec, status: nextStatus };
        }
        return rec;
      })
    );
  };

  const handleSaveAuditEdit = async () => {
    if (!selectedSession) return;
    setIsSaving(true);
    try {
      // Save for each section in session
      for (const secId of selectedSession.sectionIds) {
        const recordsForSec = sessionRecords.filter((r) => r.sectionId === secId);
        if (recordsForSec.length > 0) {
          await attendanceService.saveSectionAttendance({
            teachingSessionId: selectedSession.id,
            sectionId: secId,
            records: recordsForSec.map((r) => ({ studentId: r.studentId, status: r.status })),
            markedBy: 'admin-audit-override',
          });
        }
      }
      showToast('success', 'Attendance Record Updated', 'Audit adjustment saved to storage.');
      setIsEditModalOpen(false);
      loadHistory();
    } catch (e) {
      console.error(e);
      showToast('error', 'Error', 'Failed to update attendance records');
    } finally {
      setIsSaving(false);
    }
  };

  const filteredRows = historyRows.filter((r) => {
    const matchSub = selectedSubjectId === 'all' || r.session.subjectId === selectedSubjectId;
    const matchTch = selectedTeacherId === 'all' || r.session.teacherId === selectedTeacherId;
    return matchSub && matchTch;
  });

  const filterConfigs: FilterConfig[] = [
    {
      id: 'subject',
      label: 'Subjects',
      value: selectedSubjectId,
      options: subjects.map((s) => ({ value: s.id, label: `${s.code} - ${s.name}` })),
      onChange: setSelectedSubjectId,
    },
    {
      id: 'teacher',
      label: 'Faculty',
      value: selectedTeacherId,
      options: teachers.map((t) => ({ value: t.id, label: t.name })),
      onChange: setSelectedTeacherId,
    },
  ];

  const columns: Column<SessionHistoryRow>[] = [
    {
      header: 'Session Date',
      sortable: true,
      cell: (row) => (
        <span className="font-mono text-xs font-semibold text-slate-800">
          {row.session.date}
        </span>
      ),
    },
    {
      header: 'Subject & Code',
      sortable: true,
      cell: (row) => (
        <div>
          <span className="font-semibold text-slate-900 block text-xs">{row.subjectName}</span>
          <span className="font-mono text-[11px] text-slate-400">{row.subjectCode}</span>
        </div>
      ),
    },
    {
      header: 'Cohort / Section',
      cell: (row) => (
        <span className="font-bold text-xs px-2 py-0.5 rounded bg-purple-50 text-purple-700 border border-purple-200">
          {row.sectionNames}
        </span>
      ),
    },
    {
      header: 'Faculty',
      accessorKey: 'teacherName',
      cell: (row) => <span className="text-xs text-slate-700">{row.teacherName}</span>,
    },
    {
      header: 'Type',
      cell: (row) => <StatusBadge status={row.session.type} />,
    },
    {
      header: 'Attendance Turnout',
      cell: (row) =>
        row.totalMarked > 0 ? (
          <div className="flex items-center gap-2">
            <div className="w-16 h-2 bg-rose-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-emerald-500"
                style={{ width: `${row.turnoutPercentage}%` }}
              />
            </div>
            <span className="font-semibold text-xs text-emerald-700">
              {row.presentCount}/{row.totalMarked} ({row.turnoutPercentage}%)
            </span>
          </div>
        ) : (
          <span className="text-xs text-slate-400 italic">Not recorded</span>
        ),
    },
    {
      header: 'Action',
      cell: (row) => (
        <button
          onClick={() => handleOpenDetails(row.session)}
          className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-blue-600 hover:text-blue-800 hover:bg-blue-50 rounded-md transition-colors"
        >
          <Eye className="w-3.5 h-3.5" />
          <span>Inspect / Edit</span>
        </button>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900 tracking-tight">Institutional Attendance Audit Log</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Historical log of all conducted teaching sessions with audit adjustment capabilities
          </p>
        </div>
      </div>

      <FilterBar
        filters={filterConfigs}
        onResetFilters={() => {
          setSelectedSubjectId('all');
          setSelectedTeacherId('all');
        }}
      />

      <DataTable
        data={filteredRows}
        columns={columns}
        rowKey={(r) => r.session.id}
        isLoading={isLoading}
        pageSize={8}
      />

      {/* Edit / Inspect Modal */}
      <Modal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        title="Session Attendance Audit"
        subtitle={selectedSession ? `Date: ${selectedSession.date} &bull; Type: ${selectedSession.type}` : ''}
        maxWidth="2xl"
      >
        <div className="space-y-4">
          <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 flex items-start gap-2.5 text-xs text-amber-900">
            <ShieldAlert className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
            <div>
              <span className="font-bold">Administrative Override:</span> Modifying past records will update analytical calculations and student shortage alerts immediately.
            </div>
          </div>

          <div className="border border-slate-200 rounded-xl overflow-hidden max-h-80 overflow-y-auto divide-y divide-slate-100">
            {sessionStudents.map((student) => {
              const record = sessionRecords.find((r) => r.studentId === student.id);
              const isPresent = record?.status === 'present';
              return (
                <div
                  key={student.id}
                  className="flex items-center justify-between px-4 py-2 text-xs hover:bg-slate-50"
                >
                  <div className="flex items-center gap-3">
                    <span className="font-mono text-slate-500 font-semibold">{student.studentNumber}</span>
                    <span className="font-medium text-slate-900">{student.name}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleToggleStudentStatus(student.id)}
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md font-semibold text-xs transition-colors ${
                        isPresent
                          ? 'bg-emerald-600 text-white'
                          : 'bg-rose-600 text-white'
                      }`}
                    >
                      {isPresent ? <CheckCircle2 className="w-3.5 h-3.5" /> : <XCircle className="w-3.5 h-3.5" />}
                      <span>{isPresent ? 'Present' : 'Absent'} (Click to Toggle)</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="flex justify-end gap-2.5 pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={() => setIsEditModalOpen(false)}
              className="px-4 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50"
            >
              Close
            </button>
            <button
              type="button"
              disabled={isSaving}
              onClick={handleSaveAuditEdit}
              className="px-4 py-2 text-xs font-semibold text-white bg-blue-600 rounded-lg hover:bg-blue-700 disabled:opacity-50 transition-colors shadow-xs"
            >
              {isSaving ? 'Saving...' : 'Save Audit Changes'}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
};
