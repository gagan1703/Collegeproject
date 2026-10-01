import { Knex } from 'knex';
import bcrypt from 'bcryptjs';
import { v4 as uuidv4 } from 'uuid';

export async function seedDatabase(knex: Knex): Promise<{ instituteId: string; adminEmail: string }> {
  // Check if AITS already exists
  const existingInst = await knex('institutes').where({ code: 'AITS' }).first();
  if (existingInst) {
    return { instituteId: existingInst.id, adminEmail: existingInst.email };
  }

  const instituteId = 'inst-aits-0000-0000-000000000001';
  const adminId = 'usr-admin-0000-0000-000000000001';
  const adminPasswordHash = await bcrypt.hash('Admin@123', 10);
  const teacherPasswordHash = await bcrypt.hash('Teacher@123', 10);

  // 1. Institute
  await knex('institutes').insert({
    id: instituteId,
    name: 'Apex Institute of Technology & Science',
    code: 'AITS',
    email: 'admin@aits.edu',
    phone: '+91 11 2345 6789',
    address: 'Campus 1, Knowledge Park, Tech Valley',
    academic_year: '2026-2027',
    college_working_days: 22,
    warning_threshold: 75,
    critical_threshold: 60,
  });

  // 2. Admin User
  await knex('users').insert({
    id: adminId,
    institute_id: instituteId,
    role: 'admin',
    email: 'admin@aits.edu',
    password_hash: adminPasswordHash,
    name: 'Dean of Academics (Admin)',
    status: 'active',
  });

  // 3. Departments
  const deptCseId = 'dept-cse-0000-0000-000000000001';
  const deptItId = 'dept-it-0000-0000-000000000002';
  const deptEceId = 'dept-ece-0000-0000-000000000003';
  const deptMeId = 'dept-me-0000-0000-000000000004';

  await knex('departments').insert([
    { id: deptCseId, institute_id: instituteId, code: 'CSE', name: 'Computer Science & Engineering', description: 'Computing and software sciences' },
    { id: deptItId, institute_id: instituteId, code: 'IT', name: 'Information Technology', description: 'Cloud architectures and IT systems' },
    { id: deptEceId, institute_id: instituteId, code: 'ECE', name: 'Electronics & Communication', description: 'Embedded systems and communication' },
    { id: deptMeId, institute_id: instituteId, code: 'ME', name: 'Mechanical Engineering', description: 'Thermodynamics, robotics and mechanics' },
  ]);

  // 4. Courses
  const crsBtCseId = 'crs-bt-cse-000-0000-000000000001';
  const crsBtItId = 'crs-bt-it-000-0000-000000000002';
  const crsBtEceId = 'crs-bt-ece-00-0000-000000000003';

  await knex('courses').insert([
    { id: crsBtCseId, institute_id: instituteId, department_id: deptCseId, code: 'BT-CSE', name: 'B.Tech Computer Science & Engineering', duration: 4, degree: 'B.Tech' },
    { id: crsBtItId, institute_id: instituteId, department_id: deptItId, code: 'BT-IT', name: 'B.Tech Information Technology', duration: 4, degree: 'B.Tech' },
    { id: crsBtEceId, institute_id: instituteId, department_id: deptEceId, code: 'BT-ECE', name: 'B.Tech Electronics & Communication', duration: 4, degree: 'B.Tech' },
  ]);

  // 5. Semesters
  const semCse3Id = 'sem-cse-3-0000-0000-000000000001';
  const semCse5Id = 'sem-cse-5-0000-0000-000000000002';

  await knex('semesters').insert([
    { id: semCse3Id, institute_id: instituteId, course_id: crsBtCseId, semester_number: 3, academic_year: '2026-2027', start_date: '2026-08-01', end_date: '2026-12-15' },
    { id: semCse5Id, institute_id: instituteId, course_id: crsBtCseId, semester_number: 5, academic_year: '2026-2027', start_date: '2026-08-01', end_date: '2026-12-15' },
  ]);

  // 6. Sections
  const secCse3aId = 'sec-cse-3a-000-0000-000000000001';
  const secCse3bId = 'sec-cse-3b-000-0000-000000000002';
  const secCse5aId = 'sec-cse-5a-000-0000-000000000003';

  await knex('sections').insert([
    { id: secCse3aId, institute_id: instituteId, semester_id: semCse3Id, name: 'CSE 3A' },
    { id: secCse3bId, institute_id: instituteId, semester_id: semCse3Id, name: 'CSE 3B' },
    { id: secCse5aId, institute_id: instituteId, semester_id: semCse5Id, name: 'CSE 5A' },
  ]);

  // 7. Teachers & linked user accounts
  const teachersData = [
    { id: 'tch-001', empId: 'EMP101', name: 'Prof. Rahul Sharma', email: 'rahul.sharma@aits.edu', phone: '+91 98765 43210', deptId: deptCseId, designation: 'Assistant Professor (Senior Scale)' },
    { id: 'tch-002', empId: 'EMP102', name: 'Dr. Neha Patel', email: 'neha.patel@aits.edu', phone: '+91 98765 43211', deptId: deptCseId, designation: 'Associate Professor' },
    { id: 'tch-003', empId: 'EMP103', name: 'Prof. Amit Verma', email: 'amit.verma@aits.edu', phone: '+91 98765 43212', deptId: deptCseId, designation: 'Assistant Professor' },
    { id: 'tch-004', empId: 'EMP104', name: 'Dr. Priya Nair', email: 'priya.nair@aits.edu', phone: '+91 98765 43213', deptId: deptItId, designation: 'Professor & HOD' },
    { id: 'tch-005', empId: 'EMP105', name: 'Prof. Vikram Malhotra', email: 'vikram.malhotra@aits.edu', phone: '+91 98765 43214', deptId: deptCseId, designation: 'Assistant Professor' },
  ];

  for (const t of teachersData) {
    const userId = uuidv4();
    await knex('users').insert({
      id: userId,
      institute_id: instituteId,
      role: 'teacher',
      email: t.email,
      password_hash: teacherPasswordHash,
      name: t.name,
      status: 'active',
    });

    await knex('teachers').insert({
      id: t.id,
      institute_id: instituteId,
      user_id: userId,
      employee_id: t.empId,
      name: t.name,
      email: t.email,
      phone: t.phone,
      department_id: t.deptId,
      designation: t.designation,
      status: 'active',
    });
  }

  // 8. Subjects
  const subCs301Id = 'sub-cs301-000-0000-000000000001';
  const subCs302Id = 'sub-cs302-000-0000-000000000002';
  const subCs303Id = 'sub-cs303-000-0000-000000000003';
  const subCs304Id = 'sub-cs304-000-0000-000000000004';
  const subCs305Id = 'sub-cs305-000-0000-000000000005';

  await knex('subjects').insert([
    { id: subCs301Id, institute_id: instituteId, code: 'CS301', name: 'Data Structures & Algorithms', credits: 4, description: 'Linear & Non-linear data structures, trees, sorting' },
    { id: subCs302Id, institute_id: instituteId, code: 'CS302', name: 'Computer Organization & Architecture', credits: 4, description: 'Instruction sets, memory hierarchy, pipelining' },
    { id: subCs303Id, institute_id: instituteId, code: 'CS303', name: 'Discrete Mathematics', credits: 3, description: 'Combinatorics, boolean algebra, graph theory' },
    { id: subCs304Id, institute_id: instituteId, code: 'CS304', name: 'Object Oriented Programming with Java', credits: 4, description: 'Polymorphism, exception handling, multithreading' },
    { id: subCs305Id, institute_id: instituteId, code: 'CS305', name: 'Database Management Systems', credits: 4, description: 'Relational model, SQL, normalization, ACID' },
  ]);

  // 9. Subject Assignments (Prof. Rahul Sharma teaches CS301 to BOTH CSE 3A & CSE 3B!)
  await knex('subject_assignments').insert([
    { id: uuidv4(), institute_id: instituteId, subject_id: subCs301Id, course_id: crsBtCseId, semester_id: semCse3Id, section_id: secCse3aId, teacher_id: 'tch-001', academic_year: '2026-2027' },
    { id: uuidv4(), institute_id: instituteId, subject_id: subCs301Id, course_id: crsBtCseId, semester_id: semCse3Id, section_id: secCse3bId, teacher_id: 'tch-001', academic_year: '2026-2027' },
    { id: uuidv4(), institute_id: instituteId, subject_id: subCs302Id, course_id: crsBtCseId, semester_id: semCse3Id, section_id: secCse3aId, teacher_id: 'tch-002', academic_year: '2026-2027' },
    { id: uuidv4(), institute_id: instituteId, subject_id: subCs304Id, course_id: crsBtCseId, semester_id: semCse3Id, section_id: secCse3aId, teacher_id: 'tch-003', academic_year: '2026-2027' },
    { id: uuidv4(), institute_id: instituteId, subject_id: subCs303Id, course_id: crsBtCseId, semester_id: semCse3Id, section_id: secCse3aId, teacher_id: 'tch-005', academic_year: '2026-2027' },
  ]);

  // 10. Students
  const cse3aNames = [
    'Aarav Sharma', 'Ananya Iyer', 'Rohan Gupta', 'Sneha Reddy', 'Vikram Joshi',
    'Ishita Verma', 'Aditya Singhania', 'Diya Mukherjee', 'Kabir Mehta', 'Riya Sen',
    'Aryan Chauhan', 'Pooja Nambiar', 'Siddharth Rao', 'Meera Deshmukh', 'Kunal Bansal',
    'Tanvi Bhatt', 'Nikhil Saxena', 'Shruti Kulkarni'
  ];

  const studentIds: string[] = [];
  for (let i = 0; i < cse3aNames.length; i++) {
    const sId = `std-3a-${i + 1 < 10 ? '0' : ''}${i + 1}`;
    studentIds.push(sId);
    const roll = `2024CSE0${i + 1 < 10 ? '0' : ''}${i + 1}`;
    await knex('students').insert({
      id: sId,
      institute_id: instituteId,
      student_number: roll,
      name: cse3aNames[i],
      email: `${cse3aNames[i].toLowerCase().replace(/\s+/g, '.')}@student.aits.edu`,
      phone: `+91 91234 000${i + 1 < 10 ? '0' : ''}${i + 1}`,
      department_id: deptCseId,
      course_id: crsBtCseId,
      semester_id: semCse3Id,
      section_id: secCse3aId,
      status: 'active',
    });
  }

  // 11. Timetable Entries for Friday & other days
  await knex('timetable_entries').insert([
    { id: uuidv4(), institute_id: instituteId, day: 'Friday', subject_id: subCs301Id, teacher_id: 'tch-001', section_id: secCse3aId, start_time: '09:00', end_time: '10:00', room: 'Room 204' },
    { id: uuidv4(), institute_id: instituteId, day: 'Friday', subject_id: subCs301Id, teacher_id: 'tch-001', section_id: secCse3bId, start_time: '10:00', end_time: '11:00', room: 'Room 204' },
    { id: uuidv4(), institute_id: instituteId, day: 'Friday', subject_id: subCs302Id, teacher_id: 'tch-002', section_id: secCse3aId, start_time: '11:15', end_time: '12:15', room: 'Room 302' },
    { id: uuidv4(), institute_id: instituteId, day: 'Friday', subject_id: subCs304Id, teacher_id: 'tch-003', section_id: secCse3aId, start_time: '13:30', end_time: '14:30', room: 'Lab 2' },
  ]);

  // 12. Teaching Sessions
  // Today's multi-section session (2026-09-11)
  const todaySessionId = 'sess-today-01';
  await knex('teaching_sessions').insert({
    id: todaySessionId,
    institute_id: instituteId,
    date: '2026-09-11',
    subject_id: subCs301Id,
    teacher_id: 'tch-001',
    section_ids: JSON.stringify([secCse3aId, secCse3bId]),
    room: 'Room 204',
    start_time: '09:00',
    end_time: '10:00',
    type: 'regular',
    topic: 'Binary Search Trees & AVL Rotations',
  });

  // Historical sessions in Sept 2026
  const pastDates = ['2026-09-01', '2026-09-03', '2026-09-04', '2026-09-07', '2026-09-08', '2026-09-09', '2026-09-10'];
  for (let i = 0; i < pastDates.length; i++) {
    const pastSessId = `sess-hist-${i + 1}`;
    await knex('teaching_sessions').insert({
      id: pastSessId,
      institute_id: instituteId,
      date: pastDates[i],
      subject_id: subCs301Id,
      teacher_id: 'tch-001',
      section_ids: JSON.stringify([secCse3aId]),
      room: 'Room 204',
      start_time: '09:00',
      end_time: '10:00',
      type: 'regular',
      topic: `Lecture ${i + 1}: Data Structures Core Concepts`,
    });

    // Attendance records for past sessions
    for (let j = 0; j < studentIds.length; j++) {
      const studentId = studentIds[j];
      let isPresent = true;
      // Kunal Bansal (std-3a-15): lower attendance (<60%) for shortage demonstration
      if (j === 14 && i >= 2) isPresent = false;
      // Kabir Mehta (std-3a-09): ~65% (<75% warning)
      else if (j === 8 && (i === 1 || i === 3 || i === 5)) isPresent = false;

      await knex('attendance_records').insert({
        id: uuidv4(),
        institute_id: instituteId,
        teaching_session_id: pastSessId,
        section_id: secCse3aId,
        student_id: studentId,
        status: isPresent ? 'present' : 'absent',
        marked_at: `${pastDates[i]}T10:05:00.000Z`,
        marked_by: 'tch-001',
      });
    }
  }

  return { instituteId, adminEmail: 'admin@aits.edu' };
}
