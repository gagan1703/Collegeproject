import React, { useState, useEffect } from 'react';
import { Eye, History, Calendar, CheckCircle2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { attendanceService } from '../../services/attendanceService';
import { subjectService } from '../../services/subjectService';
import { academicService } from '../../services/academicService';
import { studentService } from '../../services/studentService';
import { DataTable, Column } from '../../components/common/DataTable';
import { FilterBar, FilterConfig } from '../../components/common/FilterBar';
import { StatusBadge } from '../../components/common/StatusBadge';
import { Modal } from '../../components/common/Modal';
import { TeachingSession, Subject, Section, Student, AttendanceRecord } from '../../types';

interface TeacherHistoryRow {
  session: TeachingSession;
  subjectName: string;
  subjectCode: string;
  sectionNames: string;
  totalMarked: number;
  presentCount: number;
  percentage: number;
}

export const TeacherHistoryPage: React.FC = () => {
  const { currentUser } = useAuth();
  const [rows, setRows] = useState<TeacherHistoryRow[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedSubjectId, setSelectedSubjectId] = useState('all');

  // Modal
  const [selectedSession, setSelectedSession] = useState<TeachingSession | null>(null);
  const [sessionStudents, setSessionStudents] = useState<Student[]>([]);
  const [sessionRecords, setSessionRecords] = useState<AttendanceRecord[]>([]);

  const teacherId = currentUser?.teacherId || 'tch-001';

  useEffect(() => {
    loadHistory();
  }, [teacherId]);

  const loadHistory = async () => {
    setIsLoading(true);
    try {
      const [sessions, subs, secs, allRecords] = await Promise.all([
        attendanceService.getSessions({ teacherId }),
        subjectService.getSubjects(),
        academicService.getSections(),
        attendanceService.getAttendanceRecords(),
      ]);

      setSubjects(subs);

      const mapped: TeacherHistoryRow[] = sessions.map((sess) => {
        const sub = subs.find((s) => s.id === sess.subjectId);
        const secNames = sess.sectionIds
          .map((id) => secs.find((sec) => sec.id === id)?.name || id)
          .join(', ');

        const records = allRecords.filter((r) => r.teachingSessionId === sess.id);
        const totalMarked = records.length;
        const presentCount = records.filter((r) => r.status === 'present').length;
        const percentage = totalMarked > 0 ? Math.round((presentCount / totalMarked) * 100) : 0;

        return {
          session: sess,
          subjectName: sub?.name || 'Unknown',
          subjectCode: sub?.code || 'N/A',
          sectionNames: secNames,
          totalMarked,
          presentCount,
          percentage,
        };
      });

      setRows(mapped);
    } catch (e) {
      console.error(e);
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

      let targetStudents = allStudents.filter((s) => session.sectionIds.includes(s.sectionId));
      if (session.type === 'extra' && session.selectedStudentIds) {
        targetStudents = allStudents.filter((s) => session.selectedStudentIds?.includes(s.id));
      }

      setSessionStudents(targetStudents);
      setSessionRecords(records);
    } catch (e) {
      console.error(e);
    }
  };

  const filteredRows = rows.filter(
    (r) => selectedSubjectId === 'all' || r.session.subjectId === selectedSubjectId
  );

  const filterConfigs: FilterConfig[] = [
    {
      id: 'subject',
      label: 'Subjects',
      value: selectedSubjectId,
      options: subjects.map((s) => ({ value: s.id, label: `${s.code} - ${s.name}` })),
      onChange: setSelectedSubjectId,
    },
  ];

  const columns: Column<TeacherHistoryRow>[] = [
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
      header: 'Subject',
      sortable: true,
      cell: (row) => (
        <div>
          <span className="font-semibold text-slate-900 block text-xs">{row.subjectName}</span>
          <span className="font-mono text-[11px] text-slate-400">{row.subjectCode}</span>
        </div>
      ),
    },
    {
      header: 'Section',
      cell: (row) => (
        <span className="font-bold text-xs px-2 py-0.5 rounded bg-purple-50 text-purple-700 border border-purple-200">
          {row.sectionNames}
        </span>
      ),
    },
    {
      header: 'Type',
      cell: (row) => <StatusBadge status={row.session.type} />,
    },
    {
      header: 'Topic / Syllabus Covered',
      cell: (row) => (
        <span className="text-xs text-slate-600 line-clamp-1">
          {row.session.topic || 'General Lecture'}
        </span>
      ),
    },
    {
      header: 'Attendance Turnout',
      cell: (row) =>
        row.totalMarked > 0 ? (
          <div className="flex items-center gap-2">
            <div className="w-16 h-2 bg-rose-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-emerald-500"
                style={{ width: `${row.percentage}%` }}
              />
            </div>
            <span className="font-semibold text-xs text-emerald-700">
              {row.presentCount}/{row.totalMarked} ({row.percentage}%)
            </span>
          </div>
        ) : (
          <span className="text-xs text-slate-400 italic">No attendance</span>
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
          <span>Details</span>
        </button>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-slate-900 tracking-tight">My Teaching Attendance History</h2>
        <p className="text-xs text-slate-500 mt-0.5">
          Archived record of all lectures, extra classes and attendance submissions conducted by you
        </p>
      </div>

      <FilterBar
        filters={filterConfigs}
        onResetFilters={() => setSelectedSubjectId('all')}
      />

      <DataTable
        data={filteredRows}
        columns={columns}
        rowKey={(r) => r.session.id}
        isLoading={isLoading}
        pageSize={8}
      />

      {/* Details Modal */}
      <Modal
        isOpen={Boolean(selectedSession)}
        onClose={() => setSelectedSession(null)}
        title="Session Attendance Detail"
        subtitle={selectedSession ? `Date: ${selectedSession.date} &bull; Room: ${selectedSession.room}` : ''}
      >
        <div className="space-y-4">
          <div className="border border-slate-200 rounded-xl overflow-hidden max-h-80 overflow-y-auto divide-y divide-slate-100">
            {sessionStudents.map((student) => {
              const record = sessionRecords.find((r) => r.studentId === student.id);
              const isPresent = record?.status === 'present';
              return (
                <div
                  key={student.id}
                  className="flex items-center justify-between px-4 py-2.5 text-xs hover:bg-slate-50"
                >
                  <div className="flex items-center gap-2.5">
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

          <div className="flex justify-end pt-2">
            <button
              onClick={() => setSelectedSession(null)}
              className="px-4 py-2 text-xs font-semibold text-slate-700 bg-slate-100 rounded-lg hover:bg-slate-200"
            >
              Close
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
};
