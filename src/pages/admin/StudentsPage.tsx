import React, { useState, useEffect } from 'react';
import {
  Plus,
  UploadCloud,
  Edit2,
  Trash2,
  Users,
  AlertCircle,
  CheckCircle,
  FileSpreadsheet,
} from 'lucide-react';
import {
  Student,
  Department,
  Course,
  Semester,
  Section,
  StudentStatus,
} from '../../types';
import { studentService, CSVParseResult } from '../../services/studentService';
import { academicService } from '../../services/academicService';
import { DataTable, Column } from '../../components/common/DataTable';
import { FilterBar, FilterConfig } from '../../components/common/FilterBar';
import { StatusBadge } from '../../components/common/StatusBadge';
import { Modal } from '../../components/common/Modal';
import { Drawer } from '../../components/common/Drawer';
import { ConfirmDialog } from '../../components/common/ConfirmDialog';
import { useToast } from '../../context/ToastContext';

export const StudentsPage: React.FC = () => {
  const [students, setStudents] = useState<Student[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [semesters, setSemesters] = useState<Semester[]>([]);
  const [sections, setSections] = useState<Section[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Filters
  const [search, setSearch] = useState('');
  const [selectedDeptId, setSelectedDeptId] = useState('all');
  const [selectedSectionId, setSelectedSectionId] = useState('all');

  // Single Student Modal
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState<Student | null>(null);
  const [formData, setFormData] = useState({
    studentNumber: '',
    name: '',
    email: '',
    phone: '',
    departmentId: '',
    courseId: '',
    semesterId: '',
    sectionId: '',
    status: 'active' as StudentStatus,
  });

  // 5-Step CSV Import State
  const [isImportDrawerOpen, setIsImportDrawerOpen] = useState(false);
  const [importTargetMeta, setImportTargetMeta] = useState({
    departmentId: '',
    courseId: '',
    semesterId: '',
    sectionId: '',
  });
  const [csvRawText, setCsvRawText] = useState('');
  const [parsedResult, setParsedResult] = useState<CSVParseResult | null>(null);
  const [importStep, setImportStep] = useState<1 | 2 | 3>(1); // 1: Input, 2: Preview & Validate, 3: Success

  // Delete State
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const { showToast } = useToast();

  useEffect(() => {
    loadAllData();
  }, []);

  const loadAllData = async () => {
    setIsLoading(true);
    try {
      const [stdList, deptList, crsList, semList, secList] = await Promise.all([
        studentService.getStudents(),
        academicService.getDepartments(),
        academicService.getCourses(),
        academicService.getSemesters(),
        academicService.getSections(),
      ]);

      setStudents(stdList);
      setDepartments(deptList);
      setCourses(crsList);
      setSemesters(semList);
      setSections(secList);

      if (deptList.length > 0 && !formData.departmentId) {
        setFormData((prev) => ({
          ...prev,
          departmentId: deptList[0].id,
          courseId: crsList[0]?.id || '',
          semesterId: semList[0]?.id || '',
          sectionId: secList[0]?.id || '',
        }));
        setImportTargetMeta({
          departmentId: deptList[0].id,
          courseId: crsList[0]?.id || '',
          semesterId: semList[0]?.id || '',
          sectionId: secList[0]?.id || '',
        });
      }
    } catch (e) {
      console.error(e);
      showToast('error', 'Failed to load students');
    } finally {
      setIsLoading(false);
    }
  };

  const handleOpenAdd = () => {
    setEditingStudent(null);
    setFormData({
      studentNumber: `2024CSE0${students.length + 10}`,
      name: '',
      email: '',
      phone: '+91 91234 00000',
      departmentId: departments[0]?.id || '',
      courseId: courses[0]?.id || '',
      semesterId: semesters[0]?.id || '',
      sectionId: sections[0]?.id || '',
      status: 'active',
    });
    setIsModalOpen(true);
  };

  const handleOpenEdit = (s: Student) => {
    setEditingStudent(s);
    setFormData({
      studentNumber: s.studentNumber,
      name: s.name,
      email: s.email,
      phone: s.phone,
      departmentId: s.departmentId,
      courseId: s.courseId,
      semesterId: s.semesterId,
      sectionId: s.sectionId,
      status: s.status,
    });
    setIsModalOpen(true);
  };

  const handleSaveStudent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.studentNumber.trim() || !formData.name.trim()) {
      showToast('warning', 'Validation Error', 'Roll number and name are required');
      return;
    }

    try {
      if (editingStudent) {
        await studentService.updateStudent(editingStudent.id, formData);
        showToast('success', 'Student Updated', `${formData.name} profile updated.`);
      } else {
        await studentService.addStudent(formData);
        showToast('success', 'Student Enrolled', `${formData.name} added to section.`);
      }
      setIsModalOpen(false);
      loadAllData();
    } catch (e) {
      console.error(e);
      showToast('error', 'Error', 'Failed to save student record');
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deletingId) return;
    try {
      await studentService.deleteStudent(deletingId);
      showToast('success', 'Student Deleted', 'Student record removed.');
      setDeletingId(null);
      loadAllData();
    } catch (e) {
      console.error(e);
      showToast('error', 'Error', 'Failed to delete student');
    }
  };

  // CSV Import Wizard Handlers
  const handleOpenImport = () => {
    setCsvRawText(
      `Student Number, Student Name, Email, Phone\n` +
      `2024CSE101, Aarush Deshmukh, aarush.deshmukh@student.aits.edu, +91 91234 56701\n` +
      `2024CSE102, Shweta Kulkarni, shweta.kulkarni@student.aits.edu, +91 91234 56702\n` +
      `2024CSE103, Tushar Kapoor, tushar.kapoor@student.aits.edu, +91 91234 56703\n` +
      `2024CSE104, Kritika Verma, kritika.verma@student.aits.edu, +91 91234 56704`
    );
    setParsedResult(null);
    setImportStep(1);
    setIsImportDrawerOpen(true);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      setCsvRawText(content);
    };
    reader.readAsText(file);
  };

  const handleValidateAndPreview = () => {
    if (!importTargetMeta.sectionId) {
      showToast('warning', 'Target Section Required', 'Please choose a target section');
      return;
    }
    const res = studentService.parseAndValidateCSV(csvRawText, importTargetMeta);
    setParsedResult(res);
    setImportStep(2);
  };

  const handleConfirmImport = async () => {
    if (!parsedResult || parsedResult.validRows.length === 0) return;
    try {
      await studentService.batchImportStudents(parsedResult.validRows);
      showToast(
        'success',
        'Import Successful',
        `Imported ${parsedResult.validRows.length} students into database.`
      );
      setIsImportDrawerOpen(false);
      loadAllData();
    } catch (e) {
      console.error(e);
      showToast('error', 'Import Failed', 'Could not save imported students');
    }
  };

  const filteredStudents = students.filter((s) => {
    const matchesSearch =
      s.name.toLowerCase().includes(search.toLowerCase()) ||
      s.studentNumber.toLowerCase().includes(search.toLowerCase()) ||
      s.email.toLowerCase().includes(search.toLowerCase());
    const matchesDept = selectedDeptId === 'all' || s.departmentId === selectedDeptId;
    const matchesSection = selectedSectionId === 'all' || s.sectionId === selectedSectionId;
    return matchesSearch && matchesDept && matchesSection;
  });

  const filterConfigs: FilterConfig[] = [
    {
      id: 'department',
      label: 'Departments',
      value: selectedDeptId,
      options: departments.map((d) => ({ value: d.id, label: d.name })),
      onChange: setSelectedDeptId,
    },
    {
      id: 'section',
      label: 'Sections',
      value: selectedSectionId,
      options: sections.map((sec) => ({ value: sec.id, label: sec.name })),
      onChange: setSelectedSectionId,
    },
  ];

  const columns: Column<Student>[] = [
    {
      header: 'Roll / Student No.',
      accessorKey: 'studentNumber',
      sortable: true,
      cell: (row) => (
        <span className="font-mono text-xs font-semibold px-2 py-1 rounded bg-slate-100 text-slate-800">
          {row.studentNumber}
        </span>
      ),
    },
    {
      header: 'Student Name',
      accessorKey: 'name',
      sortable: true,
      cell: (row) => (
        <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center font-bold text-xs">
            {row.name.charAt(0)}
          </div>
          <div>
            <span className="font-semibold text-slate-900 block text-xs">{row.name}</span>
            <span className="text-[11px] text-slate-400">{row.email}</span>
          </div>
        </div>
      ),
    },
    {
      header: 'Section',
      cell: (row) => {
        const sec = sections.find((s) => s.id === row.sectionId);
        return (
          <span className="font-bold text-xs px-2 py-0.5 rounded bg-purple-50 text-purple-700 border border-purple-200">
            {sec?.name || row.sectionId}
          </span>
        );
      },
    },
    {
      header: 'Department & Program',
      cell: (row) => {
        const dept = departments.find((d) => d.id === row.departmentId);
        const crs = courses.find((c) => c.id === row.courseId);
        return (
          <div className="text-xs">
            <span className="font-medium text-slate-700 block">{crs?.code || 'B.Tech'}</span>
            <span className="text-[11px] text-slate-400">{dept?.code}</span>
          </div>
        );
      },
    },
    {
      header: 'Status',
      accessorKey: 'status',
      cell: (row) => <StatusBadge status={row.status} />,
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
          <h2 className="text-xl font-bold text-slate-900 tracking-tight">Enrolled Students Directory</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Manage student cohorts, section enrollments, and bulk batch CSV onboarding
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <button
            onClick={handleOpenImport}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors shadow-2xs"
          >
            <UploadCloud className="w-4 h-4 text-slate-500" />
            Import CSV
          </button>
          <button
            onClick={handleOpenAdd}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors shadow-xs"
          >
            <Plus className="w-4 h-4" />
            Add Student
          </button>
        </div>
      </div>

      <FilterBar
        searchQuery={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search students by roll no, name, or email..."
        filters={filterConfigs}
        onResetFilters={() => {
          setSearch('');
          setSelectedDeptId('all');
          setSelectedSectionId('all');
        }}
      />

      <DataTable
        data={filteredStudents}
        columns={columns}
        rowKey={(r) => r.id}
        isLoading={isLoading}
        emptyTitle="No students found"
        emptyDescription="Enroll students individually or import a batch via CSV."
        emptyActionLabel="Add Student"
        onEmptyAction={handleOpenAdd}
      />

      {/* Add / Edit Student Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingStudent ? 'Edit Student Profile' : 'Enroll New Student'}
      >
        <form onSubmit={handleSaveStudent} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Student / Roll Number *
              </label>
              <input
                type="text"
                required
                value={formData.studentNumber}
                onChange={(e) => setFormData({ ...formData, studentNumber: e.target.value.toUpperCase() })}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Full Name *
              </label>
              <input
                type="text"
                required
                placeholder="e.g. Aarav Sharma"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Email Address
              </label>
              <input
                type="email"
                placeholder="student@student.aits.edu"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Phone Number
              </label>
              <input
                type="text"
                placeholder="+91 91234 00000"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Department *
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
                Course Program *
              </label>
              <select
                value={formData.courseId}
                onChange={(e) => setFormData({ ...formData, courseId: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
              >
                {courses.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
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
                    Semester {s.semesterNumber} ({s.academicYear})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Assigned Section *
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
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Enrollment Status
            </label>
            <select
              value={formData.status}
              onChange={(e) => setFormData({ ...formData, status: e.target.value as StudentStatus })}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
            >
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
              <option value="suspended">Suspended</option>
              <option value="graduated">Graduated</option>
            </select>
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
              {editingStudent ? 'Update Profile' : 'Enroll Student'}
            </button>
          </div>
        </form>
      </Modal>

      {/* 5-Step CSV Import Drawer */}
      <Drawer
        isOpen={isImportDrawerOpen}
        onClose={() => setIsImportDrawerOpen(false)}
        title="Import Students Batch (CSV)"
        subtitle="5-Step Wizard: Upload, Preview, Column Validation, Error Checks & DB Persistence"
        width="xl"
      >
        <div className="space-y-5">
          {/* Target Section Mapping Header */}
          <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700 mb-2">
              Target Cohort Destination
            </h4>
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-600 mb-1">Department</label>
                <select
                  value={importTargetMeta.departmentId}
                  onChange={(e) => setImportTargetMeta({ ...importTargetMeta, departmentId: e.target.value })}
                  className="w-full px-2.5 py-1.5 border border-slate-200 rounded-lg bg-white"
                >
                  {departments.map((d) => (
                    <option key={d.id} value={d.id}>{d.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block font-semibold text-slate-600 mb-1">Target Section *</label>
                <select
                  value={importTargetMeta.sectionId}
                  onChange={(e) => setImportTargetMeta({ ...importTargetMeta, sectionId: e.target.value })}
                  className="w-full px-2.5 py-1.5 border border-slate-200 rounded-lg bg-white"
                >
                  {sections.map((sec) => (
                    <option key={sec.id} value={sec.id}>{sec.name}</option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {importStep === 1 && (
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Upload CSV File
                </label>
                <input
                  type="file"
                  accept=".csv,text/csv"
                  onChange={handleFileUpload}
                  className="block w-full text-xs text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Or Paste CSV Data Directly
                </label>
                <textarea
                  rows={8}
                  value={csvRawText}
                  onChange={(e) => setCsvRawText(e.target.value)}
                  className="w-full font-mono text-xs px-3 py-2 border border-slate-200 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                />
                <p className="text-[11px] text-slate-400 mt-1">
                  Format: <code>Student Number, Student Name, Email, Phone</code>
                </p>
              </div>

              <div className="flex justify-end pt-3">
                <button
                  onClick={handleValidateAndPreview}
                  disabled={!csvRawText.trim()}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-blue-600 rounded-lg hover:bg-blue-700 disabled:opacity-50 transition-colors shadow-xs"
                >
                  <FileSpreadsheet className="w-4 h-4" />
                  Validate & Preview Data
                </button>
              </div>
            </div>
          )}

          {importStep === 2 && parsedResult && (
            <div className="space-y-4">
              {/* Validation Feedback */}
              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>
                    <strong>{parsedResult.validRows.length}</strong> valid rows ready to import
                  </span>
                </div>
                <div
                  className={`p-3 rounded-lg border flex items-center gap-2 ${
                    parsedResult.errors.length > 0
                      ? 'bg-rose-50 border-rose-200 text-rose-800'
                      : 'bg-slate-50 border-slate-200 text-slate-600'
                  }`}
                >
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>
                    <strong>{parsedResult.errors.length}</strong> validation errors detected
                  </span>
                </div>
              </div>

              {parsedResult.errors.length > 0 && (
                <div className="p-3 bg-rose-50 rounded-lg border border-rose-200 text-xs space-y-1">
                  <p className="font-semibold text-rose-800">Errors found in file:</p>
                  {parsedResult.errors.map((err, idx) => (
                    <p key={idx} className="text-rose-700">
                      &bull; Row {err.row}: {err.message} ({err.field})
                    </p>
                  ))}
                </div>
              )}

              {/* Table Preview */}
              <div>
                <h5 className="text-xs font-bold text-slate-700 uppercase mb-2">Rows Preview</h5>
                <div className="border border-slate-200 rounded-lg overflow-hidden max-h-56 overflow-y-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                      <tr>
                        <th className="p-2">Roll No</th>
                        <th className="p-2">Name</th>
                        <th className="p-2">Email</th>
                        <th className="p-2">Phone</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {parsedResult.validRows.map((r, i) => (
                        <tr key={i} className="hover:bg-slate-50">
                          <td className="p-2 font-mono font-semibold">{r.studentNumber}</td>
                          <td className="p-2">{r.name}</td>
                          <td className="p-2 text-slate-500">{r.email}</td>
                          <td className="p-2 text-slate-500">{r.phone}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="flex justify-between pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setImportStep(1)}
                  className="px-4 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50"
                >
                  Back to Edit CSV
                </button>
                <button
                  type="button"
                  onClick={handleConfirmImport}
                  disabled={parsedResult.validRows.length === 0}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-blue-600 rounded-lg hover:bg-blue-700 disabled:opacity-50 shadow-xs"
                >
                  Confirm & Import ({parsedResult.validRows.length} Students)
                </button>
              </div>
            </div>
          )}
        </div>
      </Drawer>

      <ConfirmDialog
        isOpen={Boolean(deletingId)}
        onClose={() => setDeletingId(null)}
        onConfirm={handleDeleteConfirm}
        title="Delete Student"
        message="Are you sure you want to delete this student record? Attendance history will also be affected."
        confirmLabel="Delete Student"
        isDestructive={true}
      />
    </div>
  );
};
