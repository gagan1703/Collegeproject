import React, { useState, useEffect } from 'react';
import { Plus, Edit2, Trash2, Grid3X3, Users } from 'lucide-react';
import { Section, Semester, Course } from '../../types';
import { academicService } from '../../services/academicService';
import { studentService } from '../../services/studentService';
import { DataTable, Column } from '../../components/common/DataTable';
import { FilterBar, FilterConfig } from '../../components/common/FilterBar';
import { Modal } from '../../components/common/Modal';
import { ConfirmDialog } from '../../components/common/ConfirmDialog';
import { useToast } from '../../context/ToastContext';

export const SectionsPage: React.FC = () => {
  const [sections, setSections] = useState<Section[]>([]);
  const [semesters, setSemesters] = useState<Semester[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [studentCounts, setStudentCounts] = useState<Record<string, number>>({});
  const [isLoading, setIsLoading] = useState(true);
  const [selectedSemesterId, setSelectedSemesterId] = useState('all');

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingSec, setEditingSec] = useState<Section | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    semesterId: '',
  });

  const [deletingId, setDeletingId] = useState<string | null>(null);
  const { showToast } = useToast();

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setIsLoading(true);
    try {
      const [secList, semList, crsList, allStudents] = await Promise.all([
        academicService.getSections(),
        academicService.getSemesters(),
        academicService.getCourses(),
        studentService.getStudents(),
      ]);

      const counts: Record<string, number> = {};
      secList.forEach((s) => {
        counts[s.id] = allStudents.filter((std) => std.sectionId === s.id).length;
      });

      setSections(secList);
      setSemesters(semList);
      setCourses(crsList);
      setStudentCounts(counts);

      if (semList.length > 0 && !formData.semesterId) {
        setFormData((prev) => ({ ...prev, semesterId: semList[0].id }));
      }
    } catch (e) {
      console.error(e);
      showToast('error', 'Failed to load sections');
    } finally {
      setIsLoading(false);
    }
  };

  const handleOpenAdd = () => {
    setEditingSec(null);
    setFormData({
      name: '',
      semesterId: semesters[0]?.id || '',
    });
    setIsModalOpen(true);
  };

  const handleOpenEdit = (sec: Section) => {
    setEditingSec(sec);
    setFormData({
      name: sec.name,
      semesterId: sec.semesterId,
    });
    setIsModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim() || !formData.semesterId) {
      showToast('warning', 'Validation Error', 'Section name and semester are required');
      return;
    }

    try {
      if (editingSec) {
        await academicService.updateSection(editingSec.id, formData);
        showToast('success', 'Section Updated', `${formData.name} updated.`);
      } else {
        await academicService.addSection(formData);
        showToast('success', 'Section Created', `${formData.name} created.`);
      }
      setIsModalOpen(false);
      loadData();
    } catch (e) {
      console.error(e);
      showToast('error', 'Error', 'Failed to save section');
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deletingId) return;
    try {
      await academicService.deleteSection(deletingId);
      showToast('success', 'Section Deleted', 'Section removed from registry.');
      setDeletingId(null);
      loadData();
    } catch (e) {
      console.error(e);
      showToast('error', 'Error', 'Failed to delete section');
    }
  };

  const filteredSections = sections.filter(
    (s) => selectedSemesterId === 'all' || s.semesterId === selectedSemesterId
  );

  const filterConfigs: FilterConfig[] = [
    {
      id: 'semester',
      label: 'Semesters',
      value: selectedSemesterId,
      options: semesters.map((sem) => {
        const crs = courses.find((c) => c.id === sem.courseId);
        return {
          value: sem.id,
          label: `${crs?.code || 'Course'} - Sem ${sem.semesterNumber}`,
        };
      }),
      onChange: setSelectedSemesterId,
    },
  ];

  const columns: Column<Section>[] = [
    {
      header: 'Section Name',
      accessorKey: 'name',
      sortable: true,
      cell: (row) => (
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-lg bg-purple-50 text-purple-600">
            <Grid3X3 className="w-4 h-4" />
          </div>
          <span className="font-semibold text-slate-900">{row.name}</span>
        </div>
      ),
    },
    {
      header: 'Semester & Course',
      cell: (row) => {
        const sem = semesters.find((s) => s.id === row.semesterId);
        const crs = sem ? courses.find((c) => c.id === sem.courseId) : null;
        return (
          <div>
            <span className="font-medium text-slate-800 text-xs block">
              {crs?.name || 'Unknown Course'}
            </span>
            <span className="text-[11px] text-slate-500">
              Semester {sem?.semesterNumber || 1} ({sem?.academicYear})
            </span>
          </div>
        );
      },
    },
    {
      header: 'Enrolled Students',
      cell: (row) => {
        const count = studentCounts[row.id] || 0;
        return (
          <div className="flex items-center gap-1.5 text-xs text-slate-700">
            <Users className="w-3.5 h-3.5 text-slate-400" />
            <span className="font-semibold">{count}</span> Students
          </div>
        );
      },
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
          <h2 className="text-xl font-bold text-slate-900 tracking-tight">Academic Class Sections</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Manage section divisions (e.g. CSE 3A, CSE 3B) within semesters
          </p>
        </div>
        <button
          onClick={handleOpenAdd}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors shadow-xs"
        >
          <Plus className="w-4 h-4" />
          Add Section
        </button>
      </div>

      <FilterBar
        filters={filterConfigs}
        onResetFilters={() => setSelectedSemesterId('all')}
      />

      <DataTable
        data={filteredSections}
        columns={columns}
        rowKey={(r) => r.id}
        isLoading={isLoading}
        emptyTitle="No sections found"
        emptyDescription="Create sections under semesters to group enrolled students."
        emptyActionLabel="Add Section"
        onEmptyAction={handleOpenAdd}
      />

      {/* Add / Edit Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingSec ? 'Edit Section' : 'Add New Section'}
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Affiliated Semester *
            </label>
            <select
              value={formData.semesterId}
              onChange={(e) => setFormData({ ...formData, semesterId: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
            >
              {semesters.map((sem) => {
                const crs = courses.find((c) => c.id === sem.courseId);
                return (
                  <option key={sem.id} value={sem.id}>
                    {crs?.name || 'Course'} &mdash; Semester {sem.semesterNumber} ({sem.academicYear})
                  </option>
                );
              })}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Section Identifier / Name *
            </label>
            <input
              type="text"
              required
              placeholder="e.g. CSE 3A, Section B"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
            />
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
              {editingSec ? 'Update Section' : 'Create Section'}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(deletingId)}
        onClose={() => setDeletingId(null)}
        onConfirm={handleDeleteConfirm}
        title="Delete Section"
        message="Are you sure you want to delete this class section?"
        confirmLabel="Delete Section"
        isDestructive={true}
      />
    </div>
  );
};
