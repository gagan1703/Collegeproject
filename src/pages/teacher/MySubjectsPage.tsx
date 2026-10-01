import React, { useState, useEffect } from 'react';
import { BookOpen, Layers, Award, Calendar } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { subjectService } from '../../services/subjectService';
import { academicService } from '../../services/academicService';
import { Subject, Section, Course, Semester, SubjectAssignment } from '../../types';
import { LoadingState } from '../../components/common/LoadingState';

interface SubjectCardData {
  subject: Subject;
  sections: Section[];
  course?: Course;
  semester?: Semester;
  academicYear: string;
}

export const MySubjectsPage: React.FC = () => {
  const { currentUser } = useAuth();
  const [subjectCards, setSubjectCards] = useState<SubjectCardData[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const teacherId = currentUser?.teacherId || 'tch-001';

  useEffect(() => {
    loadSubjects();
  }, [teacherId]);

  const loadSubjects = async () => {
    setIsLoading(true);
    try {
      const [assignments, allSubjects, allSections, allCourses, allSemesters] =
        await Promise.all([
          subjectService.getAssignmentsByTeacher(teacherId),
          subjectService.getSubjects(),
          academicService.getSections(),
          academicService.getCourses(),
          academicService.getSemesters(),
        ]);

      // Group assignments by subjectId
      const grouped: Record<string, SubjectAssignment[]> = {};
      assignments.forEach((a) => {
        if (!grouped[a.subjectId]) grouped[a.subjectId] = [];
        grouped[a.subjectId].push(a);
      });

      const cards: SubjectCardData[] = [];
      for (const [subId, asgList] of Object.entries(grouped)) {
        const sub = allSubjects.find((s) => s.id === subId);
        if (!sub) continue;

        const secList = asgList
          .map((a) => allSections.find((sec) => sec.id === a.sectionId))
          .filter(Boolean) as Section[];

        const primaryAsg = asgList[0];
        const crs = allCourses.find((c) => c.id === primaryAsg.courseId);
        const sem = allSemesters.find((s) => s.id === primaryAsg.semesterId);

        cards.push({
          subject: sub,
          sections: secList,
          course: crs,
          semester: sem,
          academicYear: primaryAsg.academicYear,
        });
      }

      setSubjectCards(cards);
    } catch (e) {
      console.error(e);
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return <LoadingState message="Loading your assigned subjects..." rows={4} />;
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-slate-900 tracking-tight">My Teaching Curriculum & Subjects</h2>
        <p className="text-xs text-slate-500 mt-0.5">
          Curriculum subjects assigned to you for academic year 2026-2027
        </p>
      </div>

      {subjectCards.length === 0 ? (
        <div className="bg-white rounded-xl border border-slate-200 p-8 text-center text-slate-500">
          <BookOpen className="w-8 h-8 mx-auto mb-2 text-slate-400" />
          <p className="font-semibold text-sm text-slate-800">No subjects currently allocated</p>
          <p className="text-xs text-slate-400 mt-1">Please reach out to the academic office for allocations.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {subjectCards.map(({ subject, sections, course, semester, academicYear }) => (
            <div
              key={subject.id}
              className="bg-white rounded-xl border border-slate-200/90 p-5 shadow-2xs hover:shadow-xs transition-all"
            >
              <div className="flex items-center justify-between mb-3">
                <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-blue-50 text-blue-700 border border-blue-200">
                  {subject.code}
                </span>
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-slate-600">
                  <Award className="w-3.5 h-3.5 text-amber-500" />
                  {subject.credits} Credits
                </span>
              </div>

              <h3 className="text-base font-bold text-slate-900 mb-1">{subject.name}</h3>
              <p className="text-xs text-slate-500 mb-4 line-clamp-2">
                {subject.description || 'Theory and laboratory components as prescribed by syllabus.'}
              </p>

              <div className="space-y-2 pt-3 border-t border-slate-100 text-xs text-slate-600">
                <div className="flex items-center justify-between">
                  <span className="text-slate-400 font-medium">Affiliated Degree Program:</span>
                  <span className="font-semibold text-slate-800">{course?.name}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-400 font-medium">Semester:</span>
                  <span className="font-semibold text-slate-800">Semester {semester?.semesterNumber}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-400 font-medium">Assigned Class Sections:</span>
                  <div className="flex items-center gap-1.5">
                    {sections.map((sec) => (
                      <span
                        key={sec.id}
                        className="font-bold text-[11px] px-2 py-0.5 rounded bg-purple-50 text-purple-700 border border-purple-200"
                      >
                        {sec.name}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
