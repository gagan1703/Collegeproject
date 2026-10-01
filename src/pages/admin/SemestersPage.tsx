import React, { useState, useEffect } from 'react';
import { Plus, Edit2, Trash2, CalendarDays } from 'lucide-react';
import { Semester, Course } from '../../types';
import { academicService } from '../../services/academicService';
import { DataTable, Column } from '../../components/common/DataTable';
import { FilterBar, FilterConfig } from '../../components/common/FilterBar';
import { Modal } from '../../components/common/Modal';
import { ConfirmDialog } from '../../components/common/ConfirmDialog';
import { useToast } from '../../context/ToastContext';

export const SemestersPage: React.FC = () => {
  const [semesters, setSemesters] = useState<Semester[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedCourseId, setSelectedCourseId] = useState('all');

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingSem, setEditingSem] = useState<Semester | null>(null);
  const [formData, setFormData] = useState({
    courseId: '',
    semesterNumber: 1,
    academicYear: '2026-2027',
    startDate: '2026-08-01',
    endDate: '2026-12-15',
  });

  const [deletingId, setDeletingId] = useState<string | null>(null);
  const { showToast } = useToast();

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setIsLoading(true);
    try {
      const [semList, crsList] = await Promise.all([
        academicService.getSemesters(),
        academicService.getCourses(),
      ]);
      setSemesters(semList);
      setCourses(crsList);
      if (crsList.length > 0 && !formData.courseId) {
        setFormData((prev) => ({ ...prev, courseId: crsList[0].id }));
      }
    } catch (e) {
      console.error(e);
      showToast('error', 'Failed to load semesters');
    } finally {
      setIsLoading(false);
    }
  };

  const handleOpenAdd = () => {
    setEditingSem(null);
    setFormData({
      courseId: courses[0]?.id || '',
      semesterNumber: 1,
      academicYear: '2026-2027',
      startDate: '2026-08-01',
      endDate: '2026-12-15',
    });
    setIsModalOpen(true);
  };

  const handleOpenEdit = (sem: Semester) => {
    setEditingSem(sem);
    setFormData({
      courseId: sem.courseId,
      semesterNumber: sem.semesterNumber,
      academicYear: sem.academicYear,
      startDate: sem.startDate || '2026-08-01',
      endDate: sem.endDate || '2026-12-15',
    });
    setIsModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingSem) {
        await academicService.updateSemester(editingSem.id, formData);
        showToast('success', 'Semester Updated', `Semester ${formData.semesterNumber} updated.`);
      } else {
        await academicService.addSemester(formData);
        showToast('success', 'Semester Created', `Semester ${formData.semesterNumber} created.`);
      }
      setIsModalOpen(false);
      loadData();
    } catch (e) {
      console.error(e);
      showToast('error', 'Error', 'Failed to save semester');
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deletingId) return;
    try {
      await academicService.deleteSemester(deletingId);
      showToast('success', 'Semester Deleted', 'Semester removed from registry.');
      setDeletingId(null);
      loadData();
    } catch (e) {
      console.error(e);
      showToast('error', 'Error', 'Failed to delete semester');
    }
  };

  const filteredSemesters = semesters.filter(
    (s) => selectedCourseId === 'all' || s.courseId === selectedCourseId
  );

  const filterConfigs: FilterConfig[] = [
    {
      id: 'course',
      label: 'Courses',
      value: selectedCourseId,
      options: courses.map((c) => ({ value: c.id, label: `${c.code} - ${c.name}` })),
      onChange: setSelectedCourseId,
    },
  ];

  const columns: Column<Semester>[] = [
    {
      header: 'Semester',
      accessorKey: 'semesterNumber',
      sortable: true,
      cell: (row) => (
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-lg bg-emerald-50 text-emerald-600">
            <CalendarDays className="w-4 h-4" />
          </div>
          <span className="font-semibold text-slate-900">Semester {row.semesterNumber}</span>
        </div>
      ),
    },
    {
      header: 'Affiliated Course',
      cell: (row) => {
        const crs = courses.find((c) => c.id === row.courseId);
        return <span className="font-medium text-slate-700">{crs?.name || 'Unknown'}</span>;
      },
    },
    {
      header: 'Academic Year',
      accessorKey: 'academicYear',
      cell: (row) => (
        <span className="font-mono text-xs px-2 py-0.5 rounded bg-slate-100 text-slate-700">
          {row.academicYear}
        </span>
      ),
    },
    {
      header: 'Duration Range',
      cell: (row) => (
        <span className="text-xs text-slate-500">
          {row.startDate || 'Aug 2026'} &mdash; {row.endDate || 'Dec 2026'}
        </span>
      ),
    },
    {
      header: 'Actions',
      cell: (row) => (
        <div className="flex items-center gap-1.5">
          <button
            onClick={() => handleOpenEdit(row)}
            className="p-1.5 rounded-lg text-slate-400 hover:text-blue-600 hover:bg-blue-50 transition-colors"
          >
            <Edit2 className="w-4 h-4" />
          </button>
          <button
            onClick={() => setDeletingId(row.id)}
            className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900 tracking-tight">Academic Semesters</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Manage course semesters, terms, and academic term calendar spans
          </p>
        </div>
        <button
          onClick={handleOpenAdd}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors shadow-xs"
        >
          <Plus className="w-4 h-4" />
          Add Semester
        </button>
      </div>

      <FilterBar
        filters={filterConfigs}
        onResetFilters={() => setSelectedCourseId('all')}
      />

      <DataTable
        data={filteredSemesters}
        columns={columns}
        rowKey={(r) => r.id}
        isLoading={isLoading}
        emptyTitle="No semesters found"
        emptyDescription="Create academic terms/semesters to link class sections."
        emptyActionLabel="Add Semester"
        onEmptyAction={handleOpenAdd}
      />

      {/* Add / Edit Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingSem ? 'Edit Semester' : 'Add New Semester'}
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Affiliated Course *
            </label>
            <select
              value={formData.courseId}
              onChange={(e) => setFormData({ ...formData, courseId: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
            >
              {courses.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name} ({c.code})
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Semester Number *
              </label>
              <input
                type="number"
                min={1}
                max={12}
                required
                value={formData.semesterNumber}
                onChange={(e) => setFormData({ ...formData, semesterNumber: Number(e.target.value) })}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Academic Year *
              </label>
              <input
                type="text"
                required
                placeholder="2026-2027"
                value={formData.academicYear}
                onChange={(e) => setFormData({ ...formData, academicYear: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Term Start Date
              </label>
              <input
                type="date"
                value={formData.startDate}
                onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Term End Date
              </label>
              <input
                type="date"
                value={formData.endDate}
                onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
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
              {editingSem ? 'Update Semester' : 'Create Semester'}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(deletingId)}
        onClose={() => setDeletingId(null)}
        onConfirm={handleDeleteConfirm}
        title="Delete Semester"
        message="Are you sure you want to delete this semester term?"
        confirmLabel="Delete Semester"
        isDestructive={true}
      />
    </div>
  );
};
