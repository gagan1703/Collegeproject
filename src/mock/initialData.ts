import {
  Institute,
  Department,
  Course,
  Semester,
  Section,
  Subject,
  SubjectAssignment,
  Teacher,
  Student,
  TimetableSlot,
  TeachingSession,
  AttendanceRecord,
  AttendanceThresholds,
} from '../types';

export const initialInstitute: Institute = {
  id: 'inst-001',
  name: 'Apex Institute of Technology & Science',
  code: 'AITS',
  academicYear: '2026-2027',
  collegeWorkingDays: 22,
};

export const initialThresholds: AttendanceThresholds = {
  warningThreshold: 75,
  criticalThreshold: 60,
};

export const initialDepartments: Department[] = [
  { id: 'dept-cse', name: 'Computer Science & Engineering', code: 'CSE', description: 'Computing and software engineering sciences' },
  { id: 'dept-it', name: 'Information Technology', code: 'IT', description: 'Network architectures, cloud systems, and applied IT' },
  { id: 'dept-ece', name: 'Electronics & Communication', code: 'ECE', description: 'Embedded systems, signal processing and communications' },
  { id: 'dept-me', name: 'Mechanical Engineering', code: 'ME', description: 'Thermodynamics, robotics and industrial manufacturing' },
];

export const initialCourses: Course[] = [
  { id: 'crs-bt-cse', departmentId: 'dept-cse', name: 'B.Tech Computer Science & Engineering', code: 'BT-CSE', duration: 4, degree: 'B.Tech' },
  { id: 'crs-bt-it', departmentId: 'dept-it', name: 'B.Tech Information Technology', code: 'BT-IT', duration: 4, degree: 'B.Tech' },
  { id: 'crs-bt-ece', departmentId: 'dept-ece', name: 'B.Tech Electronics & Communication', code: 'BT-ECE', duration: 4, degree: 'B.Tech' },
  { id: 'crs-mca', departmentId: 'dept-cse', name: 'Master of Computer Applications', code: 'MCA', duration: 2, degree: 'Postgraduate' },
];

export const initialSemesters: Semester[] = [
  { id: 'sem-cse-3', courseId: 'crs-bt-cse', semesterNumber: 3, academicYear: '2026-2027', startDate: '2026-08-01', endDate: '2026-12-15' },
  { id: 'sem-cse-5', courseId: 'crs-bt-cse', semesterNumber: 5, academicYear: '2026-2027', startDate: '2026-08-01', endDate: '2026-12-15' },
  { id: 'sem-it-3', courseId: 'crs-bt-it', semesterNumber: 3, academicYear: '2026-2027', startDate: '2026-08-01', endDate: '2026-12-15' },
];

export const initialSections: Section[] = [
  { id: 'sec-cse-3a', semesterId: 'sem-cse-3', name: 'CSE 3A', studentCount: 18 },
  { id: 'sec-cse-3b', semesterId: 'sem-cse-3', name: 'CSE 3B', studentCount: 16 },
  { id: 'sec-cse-5a', semesterId: 'sem-cse-5', name: 'CSE 5A', studentCount: 12 },
  { id: 'sec-it-3a', semesterId: 'sem-it-3', name: 'IT 3A', studentCount: 10 },
];

export const initialSubjects: Subject[] = [
  { id: 'sub-cs301', code: 'CS301', name: 'Data Structures & Algorithms', credits: 4, description: 'Linear/Non-linear structures, graphs, trees, sorting' },
  { id: 'sub-cs302', code: 'CS302', name: 'Computer Organization & Architecture', credits: 4, description: 'Instruction set, pipelining, memory hierarchy' },
  { id: 'sub-cs303', code: 'CS303', name: 'Discrete Mathematics', credits: 3, description: 'Sets, combinatorics, graph theory, boolean logic' },
  { id: 'sub-cs304', code: 'CS304', name: 'Object Oriented Programming with Java', credits: 4, description: 'Classes, polymorphism, exception handling, collections' },
  { id: 'sub-cs305', code: 'CS305', name: 'Database Management Systems', credits: 4, description: 'Relational model, SQL, normalization, ACID properties' },
  { id: 'sub-hs301', code: 'HS301', name: 'Technical & Professional Communication', credits: 2, description: 'Oral and written corporate reporting skills' },
];

export const initialTeachers: Teacher[] = [
  {
    id: 'tch-001',
    employeeId: 'EMP-101',
    name: 'Prof. Rahul Sharma',
    email: 'rahul.sharma@aits.edu',
    phone: '+91 98765 43210',
    departmentId: 'dept-cse',
    status: 'active',
    designation: 'Assistant Professor (Senior Scale)',
  },
  {
    id: 'tch-002',
    employeeId: 'EMP-102',
    name: 'Dr. Neha Patel',
    email: 'neha.patel@aits.edu',
    phone: '+91 98765 43211',
    departmentId: 'dept-cse',
    status: 'active',
    designation: 'Associate Professor',
  },
  {
    id: 'tch-003',
    employeeId: 'EMP-103',
    name: 'Prof. Amit Verma',
    email: 'amit.verma@aits.edu',
    phone: '+91 98765 43212',
    departmentId: 'dept-cse',
    status: 'active',
    designation: 'Assistant Professor',
  },
  {
    id: 'tch-004',
    employeeId: 'EMP-104',
    name: 'Dr. Priya Nair',
    email: 'priya.nair@aits.edu',
    phone: '+91 98765 43213',
    departmentId: 'dept-it',
    status: 'active',
    designation: 'Professor & Head of Department',
  },
  {
    id: 'tch-005',
    employeeId: 'EMP-105',
    name: 'Prof. Vikram Malhotra',
    email: 'vikram.malhotra@aits.edu',
    phone: '+91 98765 43214',
    departmentId: 'dept-cse',
    status: 'active',
    designation: 'Assistant Professor',
  },
];

// Independent Subject Assignments (Subjects never tied permanently to sections)
export const initialSubjectAssignments: SubjectAssignment[] = [
  {
    id: 'asg-001',
    subjectId: 'sub-cs301',
    courseId: 'crs-bt-cse',
    semesterId: 'sem-cse-3',
    sectionId: 'sec-cse-3a',
    teacherId: 'tch-001', // Prof. Rahul Sharma
    academicYear: '2026-2027',
  },
  {
    id: 'asg-002',
    subjectId: 'sub-cs301',
    courseId: 'crs-bt-cse',
    semesterId: 'sem-cse-3',
    sectionId: 'sec-cse-3b',
    teacherId: 'tch-001', // Prof. Rahul Sharma also teaches CSE 3B!
    academicYear: '2026-2027',
  },
  {
    id: 'asg-003',
    subjectId: 'sub-cs302',
    courseId: 'crs-bt-cse',
    semesterId: 'sem-cse-3',
    sectionId: 'sec-cse-3a',
    teacherId: 'tch-002', // Dr. Neha Patel
    academicYear: '2026-2027',
  },
  {
    id: 'asg-004',
    subjectId: 'sub-cs304',
    courseId: 'crs-bt-cse',
    semesterId: 'sem-cse-3',
    sectionId: 'sec-cse-3a',
    teacherId: 'tch-003', // Prof. Amit Verma
    academicYear: '2026-2027',
  },
  {
    id: 'asg-005',
    subjectId: 'sub-cs303',
    courseId: 'crs-bt-cse',
    semesterId: 'sem-cse-3',
    sectionId: 'sec-cse-3a',
    teacherId: 'tch-005', // Prof. Vikram Malhotra
    academicYear: '2026-2027',
  },
  {
    id: 'asg-006',
    subjectId: 'sub-cs305',
    courseId: 'crs-bt-cse',
    semesterId: 'sem-cse-5',
    sectionId: 'sec-cse-5a',
    teacherId: 'tch-001', // Prof. Rahul Sharma also teaches Sem 5
    academicYear: '2026-2027',
  },
];

export const initialStudents: Student[] = [
  // CSE 3A (18 students)
  { id: 'std-3a-01', studentNumber: '2024CSE001', name: 'Aarav Sharma', email: 'aarav.sharma@student.aits.edu', phone: '+91 91234 00001', departmentId: 'dept-cse', courseId: 'crs-bt-cse', semesterId: 'sem-cse-3', sectionId: 'sec-cse-3a', status: 'active' },
  { id: 'std-3a-02', studentNumber: '2024CSE002', name: 'Ananya Iyer', email: 'ananya.iyer@student.aits.edu', phone: '+91 91234 00002', departmentId: 'dept-cse', courseId: 'crs-bt-cse', semesterId: 'sem-cse-3', sectionId: 'sec-cse-3a', status: 'active' },
  { id: 'std-3a-03', studentNumber: '2024CSE003', name: 'Rohan Gupta', email: 'rohan.gupta@student.aits.edu', phone: '+91 91234 00003', departmentId: 'dept-cse', courseId: 'crs-bt-cse', semesterId: 'sem-cse-3', sectionId: 'sec-cse-3a', status: 'active' },
  { id: 'std-3a-04', studentNumber: '2024CSE004', name: 'Sneha Reddy', email: 'sneha.reddy@student.aits.edu', phone: '+91 91234 00004', departmentId: 'dept-cse', courseId: 'crs-bt-cse', semesterId: 'sem-cse-3', sectionId: 'sec-cse-3a', status: 'active' },
  { id: 'std-3a-05', studentNumber: '2024CSE005', name: 'Vikram Joshi', email: 'vikram.joshi@student.aits.edu', phone: '+91 91234 00005', departmentId: 'dept-cse', courseId: 'crs-bt-cse', semesterId: 'sem-cse-3', sectionId: 'sec-cse-3a', status: 'active' },
  { id: 'std-3a-06', studentNumber: '2024CSE006', name: 'Ishita Verma', email: 'ishita.verma@student.aits.edu', phone: '+91 91234 00006', departmentId: 'dept-cse', courseId: 'crs-bt-cse', semesterId: 'sem-cse-3', sectionId: 'sec-cse-3a', status: 'active' },
  { id: 'std-3a-07', studentNumber: '2024CSE007', name: 'Aditya Singhania', email: 'aditya.singhania@student.aits.edu', phone: '+91 91234 00007', departmentId: 'dept-cse', courseId: 'crs-bt-cse', semesterId: 'sem-cse-3', sectionId: 'sec-cse-3a', status: 'active' },
  { id: 'std-3a-08', studentNumber: '2024CSE008', name: 'Diya Mukherjee', email: 'diya.mukherjee@student.aits.edu', phone: '+91 91234 00008', departmentId: 'dept-cse', courseId: 'crs-bt-cse', semesterId: 'sem-cse-3', sectionId: 'sec-cse-3a', status: 'active' },
  { id: 'std-3a-09', studentNumber: '2024CSE009', name: 'Kabir Mehta', email: 'kabir.mehta@student.aits.edu', phone: '+91 91234 00009', departmentId: 'dept-cse', courseId: 'crs-bt-cse', semesterId: 'sem-cse-3', sectionId: 'sec-cse-3a', status: 'active' },
  { id: 'std-3a-10', studentNumber: '2024CSE010', name: 'Riya Sen', email: 'riya.sen@student.aits.edu', phone: '+91 91234 00010', departmentId: 'dept-cse', courseId: 'crs-bt-cse', semesterId: 'sem-cse-3', sectionId: 'sec-cse-3a', status: 'active' },
  { id: 'std-3a-11', studentNumber: '2024CSE011', name: 'Aryan Chauhan', email: 'aryan.chauhan@student.aits.edu', phone: '+91 91234 00011', departmentId: 'dept-cse', courseId: 'crs-bt-cse', semesterId: 'sem-cse-3', sectionId: 'sec-cse-3a', status: 'active' },
  { id: 'std-3a-12', studentNumber: '2024CSE012', name: 'Pooja Nambiar', email: 'pooja.nambiar@student.aits.edu', phone: '+91 91234 00012', departmentId: 'dept-cse', courseId: 'crs-bt-cse', semesterId: 'sem-cse-3', sectionId: 'sec-cse-3a', status: 'active' },
  { id: 'std-3a-13', studentNumber: '2024CSE013', name: 'Siddharth Rao', email: 'siddharth.rao@student.aits.edu', phone: '+91 91234 00013', departmentId: 'dept-cse', courseId: 'crs-bt-cse', semesterId: 'sem-cse-3', sectionId: 'sec-cse-3a', status: 'active' },
  { id: 'std-3a-14', studentNumber: '2024CSE014', name: 'Meera Deshmukh', email: 'meera.deshmukh@student.aits.edu', phone: '+91 91234 00014', departmentId: 'dept-cse', courseId: 'crs-bt-cse', semesterId: 'sem-cse-3', sectionId: 'sec-cse-3a', status: 'active' },
  { id: 'std-3a-15', studentNumber: '2024CSE015', name: 'Kunal Bansal', email: 'kunal.bansal@student.aits.edu', phone: '+91 91234 00015', departmentId: 'dept-cse', courseId: 'crs-bt-cse', semesterId: 'sem-cse-3', sectionId: 'sec-cse-3a', status: 'active' },
  { id: 'std-3a-16', studentNumber: '2024CSE016', name: 'Tanvi Bhatt', email: 'tanvi.bhatt@student.aits.edu', phone: '+91 91234 00016', departmentId: 'dept-cse', courseId: 'crs-bt-cse', semesterId: 'sem-cse-3', sectionId: 'sec-cse-3a', status: 'active' },
  { id: 'std-3a-17', studentNumber: '2024CSE017', name: 'Nikhil Saxena', email: 'nikhil.saxena@student.aits.edu', phone: '+91 91234 00017', departmentId: 'dept-cse', courseId: 'crs-bt-cse', semesterId: 'sem-cse-3', sectionId: 'sec-cse-3a', status: 'active' },
  { id: 'std-3a-18', studentNumber: '2024CSE018', name: 'Shruti Kulkarni', email: 'shruti.kulkarni@student.aits.edu', phone: '+91 91234 00018', departmentId: 'dept-cse', courseId: 'crs-bt-cse', semesterId: 'sem-cse-3', sectionId: 'sec-cse-3a', status: 'active' },

  // CSE 3B (16 students)
  { id: 'std-3b-01', studentNumber: '2024CSE019', name: 'Varun Grover', email: 'varun.grover@student.aits.edu', phone: '+91 91234 00019', departmentId: 'dept-cse', courseId: 'crs-bt-cse', semesterId: 'sem-cse-3', sectionId: 'sec-cse-3b', status: 'active' },
  { id: 'std-3b-02', studentNumber: '2024CSE020', name: 'Kavya Sunder', email: 'kavya.sunder@student.aits.edu', phone: '+91 91234 00020', departmentId: 'dept-cse', courseId: 'crs-bt-cse', semesterId: 'sem-cse-3', sectionId: 'sec-cse-3b', status: 'active' },
  { id: 'std-3b-03', studentNumber: '2024CSE021', name: 'Yashwardhan Roy', email: 'yash.roy@student.aits.edu', phone: '+91 91234 00021', departmentId: 'dept-cse', courseId: 'crs-bt-cse', semesterId: 'sem-cse-3', sectionId: 'sec-cse-3b', status: 'active' },
  { id: 'std-3b-04', studentNumber: '2024CSE022', name: 'Deepika Prasad', email: 'deepika.prasad@student.aits.edu', phone: '+91 91234 00022', departmentId: 'dept-cse', courseId: 'crs-bt-cse', semesterId: 'sem-cse-3', sectionId: 'sec-cse-3b', status: 'active' },
  { id: 'std-3b-05', studentNumber: '2024CSE023', name: 'Manish Tiwari', email: 'manish.tiwari@student.aits.edu', phone: '+91 91234 00023', departmentId: 'dept-cse', courseId: 'crs-bt-cse', semesterId: 'sem-cse-3', sectionId: 'sec-cse-3b', status: 'active' },
  { id: 'std-3b-06', studentNumber: '2024CSE024', name: 'Simran Anand', email: 'simran.anand@student.aits.edu', phone: '+91 91234 00024', departmentId: 'dept-cse', courseId: 'crs-bt-cse', semesterId: 'sem-cse-3', sectionId: 'sec-cse-3b', status: 'active' },
  { id: 'std-3b-07', studentNumber: '2024CSE025', name: 'Devansh Paul', email: 'devansh.paul@student.aits.edu', phone: '+91 91234 00025', departmentId: 'dept-cse', courseId: 'crs-bt-cse', semesterId: 'sem-cse-3', sectionId: 'sec-cse-3b', status: 'active' },
  { id: 'std-3b-08', studentNumber: '2024CSE026', name: 'Prerna Hegde', email: 'prerna.hegde@student.aits.edu', phone: '+91 91234 00026', departmentId: 'dept-cse', courseId: 'crs-bt-cse', semesterId: 'sem-cse-3', sectionId: 'sec-cse-3b', status: 'active' },
  { id: 'std-3b-09', studentNumber: '2024CSE027', name: 'Karthik N', email: 'karthik.n@student.aits.edu', phone: '+91 91234 00027', departmentId: 'dept-cse', courseId: 'crs-bt-cse', semesterId: 'sem-cse-3', sectionId: 'sec-cse-3b', status: 'active' },
  { id: 'std-3b-10', studentNumber: '2024CSE028', name: 'Shreya Ghosh', email: 'shreya.ghosh@student.aits.edu', phone: '+91 91234 00028', departmentId: 'dept-cse', courseId: 'crs-bt-cse', semesterId: 'sem-cse-3', sectionId: 'sec-cse-3b', status: 'active' },
  { id: 'std-3b-11', studentNumber: '2024CSE029', name: 'Harsh Vardhan', email: 'harsh.vardhan@student.aits.edu', phone: '+91 91234 00029', departmentId: 'dept-cse', courseId: 'crs-bt-cse', semesterId: 'sem-cse-3', sectionId: 'sec-cse-3b', status: 'active' },
  { id: 'std-3b-12', studentNumber: '2024CSE030', name: 'Bhavna Menon', email: 'bhavna.menon@student.aits.edu', phone: '+91 91234 00030', departmentId: 'dept-cse', courseId: 'crs-bt-cse', semesterId: 'sem-cse-3', sectionId: 'sec-cse-3b', status: 'active' },
  { id: 'std-3b-13', studentNumber: '2024CSE031', name: 'Chirag Sethi', email: 'chirag.sethi@student.aits.edu', phone: '+91 91234 00031', departmentId: 'dept-cse', courseId: 'crs-bt-cse', semesterId: 'sem-cse-3', sectionId: 'sec-cse-3b', status: 'active' },
  { id: 'std-3b-14', studentNumber: '2024CSE032', name: 'Nandini Das', email: 'nandini.das@student.aits.edu', phone: '+91 91234 00032', departmentId: 'dept-cse', courseId: 'crs-bt-cse', semesterId: 'sem-cse-3', sectionId: 'sec-cse-3b', status: 'active' },
  { id: 'std-3b-15', studentNumber: '2024CSE033', name: 'Tejas Pandey', email: 'tejas.pandey@student.aits.edu', phone: '+91 91234 00033', departmentId: 'dept-cse', courseId: 'crs-bt-cse', semesterId: 'sem-cse-3', sectionId: 'sec-cse-3b', status: 'active' },
  { id: 'std-3b-16', studentNumber: '2024CSE034', name: 'Lavanya Pillai', email: 'lavanya.pillai@student.aits.edu', phone: '+91 91234 00034', departmentId: 'dept-cse', courseId: 'crs-bt-cse', semesterId: 'sem-cse-3', sectionId: 'sec-cse-3b', status: 'active' },
];

export const initialTimetableSlots: TimetableSlot[] = [
  // Friday schedule (Today: 11 September 2026 is Friday!)
  {
    id: 'tt-fri-01',
    day: 'Friday',
    subjectId: 'sub-cs301',
    teacherId: 'tch-001', // Prof. Rahul Sharma
    sectionId: 'sec-cse-3a',
    startTime: '09:00',
    endTime: '10:00',
    room: 'Room 204',
  },
  {
    id: 'tt-fri-02',
    day: 'Friday',
    subjectId: 'sub-cs301',
    teacherId: 'tch-001', // Prof. Rahul Sharma
    sectionId: 'sec-cse-3b',
    startTime: '10:00',
    endTime: '11:00',
    room: 'Room 204',
  },
  {
    id: 'tt-fri-03',
    day: 'Friday',
    subjectId: 'sub-cs302',
    teacherId: 'tch-002', // Dr. Neha Patel
    sectionId: 'sec-cse-3a',
    startTime: '11:15',
    endTime: '12:15',
    room: 'Room 302',
  },
  {
    id: 'tt-fri-04',
    day: 'Friday',
    subjectId: 'sub-cs304',
    teacherId: 'tch-003', // Prof. Amit Verma
    sectionId: 'sec-cse-3a',
    startTime: '13:30',
    endTime: '14:30',
    room: 'Lab 2',
  },
  // Monday
  {
    id: 'tt-mon-01',
    day: 'Monday',
    subjectId: 'sub-cs301',
    teacherId: 'tch-001',
    sectionId: 'sec-cse-3a',
    startTime: '09:00',
    endTime: '10:00',
    room: 'Room 204',
  },
  // Wednesday
  {
    id: 'tt-wed-01',
    day: 'Wednesday',
    subjectId: 'sub-cs301',
    teacherId: 'tch-001',
    sectionId: 'sec-cse-3a',
    startTime: '11:15',
    endTime: '12:15',
    room: 'Room 204',
  },
];

// Seed historical sessions and today's session (2026-09-11)
export const initialTeachingSessions: TeachingSession[] = [
  // Today's multi-section session for Prof. Rahul Sharma: Data Structures
  {
    id: 'sess-today-01',
    date: '2026-09-11',
    subjectId: 'sub-cs301',
    teacherId: 'tch-001',
    sectionIds: ['sec-cse-3a', 'sec-cse-3b'], // Multi-section teaching session
    room: 'Room 204',
    startTime: '09:00',
    endTime: '10:00',
    type: 'regular',
    topic: 'Binary Search Trees & AVL Rotations',
    createdAt: '2026-09-11T08:30:00.000Z',
  },
  // Today's COA session for Dr. Neha Patel
  {
    id: 'sess-today-02',
    date: '2026-09-11',
    subjectId: 'sub-cs302',
    teacherId: 'tch-002',
    sectionIds: ['sec-cse-3a'],
    room: 'Room 302',
    startTime: '11:15',
    endTime: '12:15',
    type: 'regular',
    topic: 'Cache Memory Mapping Functions',
    createdAt: '2026-09-11T10:00:00.000Z',
  },
  // Today's OOP Java for Prof. Amit Verma
  {
    id: 'sess-today-03',
    date: '2026-09-11',
    subjectId: 'sub-cs304',
    teacherId: 'tch-003',
    sectionIds: ['sec-cse-3a'],
    room: 'Lab 2',
    startTime: '13:30',
    endTime: '14:30',
    type: 'regular',
    topic: 'Java Generics & Lambda Expressions',
    createdAt: '2026-09-11T12:00:00.000Z',
  },

  // Past Historical Sessions in September 2026 (for analytics & history)
  {
    id: 'sess-hist-01',
    date: '2026-09-01',
    subjectId: 'sub-cs301',
    teacherId: 'tch-001',
    sectionIds: ['sec-cse-3a'],
    room: 'Room 204',
    startTime: '09:00',
    endTime: '10:00',
    type: 'regular',
    topic: 'Introduction to Asymptotic Notations',
    createdAt: '2026-09-01T08:30:00.000Z',
  },
  {
    id: 'sess-hist-02',
    date: '2026-09-03',
    subjectId: 'sub-cs301',
    teacherId: 'tch-001',
    sectionIds: ['sec-cse-3a'],
    room: 'Room 204',
    startTime: '09:00',
    endTime: '10:00',
    type: 'regular',
    topic: 'Arrays and Stacks Implementation',
    createdAt: '2026-09-03T08:30:00.000Z',
  },
  {
    id: 'sess-hist-03',
    date: '2026-09-04',
    subjectId: 'sub-cs301',
    teacherId: 'tch-001',
    sectionIds: ['sec-cse-3a'],
    room: 'Room 204',
    startTime: '09:00',
    endTime: '10:00',
    type: 'regular',
    topic: 'Queue and Circular Queues',
    createdAt: '2026-09-04T08:30:00.000Z',
  },
  {
    id: 'sess-hist-04',
    date: '2026-09-07',
    subjectId: 'sub-cs301',
    teacherId: 'tch-001',
    sectionIds: ['sec-cse-3a'],
    room: 'Room 204',
    startTime: '09:00',
    endTime: '10:00',
    type: 'regular',
    topic: 'Singly and Doubly Linked Lists',
    createdAt: '2026-09-07T08:30:00.000Z',
  },
  {
    id: 'sess-hist-05',
    date: '2026-09-08',
    subjectId: 'sub-cs301',
    teacherId: 'tch-001',
    sectionIds: ['sec-cse-3a'],
    room: 'Room 204',
    startTime: '09:00',
    endTime: '10:00',
    type: 'regular',
    topic: 'Circular Linked Lists & Applications',
    createdAt: '2026-09-08T08:30:00.000Z',
  },
  {
    id: 'sess-hist-06',
    date: '2026-09-09',
    subjectId: 'sub-cs301',
    teacherId: 'tch-001',
    sectionIds: ['sec-cse-3a'],
    room: 'Room 204',
    startTime: '11:15',
    endTime: '12:15',
    type: 'regular',
    topic: 'Tree Traversal Techniques: Inorder, Preorder, Postorder',
    createdAt: '2026-09-09T10:30:00.000Z',
  },
  {
    id: 'sess-hist-07',
    date: '2026-09-10',
    subjectId: 'sub-cs301',
    teacherId: 'tch-001',
    sectionIds: ['sec-cse-3a'],
    room: 'Room 204',
    startTime: '09:00',
    endTime: '10:00',
    type: 'regular',
    topic: 'Binary Search Trees Insert & Delete Operations',
    createdAt: '2026-09-10T08:30:00.000Z',
  },
  // Example Extra Class on 2026-09-05 (Saturday) - only 6 students selected
  {
    id: 'sess-hist-extra-01',
    date: '2026-09-05',
    subjectId: 'sub-cs301',
    teacherId: 'tch-001',
    sectionIds: ['sec-cse-3a'],
    room: 'Room 204',
    startTime: '14:00',
    endTime: '15:30',
    type: 'extra',
    topic: 'Doubt Clearing & Recursion Deep Dive (Remedial)',
    selectedStudentIds: ['std-3a-03', 'std-3a-05', 'std-3a-09', 'std-3a-11', 'std-3a-15', 'std-3a-17'],
    createdAt: '2026-09-05T13:30:00.000Z',
  },
];

// Generate realistic attendance records for past sessions
// Let std-3a-15 (Kunal Bansal) have lower attendance (<60%) for shortage testing
// Let std-3a-09 (Kabir Mehta) have 65% (<75%)
// Let std-3a-01 (Aarav) and others have >85%
function generateSeedAttendanceRecords(): AttendanceRecord[] {
  const records: AttendanceRecord[] = [];
  const historicalSessionIds = [
    'sess-hist-01',
    'sess-hist-02',
    'sess-hist-03',
    'sess-hist-04',
    'sess-hist-05',
    'sess-hist-06',
    'sess-hist-07',
  ];

  const cse3aStudents = initialStudents.filter((s) => s.sectionId === 'sec-cse-3a');

  historicalSessionIds.forEach((sessionId, index) => {
    cse3aStudents.forEach((student) => {
      let isPresent = true;
      // Kunal Bansal (<60%)
      if (student.id === 'std-3a-15' && index >= 2) {
        isPresent = false;
      }
      // Kabir Mehta (<75%)
      else if (student.id === 'std-3a-09' && (index === 1 || index === 3 || index === 6)) {
        isPresent = false;
      }
      // Aryan Chauhan (occasional absence)
      else if (student.id === 'std-3a-11' && (index === 2 || index === 5)) {
        isPresent = false;
      }
      // General random occasional absence
      else if (index === 4 && (student.id === 'std-3a-04' || student.id === 'std-3a-12')) {
        isPresent = false;
      }

      records.push({
        id: `att-seed-${sessionId}-${student.id}`,
        teachingSessionId: sessionId,
        sectionId: 'sec-cse-3a',
        studentId: student.id,
        status: isPresent ? 'present' : 'absent',
        markedAt: `2026-09-0${index + 1}T10:05:00.000Z`,
        markedBy: 'tch-001',
      });
    });
  });

  // Extra class records
  const extraStudentIds = ['std-3a-03', 'std-3a-05', 'std-3a-09', 'std-3a-11', 'std-3a-15', 'std-3a-17'];
  extraStudentIds.forEach((studentId, idx) => {
    records.push({
      id: `att-seed-extra-${studentId}`,
      teachingSessionId: 'sess-hist-extra-01',
      sectionId: 'sec-cse-3a',
      studentId: studentId,
      status: idx === 4 ? 'absent' : 'present', // 5 present, 1 absent
      markedAt: '2026-09-05T15:35:00.000Z',
      markedBy: 'tch-001',
    });
  });

  // Completed session for today: Dr. Neha Patel's COA (marked earlier today)
  cse3aStudents.forEach((student, idx) => {
    records.push({
      id: `att-seed-today-coa-${student.id}`,
      teachingSessionId: 'sess-today-02',
      sectionId: 'sec-cse-3a',
      studentId: student.id,
      status: idx === 5 || idx === 14 ? 'absent' : 'present',
      markedAt: '2026-09-11T12:20:00.000Z',
      markedBy: 'tch-002',
    });
  });

  return records;
}

export const initialAttendanceRecords: AttendanceRecord[] = generateSeedAttendanceRecords();
