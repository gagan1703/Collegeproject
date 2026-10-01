import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  CalendarCheck,
  Plus,
  Clock,
  MapPin,
  Users,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { attendanceService, TodayClassCardInfo } from '../../services/attendanceService';
import { subjectService } from '../../services/subjectService';
import { academicService } from '../../services/academicService';
import { studentService } from '../../services/studentService';
import { StatusBadge } from '../../components/common/StatusBadge';
import { Modal } from '../../components/common/Modal';
import { ExtraStudentPicker } from '../../components/attendance/ExtraStudentPicker';
import { useToast } from '../../context/ToastContext';
import { Subject, Section, Student } from '../../types';

export const TodayClassesPage: React.FC = () => {
  const { currentUser } = useAuth();
  const [classes, setClasses] = useState<TodayClassCardInfo[]>([]);
  const [teacherSubjects, setTeacherSubjects] = useState<Subject[]>([]);
  const [sections, setSections] = useState<Section[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Extra Class Modal
  const [isExtraModalOpen, setIsExtraModalOpen] = useState(false);
  const [extraForm, setExtraForm] = useState({
    subjectId: '',
    sectionId: '',
    date: '2026-09-11',
    startTime: '14:00',
    endTime: '15:00',
    room: 'Room 204',
    topic: 'Remedial / Revision Session',
    selectedStudentIds: [] as string[],
  });
  const [sectionStudents, setSectionStudents] = useState<Student[]>([]);

  const { showToast } = useToast();
  const navigate = useNavigate();
  const teacherId = currentUser?.teacherId || 'tch-001';

  useEffect(() => {
    loadClasses();
  }, [teacherId]);

  const loadClasses = async () => {
    setIsLoading(true);
    try {
      const [todayList, assignments, allSubjects, allSections] = await Promise.all([
        attendanceService.getTodayClassesForTeacher(teacherId, '2026-09-11'),
        subjectService.getAssignmentsByTeacher(teacherId),
        subjectService.getSubjects(),
        academicService.getSections(),
      ]);

      setClasses(todayList);
      setSections(allSections);

      const assignedSubjectIds = new Set(assignments.map((a) => a.subjectId));
      const subs = allSubjects.filter((s) => assignedSubjectIds.has(s.id));
      setTeacherSubjects(subs.length > 0 ? subs : allSubjects);

      if (subs.length > 0 && !extraForm.subjectId) {
        setExtraForm((prev) => ({
          ...prev,
          subjectId: subs[0].id,
          sectionId: allSections[0]?.id || '',
        }));
      }
    } catch (e) {
      console.error(e);
      showToast('error', 'Failed to load schedule');
    } finally {
      setIsLoading(false);
    }
  };

  const handleOpenExtraModal = async () => {
    setIsExtraModalOpen(true);
    const targetSec = extraForm.sectionId || sections[0]?.id;
    if (targetSec) {
      const stds = await studentService.getStudentsBySection(targetSec);
      setSectionStudents(stds);
      setExtraForm((prev) => ({ ...prev, selectedStudentIds: stds.map((s) => s.id) }));
    }
  };

  const handleSectionChange = async (sectionId: string) => {
    setExtraForm((prev) => ({ ...prev, sectionId }));
    const stds = await studentService.getStudentsBySection(sectionId);
    setSectionStudents(stds);
    setExtraForm((prev) => ({ ...prev, selectedStudentIds: stds.map((s) => s.id) }));
  };

  const handleCreateExtraSession = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!extraForm.subjectId || !extraForm.sectionId) {
      showToast('warning', 'Validation Error', 'Subject and section are required');
      return;
    }

    try {
      const session = await attendanceService.createSession({
        date: extraForm.date,
        subjectId: extraForm.subjectId,
        teacherId,
        sectionIds: [extraForm.sectionId],
        room: extraForm.room,
        startTime: extraForm.startTime,
        endTime: extraForm.endTime,
        type: 'extra',
        topic: extraForm.topic,
        selectedStudentIds: extraForm.selectedStudentIds,
      });

      showToast('success', 'Extra Session Scheduled', 'Extra class created. You can take attendance now.');
      setIsExtraModalOpen(false);
      navigate(`/teacher/take-attendance?sessionId=${session.id}&sectionId=${extraForm.sectionId}`);
    } catch (e) {
      console.error(e);
      showToast('error', 'Error', 'Failed to schedule extra class');
    }
  };

  const handleTakeAttendance = async (cls: TodayClassCardInfo) => {
    let targetSessionId = cls.sessionId;
    if (!targetSessionId) {
      const session = await attendanceService.ensureSessionForClass({
        date: cls.date,
        subjectId: cls.subjectId,
        teacherId: cls.teacherId,
        sectionId: cls.sectionId,
        room: cls.room,
        startTime: cls.startTime,
        endTime: cls.endTime,
      });
      targetSessionId = session.id;
    }
    navigate(`/teacher/take-attendance?sessionId=${targetSessionId}&sectionId=${cls.sectionId}`);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900 tracking-tight">Today's Teaching Schedule</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Conducted periods &bull; Friday, 11 September 2026
          </p>
        </div>
        <button
          onClick={handleOpenExtraModal}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 transition-colors shadow-xs"
        >
          <Plus className="w-4 h-4" />
          Schedule Extra Class
        </button>
      </div>

      {/* Classes list */}
      <div className="space-y-4">
        {classes.map((cls, idx) => {
          const isCompleted = cls.attendanceStatus === 'completed';
          return (
            <div
              key={`${cls.subjectId}-${cls.sectionId}-${idx}`}
              className="bg-white rounded-xl border border-slate-200 p-5 shadow-2xs hover:shadow-xs transition-shadow flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="space-y-1.5 flex-1">
                <div className="flex items-center gap-2">
                  <span className="font-bold text-xs px-2.5 py-0.5 rounded bg-purple-50 text-purple-700 border border-purple-200">
                    {cls.sectionName}
                  </span>
                  <StatusBadge status={cls.type} />
                  <StatusBadge
                    status={isCompleted ? 'Completed' : 'Pending'}
                    variant={isCompleted ? 'completed' : 'pending'}
                  />
                </div>
                <h3 className="text-base font-bold text-slate-900">{cls.subjectName}</h3>
                <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500 pt-1">
                  <span className="font-mono text-slate-600">{cls.subjectCode}</span>
                  <div className="flex items-center gap-1 text-slate-700">
                    <Clock className="w-3.5 h-3.5 text-slate-400" />
                    <span>{cls.startTime} - {cls.endTime}</span>
                  </div>
                  <div className="flex items-center gap-1 text-slate-700">
                    <MapPin className="w-3.5 h-3.5 text-slate-400" />
                    <span>{cls.room}</span>
                  </div>
                  <div className="flex items-center gap-1 text-slate-700">
                    <Users className="w-3.5 h-3.5 text-slate-400" />
                    <span>{cls.totalStudents} Students</span>
                  </div>
                </div>
              </div>

              <div className="shrink-0 flex items-center gap-3">
                {isCompleted && (
                  <div className="text-right text-xs">
                    <span className="text-slate-400 block">Recorded Turnout</span>
                    <span className="font-bold text-emerald-700">
                      {cls.presentCount}/{cls.totalStudents} Present
                    </span>
                  </div>
                )}

                <button
                  onClick={() => handleTakeAttendance(cls)}
                  className={`inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-semibold rounded-lg transition-colors shadow-xs ${
                    isCompleted
                      ? 'text-slate-700 bg-slate-100 hover:bg-slate-200'
                      : 'text-white bg-blue-600 hover:bg-blue-700'
                  }`}
                >
                  <CheckCircle2 className="w-4 h-4" />
                  {isCompleted ? 'Review Attendance' : 'Take Attendance'}
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Schedule Extra Class Modal */}
      <Modal
        isOpen={isExtraModalOpen}
        onClose={() => setIsExtraModalOpen(false)}
        title="Schedule Extra Class Session"
        subtitle="Extra classes hold temporary session-level student selections without creating permanent sections"
        maxWidth="xl"
      >
        <form onSubmit={handleCreateExtraSession} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Subject *
              </label>
              <select
                value={extraForm.subjectId}
                onChange={(e) => setExtraForm({ ...extraForm, subjectId: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
              >
                {teacherSubjects.map((s) => (
                  <option key={s.id} value={s.id}>{s.code} - {s.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Target Section *
              </label>
              <select
                value={extraForm.sectionId}
                onChange={(e) => handleSectionChange(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
              >
                {sections.map((s) => (
                  <option key={s.id} value={s.id}>{s.name}</option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Topic / Purpose of Extra Session
            </label>
            <input
              type="text"
              value={extraForm.topic}
              onChange={(e) => setExtraForm({ ...extraForm, topic: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
            />
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Date</label>
              <input
                type="date"
                value={extraForm.date}
                onChange={(e) => setExtraForm({ ...extraForm, date: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Time Range</label>
              <input
                type="text"
                value={extraForm.startTime}
                onChange={(e) => setExtraForm({ ...extraForm, startTime: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
                placeholder="14:00"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Room</label>
              <input
                type="text"
                value={extraForm.room}
                onChange={(e) => setExtraForm({ ...extraForm, room: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
              />
            </div>
          </div>

          {/* Session-level student selection */}
          <ExtraStudentPicker
            availableStudents={sectionStudents}
            selectedStudentIds={extraForm.selectedStudentIds}
            onChange={(ids) => setExtraForm({ ...extraForm, selectedStudentIds: ids })}
          />

          <div className="flex justify-end gap-2.5 pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={() => setIsExtraModalOpen(false)}
              className="px-4 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-xs font-semibold text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 transition-colors shadow-xs"
            >
              Create Session & Take Attendance
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
