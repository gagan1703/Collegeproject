import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate, Link } from 'react-router-dom';
import {
  CheckCircle2,
  Save,
  ArrowRight,
  RotateCcw,
  Calendar,
  Clock,
  MapPin,
  CheckCheck,
  XCircle,
  AlertCircle,
  Users,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { attendanceService } from '../../services/attendanceService';
import { subjectService } from '../../services/subjectService';
import { academicService } from '../../services/academicService';
import { studentService } from '../../services/studentService';
import {
  TeachingSession,
  Subject,
  Section,
  Student,
  AttendanceStatus,
} from '../../types';
import { AttendanceStats } from '../../components/attendance/AttendanceStats';
import { AttendanceRow } from '../../components/attendance/AttendanceRow';
import { StatusBadge } from '../../components/common/StatusBadge';
import { LoadingState } from '../../components/common/LoadingState';
import { useToast } from '../../context/ToastContext';

export const TakeAttendancePage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const sessionId = searchParams.get('sessionId');
  const sectionId = searchParams.get('sectionId');

  const { currentUser } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  // Data states
  const [session, setSession] = useState<TeachingSession | null>(null);
  const [subject, setSubject] = useState<Subject | null>(null);
  const [section, setSection] = useState<Section | null>(null);
  const [students, setStudents] = useState<Student[]>([]);
  const [attendanceMap, setAttendanceMap] = useState<Record<string, AttendanceStatus>>({});
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isAlreadySubmitted, setIsAlreadySubmitted] = useState(false);

  // Multi-section chaining state
  const [nextSectionInfo, setNextSectionInfo] = useState<{
    nextSectionId: string;
    nextSectionName: string;
  } | null>(null);
  const [savedSuccessMessage, setSavedSuccessMessage] = useState<string | null>(null);

  useEffect(() => {
    if (sessionId && sectionId) {
      loadAttendanceData(sessionId, sectionId);
    } else {
      setIsLoading(false);
    }
  }, [sessionId, sectionId]);

  const loadAttendanceData = async (sessId: string, secId: string) => {
    setIsLoading(true);
    setSavedSuccessMessage(null);
    try {
      const [sess, sec, existingRecords, nextSec] = await Promise.all([
        attendanceService.getSessionById(sessId),
        academicService.getSectionById(secId),
        attendanceService.getAttendanceRecords({
          teachingSessionId: sessId,
          sectionId: secId,
        }),
        attendanceService.getNextSectionInSession(sessId, secId),
      ]);

      if (!sess) {
        showToast('error', 'Session Not Found');
        setIsLoading(false);
        return;
      }

      setSession(sess);
      setSection(sec || null);
      setNextSectionInfo(nextSec);

      const sub = await subjectService.getSubjectById(sess.subjectId);
      setSubject(sub || null);

      // Load enrolled students
      let enrolledStudents = await studentService.getStudentsBySection(secId);
      // If extra class with specific student selection, filter down
      if (sess.type === 'extra' && sess.selectedStudentIds) {
        enrolledStudents = enrolledStudents.filter((s) =>
          sess.selectedStudentIds?.includes(s.id)
        );
      }

      setStudents(enrolledStudents);

      // Populate attendance map
      const initialMap: Record<string, AttendanceStatus> = {};
      if (existingRecords.length > 0) {
        setIsAlreadySubmitted(true);
        existingRecords.forEach((r) => {
          initialMap[r.studentId] = r.status;
        });
      } else {
        setIsAlreadySubmitted(false);
        // Default all to Present
        enrolledStudents.forEach((s) => {
          initialMap[s.id] = 'present';
        });
      }
      setAttendanceMap(initialMap);
    } catch (e) {
      console.error(e);
      showToast('error', 'Failed to load session');
    } finally {
      setIsLoading(false);
    }
  };

  const handleToggleStudent = (studentId: string, status: AttendanceStatus) => {
    setAttendanceMap((prev) => ({
      ...prev,
      [studentId]: status,
    }));
  };

  const handleMarkAll = (status: AttendanceStatus) => {
    const updated: Record<string, AttendanceStatus> = {};
    students.forEach((s) => {
      updated[s.id] = status;
    });
    setAttendanceMap(updated);
    showToast('info', `Marked All ${status === 'present' ? 'Present' : 'Absent'}`);
  };

  const handleSaveAttendance = async () => {
    if (!session || !sectionId) return;
    setIsSaving(true);
    try {
      const recordsToSave = students.map((s) => ({
        studentId: s.id,
        status: attendanceMap[s.id] || 'present',
      }));

      await attendanceService.saveSectionAttendance({
        teachingSessionId: session.id,
        sectionId,
        records: recordsToSave,
        markedBy: currentUser?.teacherId || 'tch-001',
      });

      setIsAlreadySubmitted(true);
      setSavedSuccessMessage(`Attendance saved successfully for ${section?.name || sectionId}.`);
      showToast('success', 'Attendance Saved', `Saved ${recordsToSave.length} records immediately.`);
    } catch (e) {
      console.error(e);
      showToast('error', 'Error', 'Failed to save attendance');
    } finally {
      setIsSaving(false);
    }
  };

  const handleGoToNextSection = () => {
    if (!session || !nextSectionInfo) return;
    navigate(
      `/teacher/take-attendance?sessionId=${session.id}&sectionId=${nextSectionInfo.nextSectionId}`
    );
  };

  // Calculations for stats
  const totalCount = students.length;
  const presentCount = students.filter((s) => attendanceMap[s.id] === 'present').length;
  const absentCount = totalCount - presentCount;

  if (isLoading) {
    return <LoadingState message="Loading attendance sheet & student cohort..." rows={10} />;
  }

  if (!sessionId || !sectionId || !session) {
    return (
      <div className="bg-white rounded-xl border border-slate-200 p-12 text-center text-slate-500 max-w-lg mx-auto">
        <AlertCircle className="w-10 h-10 mx-auto mb-3 text-amber-500" />
        <h3 className="text-base font-bold text-slate-900 mb-1">No Active Session Selected</h3>
        <p className="text-xs text-slate-500 mb-6">
          Please select a scheduled period from Today's Classes to begin recording student attendance.
        </p>
        <Link
          to="/teacher/today-classes"
          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-blue-600 rounded-lg hover:bg-blue-700"
        >
          View Today's Classes
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Session Header Card */}
      <div className="bg-white rounded-2xl border border-slate-200/90 p-6 shadow-2xs">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="font-bold text-xs px-2.5 py-0.5 rounded bg-purple-50 text-purple-700 border border-purple-200">
                {section?.name || sectionId}
              </span>
              <StatusBadge status={session.type} />
              {isAlreadySubmitted && (
                <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded border border-emerald-200">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> Already Saved
                </span>
              )}
            </div>
            <h2 className="text-xl font-bold text-slate-900 tracking-tight">{subject?.name}</h2>
            <p className="text-xs text-slate-500 font-mono">
              Code: {subject?.code} &bull; Date: {session.date}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 text-xs text-slate-600 bg-slate-50 px-4 py-3 rounded-xl border border-slate-100">
            <div className="flex items-center gap-1.5">
              <Calendar className="w-4 h-4 text-slate-400" />
              <span>{session.date}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Clock className="w-4 h-4 text-slate-400" />
              <span>{session.startTime || '09:00'} - {session.endTime || '10:00'}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <MapPin className="w-4 h-4 text-slate-400" />
              <span>{session.room || 'Room 204'}</span>
            </div>
          </div>
        </div>

        {/* Multi-Section Success Chaining Notification */}
        {savedSuccessMessage && (
          <div className="mt-4 p-4 rounded-xl bg-emerald-50 border border-emerald-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 animate-fade-in">
            <div className="flex items-center gap-2.5 text-xs text-emerald-900 font-semibold">
              <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
              <span>{savedSuccessMessage}</span>
            </div>
            {nextSectionInfo ? (
              <button
                type="button"
                onClick={handleGoToNextSection}
                className="inline-flex items-center gap-2 px-4 py-2 text-xs font-bold text-white bg-emerald-700 hover:bg-emerald-800 rounded-lg shadow-xs transition-all shrink-0"
              >
                <span>Next Section: {nextSectionInfo.nextSectionName}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <Link
                to="/teacher/today-classes"
                className="text-xs font-semibold text-emerald-800 hover:text-emerald-950 underline"
              >
                Return to Today's Classes
              </Link>
            )}
          </div>
        )}
      </div>

      {/* Live Turnout & Stats Counters */}
      <AttendanceStats total={totalCount} present={presentCount} absent={absentCount} />

      {/* Action Bar (Mark All + Save) */}
      <div className="bg-white rounded-xl border border-slate-200/80 p-4 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => handleMarkAll('present')}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 rounded-lg transition-colors"
          >
            <CheckCheck className="w-4 h-4" />
            Mark All Present
          </button>
          <button
            type="button"
            onClick={() => handleMarkAll('absent')}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200 rounded-lg transition-colors"
          >
            <XCircle className="w-4 h-4" />
            Mark All Absent
          </button>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            disabled={isSaving || totalCount === 0}
            onClick={handleSaveAttendance}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-2 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-50 rounded-lg transition-all shadow-xs"
          >
            <Save className="w-4 h-4" />
            {isSaving ? 'Saving...' : isAlreadySubmitted ? 'Update Attendance' : 'Save Attendance'}
          </button>
        </div>
      </div>

      {/* Student Attendance Roster Table */}
      {totalCount === 0 ? (
        <div className="bg-white rounded-xl border border-slate-200 p-8 text-center text-slate-500">
          <Users className="w-8 h-8 mx-auto mb-2 text-slate-400" />
          <p className="font-semibold text-sm text-slate-800">No students enrolled in this section</p>
          <p className="text-xs text-slate-400 mt-1">Please check with administration to enroll student cohort.</p>
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-slate-200/80 shadow-2xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50/80 border-b border-slate-200 text-xs font-semibold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-5 py-3 w-12 text-center">#</th>
                  <th className="px-5 py-3">Student Number</th>
                  <th className="px-5 py-3">Student Name</th>
                  <th className="px-5 py-3 text-right">Attendance Status</th>
                </tr>
              </thead>
              <tbody>
                {students.map((student, idx) => (
                  <AttendanceRow
                    key={student.id}
                    index={idx}
                    studentNumber={student.studentNumber}
                    studentName={student.name}
                    status={attendanceMap[student.id] || 'present'}
                    onToggle={(newStatus) => handleToggleStudent(student.id, newStatus)}
                    disabled={isSaving}
                  />
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Floating Sticky Bottom Bar for Mobile/Tablet convenience */}
      <div className="sticky bottom-4 z-20 bg-white/95 backdrop-blur-md border border-slate-200 rounded-xl p-3.5 shadow-lg flex items-center justify-between">
        <div className="flex items-center gap-3 text-xs">
          <span className="font-semibold text-slate-700">Live Count:</span>
          <span className="text-emerald-700 font-bold">{presentCount} Present</span>
          <span className="text-rose-700 font-bold">{absentCount} Absent</span>
        </div>
        <button
          type="button"
          disabled={isSaving || totalCount === 0}
          onClick={handleSaveAttendance}
          className="inline-flex items-center gap-1.5 px-5 py-2 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-50 rounded-lg shadow-xs transition-all"
        >
          <Save className="w-4 h-4" />
          {isSaving ? 'Saving...' : 'Save Attendance'}
        </button>
      </div>
    </div>
  );
};
