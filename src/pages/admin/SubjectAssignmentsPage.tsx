import React, { useState, useEffect } from 'react';
import { Plus, Trash2, BookCheck } from 'lucide-react';
import {
  SubjectAssignment,
  Subject,
  Teacher,
  Course,
  Semester,
  Section,
} from '../../types';
import { subjectService } from '../../services/subjectService';
import { teacherService } from '../../services/teacherService';
import { academicService } from '../../services/academicService';
import { DataTable, Column } from '../../components/common/DataTable';
import { FilterBar, FilterConfig } from '../../components/common/FilterBar';
import { Modal } from '../../components/common/Modal';
import { ConfirmDialog } from '../../components/common/ConfirmDialog';
import { useToast } from '../../context/ToastContext';

export const SubjectAssignmentsPage: React.FC = () => {
  const [assignments, setAssignments] = useState<SubjectAssignment[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [semesters, setSemesters] = useState<Semester[]>([]);
  const [sections, setSections] = useState<Section[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Filters
  const [selectedTeacherId, setSelectedTeacherId] = useState('all');
  const [selectedSubjectId, setSelectedSubjectId] = useState('all');

  // Modal
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({
    subjectId: '',
    courseId: '',
    semesterId: '',
    sectionId: '',
    teacherId: '',
    academicYear: '2026-2027',
  });

  const [deletingId, setDeletingId] = useState<string | null>(null);
  const { showToast } = useToast();

  useEffect(() => {
    loadAllData();
  }, []);

  const loadAllData = async () => {
    setIsLoading(true);
    try {
      const [asgs, subs, tchs, crs, sems, secs] = await Promise.all([
        subjectService.getAssignments(),
        subjectService.getSubjects(),
        teacherService.getTeachers(),
        academicService.getCourses(),
        academicService.getSemesters(),
        academicService.getSections(),
      ]);

      setAssignments(asgs);
      setSubjects(subs);
      setTeachers(tchs);
      setCourses(crs);
      setSemesters(sems);
      setSections(secs);

      if (subs.length > 0 && !formData.subjectId) {
        setFormData((prev) => ({
          ...prev,
          subjectId: subs[0].id,
          teacherId: tchs[0]?.id || '',
          courseId: crs[0]?.id || '',
          semesterId: sems[0]?.id || '',
          sectionId: secs[0]?.id || '',
        }));
      }
    } catch (e) {
      console.error(e);
      showToast('error', 'Failed to load assignments');
    } finally {
      setIsLoading(false);
    }
  };

  const handleOpenAdd = () => {
    setFormData({
      subjectId: subjects[0]?.id || '',
      teacherId: teachers[0]?.id || '',
      courseId: courses[0]?.id || '',
      semesterId: semesters[0]?.id || '',
      sectionId: sections[0]?.id || '',
      academicYear: '2026-2027',
    });
    setIsModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.subjectId || !formData.teacherId || !formData.sectionId) {
      showToast('warning', 'Incomplete Form', 'Please select all required fields');
      return;
    }

    try {
      await subjectService.addAssignment(formData);
      showToast('success', 'Assignment Created', 'Subject successfully allocated to teacher and section.');
      setIsModalOpen(false);
      loadAllData();
    } catch (e) {
      console.error(e);
      showToast('error', 'Error', 'Failed to save subject assignment');
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deletingId) return;
    try {
      await subjectService.deleteAssignment(deletingId);
      showToast('success', 'Assignment Removed', 'Subject assignment unlinked.');
      setDeletingId(null);
      loadAllData();
    } catch (e) {
      console.error(e);
      showToast('error', 'Error', 'Failed to delete assignment');
    }
  };

  const filteredAssignments = assignments.filter((a) => {
    const matchTeacher = selectedTeacherId === 'all' || a.teacherId === selectedTeacherId;
    const matchSubject = selectedSubjectId === 'all' || a.subjectId === selectedSubjectId;
    return matchTeacher && matchSubject;
  });

  const filterConfigs: FilterConfig[] = [
    {
      id: 'teacher',
      label: 'Teachers',
      value: selectedTeacherId,
      options: teachers.map((t) => ({ value: t.id, label: t.name })),
      onChange: setSelectedTeacherId,
    },
    {
      id: 'subject',
      label: 'Subjects',
      value: selectedSubjectId,
      options: subjects.map((s) => ({ value: s.id, label: `${s.code} - ${s.name}` })),
      onChange: setSelectedSubjectId,
    },
  ];

  const columns: Column<SubjectAssignment>[] = [
    {
      header: 'Subject Code & Name',
      cell: (row) => {
        const sub = subjects.find((s) => s.id === row.subjectId);
        return (
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-lg bg-blue-50 text-blue-600">
              <BookCheck className="w-4 h-4" />
            </div>
            <div>
              <span className="font-semibold text-slate-900 block">{sub?.name || 'Unknown'}</span>
              <span className="font-mono text-xs text-slate-500">{sub?.code}</span>
            </div>
          </div>
        );
      },
    },
    {
      header: 'Assigned Teacher / Faculty',
      cell: (row) => {
        const tch = teachers.find((t) => t.id === row.teacherId);
        return (
          <div>
            <span className="font-medium text-slate-900 block">{tch?.name || 'Unknown'}</span>
            <span className="text-xs text-slate-400">{tch?.employeeId}</span>
          </div>
        );
      },
    },
    {
      header: 'Section',
      cell: (row) => {
        const sec = sections.find((s) => s.id === row.sectionId);
        return (
          <span className="font-bold text-xs px-2.5 py-1 rounded-md bg-purple-50 text-purple-700 border border-purple-200">
            {sec?.name || row.sectionId}
          </span>
        );
      },
    },
    {
      header: 'Course & Semester',
      cell: (row) => {
        const crs = courses.find((c) => c.id === row.courseId);
        const sem = semesters.find((s) => s.id === row.semesterId);
        return (
          <div className="text-xs">
            <span className="text-slate-800 font-medium block">{crs?.code}</span>
            <span className="text-slate-500">Semester {sem?.semesterNumber || 1}</span>
          </div>
        );
      },
    },
    {
      header: 'Academic Year',
      accessorKey: 'academicYear',
      cell: (row) => (
        <span className="font-mono text-xs text-slate-600">{row.academicYear}</span>
      ),
    },
    {
      header: 'Actions',
      cell: (row) => (
        <button
          onClick={() => setDeletingId(row.id)}
          className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
          title="Unassign Subject"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900 tracking-tight">Subject Allocations & Offerings</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Decoupled matrix: Map subjects dynamically to teachers, semesters, and sections
          </p>
        </div>
        <button
          onClick={handleOpenAdd}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors shadow-xs"
        >
          <Plus className="w-4 h-4" />
          Assign Subject
        </button>
      </div>

      <FilterBar
        filters={filterConfigs}
        onResetFilters={() => {
          setSelectedTeacherId('all');
          setSelectedSubjectId('all');
        }}
      />

      <DataTable
        data={filteredAssignments}
        columns={columns}
        rowKey={(r) => r.id}
        isLoading={isLoading}
        emptyTitle="No subject assignments found"
        emptyDescription="Assign subjects to teachers and sections to enable attendance taking."
        emptyActionLabel="Assign Subject"
        onEmptyAction={handleOpenAdd}
      />

      {/* Add Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Assign Subject to Faculty & Section"
        subtitle="Links an accredited subject with a teaching professor and cohort"
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Select Subject *
            </label>
            <select
              value={formData.subjectId}
              onChange={(e) => setFormData({ ...formData, subjectId: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
            >
              {subjects.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.code} &mdash; {s.name} ({s.credits} Credits)
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Assigned Teacher / Faculty *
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

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Course *
              </label>
              <select
                value={formData.courseId}
                onChange={(e) => setFormData({ ...formData, courseId: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
              >
                {courses.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.code}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Semester *
              </label>
              <select
                value={formData.semesterId}
                onChange={(e) => setFormData({ ...formData, semesterId: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
              >
                {semesters.map((s) => (
                  <option key={s.id} value={s.id}>
                    Semester {s.semesterNumber}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Target Section *
              </label>
              <select
                value={formData.sectionId}
                onChange={(e) => setFormData({ ...formData, sectionId: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
              >
                {sections.map((sec) => (
                  <option key={sec.id} value={sec.id}>
                    {sec.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Academic Year *
              </label>
              <input
                type="text"
                required
                value={formData.academicYear}
                onChange={(e) => setFormData({ ...formData, academicYear: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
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
              Save Assignment
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(deletingId)}
        onClose={() => setDeletingId(null)}
        onConfirm={handleDeleteConfirm}
        title="Unassign Subject"
        message="Are you sure you want to unassign this subject? The faculty will no longer see this section on their attendance sheet."
        confirmLabel="Unassign"
        isDestructive={true}
      />
    </div>
  );
};
