import React, { useState, useEffect } from 'react';
import { Plus, Edit2, Trash2, GraduationCap } from 'lucide-react';
import { Course, Department } from '../../types';
import { academicService } from '../../services/academicService';
import { DataTable, Column } from '../../components/common/DataTable';
import { FilterBar, FilterConfig } from '../../components/common/FilterBar';
import { Modal } from '../../components/common/Modal';
import { ConfirmDialog } from '../../components/common/ConfirmDialog';
import { useToast } from '../../context/ToastContext';

export const CoursesPage: React.FC = () => {
  const [courses, setCourses] = useState<Course[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedDeptId, setSelectedDeptId] = useState('all');

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCourse, setEditingCourse] = useState<Course | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    code: '',
    departmentId: '',
    duration: 4,
    degree: 'B.Tech',
  });

  const [deletingId, setDeletingId] = useState<string | null>(null);
  const { showToast } = useToast();

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setIsLoading(true);
    try {
      const [crsList, deptList] = await Promise.all([
        academicService.getCourses(),
        academicService.getDepartments(),
      ]);
      setCourses(crsList);
      setDepartments(deptList);
      if (deptList.length > 0 && !formData.departmentId) {
        setFormData((prev) => ({ ...prev, departmentId: deptList[0].id }));
      }
    } catch (e) {
      console.error(e);
      showToast('error', 'Failed to load courses');
    } finally {
      setIsLoading(false);
    }
  };

  const handleOpenAdd = () => {
    setEditingCourse(null);
    setFormData({
      name: '',
      code: '',
      departmentId: departments[0]?.id || '',
      duration: 4,
      degree: 'B.Tech',
    });
    setIsModalOpen(true);
  };

  const handleOpenEdit = (crs: Course) => {
    setEditingCourse(crs);
    setFormData({
      name: crs.name,
      code: crs.code,
      departmentId: crs.departmentId,
      duration: crs.duration,
      degree: crs.degree || 'B.Tech',
    });
    setIsModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim() || !formData.code.trim() || !formData.departmentId) {
      showToast('warning', 'Validation Error', 'All fields are required');
      return;
    }

    try {
      if (editingCourse) {
        await academicService.updateCourse(editingCourse.id, formData);
        showToast('success', 'Course Updated', `${formData.name} updated.`);
      } else {
        await academicService.addCourse(formData);
        showToast('success', 'Course Created', `${formData.name} created.`);
      }
      setIsModalOpen(false);
      loadData();
    } catch (e) {
      console.error(e);
      showToast('error', 'Error', 'Failed to save course');
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deletingId) return;
    try {
      await academicService.deleteCourse(deletingId);
      showToast('success', 'Course Deleted', 'Course removed from registry.');
      setDeletingId(null);
      loadData();
    } catch (e) {
      console.error(e);
      showToast('error', 'Error', 'Failed to delete course');
    }
  };

  const filteredCourses = courses.filter((c) => {
    const matchesSearch =
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      c.code.toLowerCase().includes(search.toLowerCase());
    const matchesDept = selectedDeptId === 'all' || c.departmentId === selectedDeptId;
    return matchesSearch && matchesDept;
  });

  const filterConfigs: FilterConfig[] = [
    {
      id: 'department',
      label: 'Departments',
      value: selectedDeptId,
      options: departments.map((d) => ({ value: d.id, label: d.name })),
      onChange: setSelectedDeptId,
    },
  ];

  const columns: Column<Course>[] = [
    {
      header: 'Code',
      accessorKey: 'code',
      sortable: true,
      cell: (row) => (
        <span className="font-mono text-xs font-semibold px-2 py-1 rounded bg-slate-100 text-slate-700">
          {row.code}
        </span>
      ),
    },
    {
      header: 'Course / Degree Program',
      accessorKey: 'name',
      sortable: true,
      cell: (row) => (
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-lg bg-indigo-50 text-indigo-600">
            <GraduationCap className="w-4 h-4" />
          </div>
          <div>
            <span className="font-medium text-slate-900 block">{row.name}</span>
            <span className="text-[11px] text-slate-500">{row.degree || 'Degree Program'}</span>
          </div>
        </div>
      ),
    },
    {
      header: 'Department',
      cell: (row) => {
        const dept = departments.find((d) => d.id === row.departmentId);
        return <span className="text-xs font-medium text-slate-700">{dept?.name || 'Unknown'}</span>;
      },
    },
    {
      header: 'Duration',
      accessorKey: 'duration',
      cell: (row) => <span className="text-xs text-slate-600">{row.duration} Years</span>,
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
          <h2 className="text-xl font-bold text-slate-900 tracking-tight">Degree Courses & Programs</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Manage degree curricula, duration, and affiliated departments
          </p>
        </div>
        <button
          onClick={handleOpenAdd}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors shadow-xs"
        >
          <Plus className="w-4 h-4" />
          Add Course
        </button>
      </div>

      <FilterBar
        searchQuery={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search courses by name or code..."
        filters={filterConfigs}
        onResetFilters={() => {
          setSearch('');
          setSelectedDeptId('all');
        }}
      />

      <DataTable
        data={filteredCourses}
        columns={columns}
        rowKey={(r) => r.id}
        isLoading={isLoading}
        emptyTitle="No courses found"
        emptyDescription="Add a course curriculum to link semesters, sections, and students."
        emptyActionLabel="Add Course"
        onEmptyAction={handleOpenAdd}
      />

      {/* Add / Edit Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingCourse ? 'Edit Course' : 'Add New Course'}
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Affiliated Department *
            </label>
            <select
              value={formData.departmentId}
              onChange={(e) => setFormData({ ...formData, departmentId: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
            >
              {departments.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name} ({d.code})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Course Code *
            </label>
            <input
              type="text"
              required
              placeholder="e.g. BT-CSE, BT-IT"
              value={formData.code}
              onChange={(e) => setFormData({ ...formData, code: e.target.value.toUpperCase() })}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Course / Degree Name *
            </label>
            <input
              type="text"
              required
              placeholder="e.g. B.Tech Computer Science & Engineering"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Duration (Years) *
              </label>
              <input
                type="number"
                min={1}
                max={6}
                required
                value={formData.duration}
                onChange={(e) => setFormData({ ...formData, duration: Number(e.target.value) })}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Degree Level
              </label>
              <input
                type="text"
                placeholder="e.g. B.Tech, M.Tech, BCA"
                value={formData.degree}
                onChange={(e) => setFormData({ ...formData, degree: e.target.value })}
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
              {editingCourse ? 'Update Course' : 'Create Course'}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(deletingId)}
        onClose={() => setDeletingId(null)}
        onConfirm={handleDeleteConfirm}
        title="Delete Course"
        message="Are you sure you want to delete this course program? Any child semesters and sections will also be affected."
        confirmLabel="Delete Course"
        isDestructive={true}
      />
    </div>
  );
};
