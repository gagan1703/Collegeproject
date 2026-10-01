import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  CalendarCheck,
  CheckCircle2,
  Clock,
  BookOpen,
  Users,
  ArrowRight,
  Plus,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { attendanceService, TodayClassCardInfo } from '../../services/attendanceService';
import { subjectService } from '../../services/subjectService';
import { StatCard } from '../../components/common/StatCard';
import { StatusBadge } from '../../components/common/StatusBadge';
import { LoadingState } from '../../components/common/LoadingState';

export const TeacherDashboard: React.FC = () => {
  const { currentUser } = useAuth();
  const [todayClasses, setTodayClasses] = useState<TodayClassCardInfo[]>([]);
  const [assignedSubjectsCount, setAssignedSubjectsCount] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const navigate = useNavigate();

  const teacherId = currentUser?.teacherId || 'tch-001';

  useEffect(() => {
    loadTeacherData();
  }, [teacherId]);

  const loadTeacherData = async () => {
    setIsLoading(true);
    try {
      const [classes, assignments] = await Promise.all([
        attendanceService.getTodayClassesForTeacher(teacherId, '2026-09-11'),
        subjectService.getAssignmentsByTeacher(teacherId),
      ]);

      setTodayClasses(classes);
      // Unique subjects
      const uniqueSubs = new Set(assignments.map((a) => a.subjectId));
      setAssignedSubjectsCount(uniqueSubs.size);
    } catch (e) {
      console.error(e);
    } finally {
      setIsLoading(false);
    }
  };

  const completedCount = todayClasses.filter((c) => c.attendanceStatus === 'completed').length;
  const pendingCount = todayClasses.filter((c) => c.attendanceStatus === 'pending').length;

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

  if (isLoading) {
    return <LoadingState message="Loading teacher dashboard & schedule..." rows={6} />;
  }

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-gradient-to-r from-blue-900 to-indigo-900 rounded-2xl p-6 text-white shadow-xs">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-blue-300">
            Faculty Teaching Portal
          </span>
          <h2 className="text-xl font-bold mt-1">Welcome back, {currentUser?.name || 'Faculty'}</h2>
          <p className="text-xs text-blue-200 mt-0.5">
            Friday, 11 September 2026 &bull; {pendingCount} attendance submissions pending today
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <Link
            to="/teacher/today-classes"
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-500 rounded-xl transition-colors shadow-xs"
          >
            <CalendarCheck className="w-4 h-4" />
            Today's Schedule
          </Link>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Today's Classes"
          value={todayClasses.length}
          subtitle="Periods scheduled for today"
          icon={CalendarCheck}
          color="blue"
        />
        <StatCard
          title="Attendance Completed"
          value={completedCount}
          subtitle="Submitted to database"
          icon={CheckCircle2}
          color="emerald"
        />
        <StatCard
          title="Attendance Pending"
          value={pendingCount}
          subtitle="Action required"
          icon={Clock}
          color={pendingCount > 0 ? 'amber' : 'emerald'}
        />
        <StatCard
          title="My Teaching Subjects"
          value={assignedSubjectsCount}
          subtitle="Active curriculum assignments"
          icon={BookOpen}
          color="indigo"
        />
      </div>

      {/* Today's Classes Section with Live Cards */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-sm font-bold text-slate-900 tracking-tight">Today's Class Schedule</h3>
            <p className="text-xs text-slate-500">
              Click 'Take Attendance' to record student attendance for the teaching session
            </p>
          </div>
          <Link
            to="/teacher/today-classes"
            className="text-xs font-semibold text-blue-600 hover:text-blue-700 inline-flex items-center gap-1"
          >
            <span>View All</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {todayClasses.length === 0 ? (
          <div className="bg-white rounded-xl border border-slate-200 p-8 text-center text-slate-500">
            <CalendarCheck className="w-8 h-8 mx-auto mb-2 text-slate-400" />
            <p className="font-semibold text-sm text-slate-700">No classes scheduled for today</p>
            <p className="text-xs text-slate-400 mt-1">Enjoy your prep day or schedule an extra class session.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {todayClasses.map((cls, idx) => {
              const isCompleted = cls.attendanceStatus === 'completed';
              return (
                <div
                  key={`${cls.subjectId}-${cls.sectionId}-${idx}`}
                  className="bg-white rounded-xl border border-slate-200/90 p-5 shadow-2xs hover:shadow-xs transition-all flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <span className="font-bold text-xs px-2.5 py-0.5 rounded bg-purple-50 text-purple-700 border border-purple-200">
                        {cls.sectionName}
                      </span>
                      <StatusBadge
                        status={isCompleted ? 'Completed' : 'Pending'}
                        variant={isCompleted ? 'completed' : 'pending'}
                      />
                    </div>

                    <h4 className="font-bold text-slate-900 text-base mb-1">{cls.subjectName}</h4>
                    <p className="font-mono text-xs text-slate-400 mb-4">{cls.subjectCode}</p>

                    <div className="space-y-1.5 text-xs text-slate-600 bg-slate-50 p-3 rounded-lg border border-slate-100 mb-4">
                      <div className="flex items-center justify-between">
                        <span className="text-slate-400 font-medium">Session Time:</span>
                        <span className="font-semibold font-mono text-slate-800">
                          {cls.startTime} - {cls.endTime}
                        </span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-slate-400 font-medium">Venue:</span>
                        <span className="font-semibold text-slate-800">{cls.room}</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-slate-400 font-medium">Type:</span>
                        <span className="font-semibold capitalize text-indigo-700">{cls.type} Session</span>
                      </div>
                    </div>
                  </div>

                  {/* Card Action Button */}
                  <div>
                    {isCompleted ? (
                      <div className="space-y-2">
                        <div className="flex items-center justify-between text-xs text-slate-600 px-1">
                          <span>Recorded Turnout:</span>
                          <span className="font-bold text-emerald-700">
                            {cls.presentCount}/{cls.totalStudents} Present
                          </span>
                        </div>
                        <button
                          onClick={() => handleTakeAttendance(cls)}
                          className="w-full py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200/80 rounded-lg transition-colors"
                        >
                          Review / Edit Attendance
                        </button>
                      </div>
                    ) : (
                      <button
                        onClick={() => handleTakeAttendance(cls)}
                        className="w-full py-2.5 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors shadow-xs flex items-center justify-center gap-1.5"
                      >
                        <CheckCircle2 className="w-4 h-4" />
                        Take Attendance
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
