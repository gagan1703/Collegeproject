import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  Building2,
  GraduationCap,
  CalendarDays,
  Grid3X3,
  BookOpen,
  UserCheck,
  Users,
  Briefcase,
  Clock,
  Eye,
  History,
  BarChart3,
  FileSpreadsheet,
  Settings,
  CalendarCheck,
  ClipboardList,
  CheckCircle2,
  X,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ isOpen, onClose }) => {
  const { role } = useAuth();

  const adminNav = [
    {
      group: 'Overview',
      items: [
        { label: 'Dashboard', to: '/admin/dashboard', icon: LayoutDashboard },
      ],
    },
    {
      group: 'Academic',
      items: [
        { label: 'Departments', to: '/admin/departments', icon: Building2 },
        { label: 'Courses', to: '/admin/courses', icon: GraduationCap },
        { label: 'Semesters', to: '/admin/semesters', icon: CalendarDays },
        { label: 'Sections', to: '/admin/sections', icon: Grid3X3 },
        { label: 'Subjects', to: '/admin/subjects', icon: BookOpen },
        { label: 'Subject Assignments', to: '/admin/subject-assignments', icon: UserCheck },
      ],
    },
    {
      group: 'People',
      items: [
        { label: 'Students', to: '/admin/students', icon: Users },
        { label: 'Teachers', to: '/admin/teachers', icon: Briefcase },
      ],
    },
    {
      group: 'Schedule',
      items: [
        { label: 'Timetable', to: '/admin/timetable', icon: Clock },
      ],
    },
    {
      group: 'Attendance',
      items: [
        { label: 'Live Monitoring', to: '/admin/attendance-monitoring', icon: Eye },
        { label: 'Attendance History', to: '/admin/attendance-history', icon: History },
        { label: 'Attendance Analytics', to: '/admin/attendance-analytics', icon: BarChart3 },
      ],
    },
    {
      group: 'Reports & Config',
      items: [
        { label: 'CSV Reports', to: '/admin/reports', icon: FileSpreadsheet },
        { label: 'Settings', to: '/admin/settings', icon: Settings },
      ],
    },
  ];

  const teacherNav = [
    {
      group: 'Teacher Portal',
      items: [
        { label: 'Dashboard', to: '/teacher/dashboard', icon: LayoutDashboard },
        { label: "Today's Classes", to: '/teacher/today-classes', icon: CalendarCheck },
        { label: 'Take Attendance', to: '/teacher/take-attendance', icon: CheckCircle2 },
        { label: 'Attendance History', to: '/teacher/history', icon: History },
        { label: 'My Subjects', to: '/teacher/my-subjects', icon: BookOpen },
        { label: 'My Sections', to: '/teacher/my-sections', icon: ClipboardList },
      ],
    },
  ];

  const navSections = role === 'admin' ? adminNav : teacherNav;

  return (
    <>
      {/* Mobile backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-900/50 backdrop-blur-xs lg:hidden"
          onClick={onClose}
        />
      )}

      {/* Sidebar container */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 w-64 bg-slate-900 text-slate-300 flex flex-col transition-transform duration-200 ease-in-out lg:static lg:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Brand Header */}
        <div className="h-16 flex items-center justify-between px-5 border-b border-slate-800 bg-slate-950/40">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-blue-600 text-white flex items-center justify-center font-bold text-sm tracking-wider shadow-sm">
              AI
            </div>
            <div>
              <span className="text-sm font-bold text-white tracking-wide">AITS Portal</span>
              <span className="block text-[10px] text-blue-400 font-medium">Attendance ERP v1.0</span>
            </div>
          </div>
          <button
            onClick={onClose}
            className="lg:hidden p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation list */}
        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-6">
          {navSections.map((sec, secIdx) => (
            <div key={secIdx}>
              <h4 className="px-3 text-[11px] font-semibold tracking-wider text-slate-400 uppercase mb-2">
                {sec.group}
              </h4>
              <div className="space-y-1">
                {sec.items.map((item) => {
                  const Icon = item.icon;
                  return (
                    <NavLink
                      key={item.to}
                      to={item.to}
                      onClick={() => {
                        if (window.innerWidth < 1024) onClose();
                      }}
                      className={({ isActive }) =>
                        `flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-medium transition-all ${
                          isActive
                            ? 'bg-blue-600 text-white shadow-xs font-semibold'
                            : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800/60'
                        }`
                      }
                    >
                      <Icon className="w-4 h-4 shrink-0" />
                      <span>{item.label}</span>
                    </NavLink>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        {/* Footer info */}
        <div className="p-4 border-t border-slate-800 text-[11px] text-slate-400 bg-slate-950/30">
          <div className="flex items-center justify-between">
            <span>Academic Year</span>
            <span className="font-semibold text-slate-300">2026-2027</span>
          </div>
          <div className="flex items-center justify-between mt-1">
            <span>System Mode</span>
            <span className="font-semibold capitalize text-blue-400">{role} Mode</span>
          </div>
        </div>
      </aside>
    </>
  );
};
