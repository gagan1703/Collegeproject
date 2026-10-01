import React, { useState, useEffect } from 'react';
import { Plus, Trash2, Clock, MapPin, User, BookOpen, AlertCircle } from 'lucide-react';
import {
  TimetableSlot,
  DayOfWeek,
  Subject,
  Teacher,
  Section,
} from '../../types';
import { timetableService } from '../../services/timetableService';
import { subjectService } from '../../services/subjectService';
import { teacherService } from '../../services/teacherService';
import { academicService } from '../../services/academicService';
import { FilterBar, FilterConfig } from '../../components/common/FilterBar';
import { Modal } from '../../components/common/Modal';
import { ConfirmDialog } from '../../components/common/ConfirmDialog';
import { useToast } from '../../context/ToastContext';

const DAYS: DayOfWeek[] = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

export const TimetablePage: React.FC = () => {
  const [slots, setSlots] = useState<TimetableSlot[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [sections, setSections] = useState<Section[]>([]);
  const [selectedDay, setSelectedDay] = useState<DayOfWeek>('Friday');
  const [isLoading, setIsLoading] = useState(true);

  // Filters
  const [selectedSectionId, setSelectedSectionId] = useState('all');
  const [selectedTeacherId, setSelectedTeacherId] = useState('all');

  // Modal
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({
    day: 'Friday' as DayOfWeek,
    subjectId: '',
    teacherId: '',
    sectionId: '',
    startTime: '09:00',
    endTime: '10:00',
    room: 'Room 204',
  });

  const [deletingId, setDeletingId] = useState<string | null>(null);
  const { showToast } = useToast();

  useEffect(() => {
    loadAllData();
  }, []);

  const loadAllData = async () => {
    setIsLoading(true);
    try {
      const [allSlots, subs, tchs, secs] = await Promise.all([
        timetableService.getTimetableSlots(),
        subjectService.getSubjects(),
        teacherService.getTeachers(),
        academicService.getSections(),
      ]);

      setSlots(allSlots);
      setSubjects(subs);
      setTeachers(tchs);
      setSections(secs);

      if (subs.length > 0 && !formData.subjectId) {
        setFormData((prev) => ({
          ...prev,
          subjectId: subs[0].id,
          teacherId: tchs[0]?.id || '',
          sectionId: secs[0]?.id || '',
        }));
      }
    } catch (e) {
      console.error(e);
      showToast('error', 'Failed to load timetable');
    } finally {
      setIsLoading(false);
    }
  };

  const handleOpenAdd = () => {
    setFormData({
      day: selectedDay,
      subjectId: subjects[0]?.id || '',
      teacherId: teachers[0]?.id || '',
      sectionId: sections[0]?.id || '',
      startTime: '09:00',
      endTime: '10:00',
      room: 'Room 204',
    });
    setIsModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await timetableService.addTimetableSlot(formData);
      showToast('success', 'Slot Added', `Timetable schedule updated for ${formData.day}.`);
      setIsModalOpen(false);
      loadAllData();
    } catch (e) {
      console.error(e);
      showToast('error', 'Error', 'Failed to save timetable slot');
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deletingId) return;
    try {
      await timetableService.deleteTimetableSlot(deletingId);
      showToast('success', 'Slot Removed', 'Timetable slot deleted.');
      setDeletingId(null);
      loadAllData();
    } catch (e) {
      console.error(e);
      showToast('error', 'Error', 'Failed to delete slot');
    }
  };

  const daySlots = slots.filter((slot) => {
    const matchesDay = slot.day === selectedDay;
    const matchesSec = selectedSectionId === 'all' || slot.sectionId === selectedSectionId;
    const matchesTch = selectedTeacherId === 'all' || slot.teacherId === selectedTeacherId;
    return matchesDay && matchesSec && matchesTch;
  });

  const filterConfigs: FilterConfig[] = [
    {
      id: 'section',
      label: 'Sections',
      value: selectedSectionId,
      options: sections.map((s) => ({ value: s.id, label: s.name })),
      onChange: setSelectedSectionId,
    },
    {
      id: 'teacher',
      label: 'Teachers',
      value: selectedTeacherId,
      options: teachers.map((t) => ({ value: t.id, label: t.name })),
      onChange: setSelectedTeacherId,
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900 tracking-tight">Weekly Timetable Schedule</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Routine schedule matrix across days, rooms, faculty, and class sections
          </p>
        </div>
        <button
          onClick={handleOpenAdd}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors shadow-xs"
        >
          <Plus className="w-4 h-4" />
          Add Schedule Slot
        </button>
      </div>

      {/* Architectural Architecture Notice Alert */}
      <div className="bg-blue-50/70 border border-blue-200 rounded-xl p-3.5 flex items-start gap-3 text-xs text-blue-800">
        <AlertCircle className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
        <div>
          <span className="font-bold">Decoupled Timetable Context:</span> Time and room are schedule guides and not permanent identifiers. Attendance records are tied directly to date + subject + section + teaching session, allowing flexible rescheduling without altering historical attendance records.
        </div>
      </div>

      {/* Day Selector Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 border-b border-slate-200">
        {DAYS.map((day) => {
          const isSelected = selectedDay === day;
          return (
            <button
              key={day}
              onClick={() => setSelectedDay(day)}
              className={`px-4 py-2 rounded-lg text-xs font-semibold whitespace-nowrap transition-all ${
                isSelected
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
              }`}
            >
              {day}
            </button>
          );
        })}
      </div>

      {/* Filter Bar */}
      <FilterBar
        filters={filterConfigs}
        onResetFilters={() => {
          setSelectedSectionId('all');
          setSelectedTeacherId('all');
        }}
      />

      {/* Timetable Slot Cards Grid */}
      {daySlots.length === 0 ? (
        <div className="bg-white rounded-xl border border-slate-200 p-12 text-center text-slate-500">
          <Clock className="w-8 h-8 mx-auto mb-2 text-slate-400" />
          <p className="font-semibold text-sm text-slate-800">No classes scheduled for {selectedDay}</p>
          <p className="text-xs text-slate-400 mt-1">Click "Add Schedule Slot" to configure routine periods.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {daySlots.map((slot) => {
            const sub = subjects.find((s) => s.id === slot.subjectId);
            const tch = teachers.find((t) => t.id === slot.teacherId);
            const sec = sections.find((s) => s.id === slot.sectionId);

            return (
              <div
                key={slot.id}
                className="bg-white rounded-xl border border-slate-200/90 p-4 shadow-2xs hover:shadow-xs transition-shadow relative group"
              >
                <div className="flex items-center justify-between mb-2.5">
                  <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-blue-50 text-blue-700 border border-blue-200">
                    {slot.startTime} &ndash; {slot.endTime}
                  </span>
                  <span className="font-bold text-xs px-2 py-0.5 rounded bg-purple-50 text-purple-700 border border-purple-200">
                    {sec?.name || slot.sectionId}
                  </span>
                </div>

                <h4 className="font-bold text-slate-900 text-sm mb-1 line-clamp-1">{sub?.name}</h4>
                <p className="font-mono text-xs text-slate-400 mb-3">{sub?.code}</p>

                <div className="space-y-1.5 text-xs text-slate-600 pt-3 border-t border-slate-100">
                  <div className="flex items-center gap-2">
                    <User className="w-3.5 h-3.5 text-slate-400" />
                    <span>{tch?.name || 'Assigned Faculty'}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <MapPin className="w-3.5 h-3.5 text-slate-400" />
                    <span>{slot.room}</span>
                  </div>
                </div>

                <button
                  onClick={() => setDeletingId(slot.id)}
                  className="absolute top-3 right-3 p-1 rounded-md text-slate-300 hover:text-rose-600 hover:bg-rose-50 transition-colors opacity-0 group-hover:opacity-100"
                  title="Remove Slot"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            );
          })}
        </div>
      )}

      {/* Add Slot Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={`Add Timetable Slot (${formData.day})`}
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Day of Week *
              </label>
              <select
                value={formData.day}
                onChange={(e) => setFormData({ ...formData, day: e.target.value as DayOfWeek })}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
              >
                {DAYS.map((d) => (
                  <option key={d} value={d}>{d}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Target Section *
              </label>
              <select
                value={formData.sectionId}
                onChange={(e) => setFormData({ ...formData, sectionId: e.target.value })}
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
              Subject *
            </label>
            <select
              value={formData.subjectId}
              onChange={(e) => setFormData({ ...formData, subjectId: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
            >
              {subjects.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.code} &mdash; {s.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Assigned Faculty *
            </label>
            <select
              value={formData.teacherId}
              onChange={(e) => setFormData({ ...formData, teacherId: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
            >
              {teachers.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name} ({t.employeeId})
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Start Time</label>
              <input
                type="text"
                value={formData.startTime}
                onChange={(e) => setFormData({ ...formData, startTime: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">End Time</label>
              <input
                type="text"
                value={formData.endTime}
                onChange={(e) => setFormData({ ...formData, endTime: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Room / Lab</label>
              <input
                type="text"
                value={formData.room}
                onChange={(e) => setFormData({ ...formData, room: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2.5 pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={() => setIsModalOpen(false)}
              className="px-4 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-xs font-semibold text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors shadow-xs"
            >
              Save Slot
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(deletingId)}
        onClose={() => setDeletingId(null)}
        onConfirm={handleDeleteConfirm}
        title="Delete Timetable Slot"
        message="Are you sure you want to remove this scheduled class slot from the timetable?"
        confirmLabel="Remove"
        isDestructive={true}
      />
    </div>
  );
};
