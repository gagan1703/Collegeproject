import React, { useState, useEffect } from 'react';
import { Users, Grid3X3, ArrowRight } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { subjectService } from '../../services/subjectService';
import { academicService } from '../../services/academicService';
import { studentService } from '../../services/studentService';
import { Section, Student, Subject } from '../../types';
import { LoadingState } from '../../components/common/LoadingState';
import { Modal } from '../../components/common/Modal';

export const MySectionsPage: React.FC = () => {
  const { currentUser } = useAuth();
  const [sections, setSections] = useState<Section[]>([]);
  const [sectionSubjects, setSectionSubjects] = useState<Record<string, string[]>>({});
  const [studentCounts, setStudentCounts] = useState<Record<string, number>>({});
  const [isLoading, setIsLoading] = useState(true);

  // Student roster modal
  const [selectedSection, setSelectedSection] = useState<Section | null>(null);
  const [rosterStudents, setRosterStudents] = useState<Student[]>([]);

  const teacherId = currentUser?.teacherId || 'tch-001';

  useEffect(() => {
    loadSections();
  }, [teacherId]);

  const loadSections = async () => {
    setIsLoading(true);
    try {
      const [assignments, allSections, allSubjects, allStudents] = await Promise.all([
        subjectService.getAssignmentsByTeacher(teacherId),
        academicService.getSections(),
        subjectService.getSubjects(),
        studentService.getStudents(),
      ]);

      const mySecIds = Array.from(new Set(assignments.map((a) => a.sectionId)));
      const mySecs = allSections.filter((s) => mySecIds.includes(s.id));

      const subMap: Record<string, string[]> = {};
      const countMap: Record<string, number> = {};

      mySecs.forEach((sec) => {
        const asgsForSec = assignments.filter((a) => a.sectionId === sec.id);
        const subNames = asgsForSec
          .map((a) => allSubjects.find((s) => s.id === a.subjectId)?.name)
          .filter(Boolean) as string[];
        subMap[sec.id] = subNames;
        countMap[sec.id] = allStudents.filter((std) => std.sectionId === sec.id).length;
      });

      setSections(mySecs);
      setSectionSubjects(subMap);
      setStudentCounts(countMap);
    } catch (e) {
      console.error(e);
    } finally {
      setIsLoading(false);
    }
  };

  const handleOpenRoster = async (sec: Section) => {
    setSelectedSection(sec);
    const stds = await studentService.getStudentsBySection(sec.id);
    setRosterStudents(stds);
  };

  if (isLoading) {
    return <LoadingState message="Loading your class sections..." rows={4} />;
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-slate-900 tracking-tight">My Teaching Class Sections</h2>
        <p className="text-xs text-slate-500 mt-0.5">
          Student cohorts and classes under your instruction
        </p>
      </div>

      {sections.length === 0 ? (
        <div className="bg-white rounded-xl border border-slate-200 p-8 text-center text-slate-500">
          <Grid3X3 className="w-8 h-8 mx-auto mb-2 text-slate-400" />
          <p className="font-semibold text-sm text-slate-800">No sections assigned</p>
          <p className="text-xs text-slate-400 mt-1">Assignments will appear once academic timetable is finalized.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {sections.map((sec) => (
            <div
              key={sec.id}
              className="bg-white rounded-xl border border-slate-200/90 p-5 shadow-2xs hover:shadow-xs transition-all flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-3">
                  <span className="font-bold text-sm px-3 py-1 rounded bg-purple-50 text-purple-700 border border-purple-200">
                    {sec.name}
                  </span>
                  <span className="inline-flex items-center gap-1.5 text-xs text-slate-600 font-semibold">
                    <Users className="w-4 h-4 text-slate-400" />
                    {studentCounts[sec.id] || 0} Students
                  </span>
                </div>

                <div className="space-y-1.5 mb-4">
                  <span className="text-[11px] font-semibold text-slate-400 uppercase">
                    Subjects Taught in Section:
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {(sectionSubjects[sec.id] || []).map((subName, i) => (
                      <span
                        key={i}
                        className="text-xs font-medium px-2 py-0.5 rounded bg-slate-100 text-slate-700"
                      >
                        {subName}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <button
                onClick={() => handleOpenRoster(sec)}
                className="w-full py-2 text-xs font-semibold text-blue-600 hover:text-blue-700 bg-blue-50/70 hover:bg-blue-100/70 rounded-lg transition-colors inline-flex items-center justify-center gap-1"
              >
                <span>View Student Roster</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Roster Modal */}
      <Modal
        isOpen={Boolean(selectedSection)}
        onClose={() => setSelectedSection(null)}
        title={`Class Roster &bull; ${selectedSection?.name}`}
        subtitle={`${rosterStudents.length} Students enrolled in this section`}
      >
        <div className="border border-slate-200 rounded-xl overflow-hidden max-h-80 overflow-y-auto divide-y divide-slate-100">
          {rosterStudents.map((std, i) => (
            <div key={std.id} className="flex items-center justify-between px-4 py-2.5 text-xs hover:bg-slate-50">
              <div className="flex items-center gap-3">
                <span className="font-mono text-slate-400 w-6 text-center">{i + 1}</span>
                <span className="font-mono font-semibold text-slate-700">{std.studentNumber}</span>
                <span className="font-medium text-slate-900">{std.name}</span>
              </div>
              <span className="text-[11px] text-slate-400">{std.email}</span>
            </div>
          ))}
        </div>
      </Modal>
    </div>
  );
};
