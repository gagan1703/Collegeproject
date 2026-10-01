import { Knex } from 'knex';

export async function createSchema(knex: Knex): Promise<void> {
  // 1. Institutes
  if (!(await knex.schema.hasTable('institutes'))) {
    await knex.schema.createTable('institutes', (table) => {
      table.string('id', 36).primary();
      table.string('name', 255).notNullable();
      table.string('code', 50).notNullable().unique();
      table.string('email', 255).notNullable();
      table.string('phone', 50);
      table.text('address');
      table.string('academic_year', 50).notNullable().defaultTo('2026-2027');
      table.integer('college_working_days').notNullable().defaultTo(22);
      table.integer('warning_threshold').notNullable().defaultTo(75);
      table.integer('critical_threshold').notNullable().defaultTo(60);
      table.timestamp('created_at').defaultTo(knex.fn.now());
      table.timestamp('updated_at').defaultTo(knex.fn.now());
    });
  }

  // 2. Users
  if (!(await knex.schema.hasTable('users'))) {
    await knex.schema.createTable('users', (table) => {
      table.string('id', 36).primary();
      table.string('institute_id', 36).notNullable().references('id').inTable('institutes').onDelete('CASCADE');
      table.string('role', 50).notNullable(); // 'admin' | 'teacher'
      table.string('email', 255).notNullable();
      table.string('password_hash', 255).notNullable();
      table.string('name', 255).notNullable();
      table.string('status', 50).notNullable().defaultTo('active');
      table.timestamp('created_at').defaultTo(knex.fn.now());
      table.timestamp('updated_at').defaultTo(knex.fn.now());
      table.unique(['institute_id', 'email']);
    });
  }

  // 3. Departments
  if (!(await knex.schema.hasTable('departments'))) {
    await knex.schema.createTable('departments', (table) => {
      table.string('id', 36).primary();
      table.string('institute_id', 36).notNullable().references('id').inTable('institutes').onDelete('CASCADE');
      table.string('code', 50).notNullable();
      table.string('name', 255).notNullable();
      table.text('description');
      table.timestamp('created_at').defaultTo(knex.fn.now());
      table.timestamp('updated_at').defaultTo(knex.fn.now());
      table.unique(['institute_id', 'code']);
    });
  }

  // 4. Courses
  if (!(await knex.schema.hasTable('courses'))) {
    await knex.schema.createTable('courses', (table) => {
      table.string('id', 36).primary();
      table.string('institute_id', 36).notNullable().references('id').inTable('institutes').onDelete('CASCADE');
      table.string('department_id', 36).notNullable().references('id').inTable('departments').onDelete('CASCADE');
      table.string('code', 50).notNullable();
      table.string('name', 255).notNullable();
      table.integer('duration').notNullable().defaultTo(4);
      table.string('degree', 100).defaultTo('B.Tech');
      table.timestamp('created_at').defaultTo(knex.fn.now());
      table.timestamp('updated_at').defaultTo(knex.fn.now());
      table.unique(['institute_id', 'code']);
    });
  }

  // 5. Semesters
  if (!(await knex.schema.hasTable('semesters'))) {
    await knex.schema.createTable('semesters', (table) => {
      table.string('id', 36).primary();
      table.string('institute_id', 36).notNullable().references('id').inTable('institutes').onDelete('CASCADE');
      table.string('course_id', 36).notNullable().references('id').inTable('courses').onDelete('CASCADE');
      table.integer('semester_number').notNullable();
      table.string('academic_year', 50).notNullable();
      table.string('start_date', 50);
      table.string('end_date', 50);
      table.timestamp('created_at').defaultTo(knex.fn.now());
      table.timestamp('updated_at').defaultTo(knex.fn.now());
    });
  }

  // 6. Sections
  if (!(await knex.schema.hasTable('sections'))) {
    await knex.schema.createTable('sections', (table) => {
      table.string('id', 36).primary();
      table.string('institute_id', 36).notNullable().references('id').inTable('institutes').onDelete('CASCADE');
      table.string('semester_id', 36).notNullable().references('id').inTable('semesters').onDelete('CASCADE');
      table.string('name', 100).notNullable();
      table.timestamp('created_at').defaultTo(knex.fn.now());
      table.timestamp('updated_at').defaultTo(knex.fn.now());
    });
  }

  // 7. Teachers
  if (!(await knex.schema.hasTable('teachers'))) {
    await knex.schema.createTable('teachers', (table) => {
      table.string('id', 36).primary();
      table.string('institute_id', 36).notNullable().references('id').inTable('institutes').onDelete('CASCADE');
      table.string('user_id', 36).references('id').inTable('users').onDelete('SET NULL');
      table.string('employee_id', 100).notNullable();
      table.string('name', 255).notNullable();
      table.string('email', 255).notNullable();
      table.string('phone', 50);
      table.string('department_id', 36).notNullable().references('id').inTable('departments').onDelete('CASCADE');
      table.string('designation', 100).defaultTo('Assistant Professor');
      table.string('status', 50).notNullable().defaultTo('active');
      table.timestamp('created_at').defaultTo(knex.fn.now());
      table.timestamp('updated_at').defaultTo(knex.fn.now());
      table.unique(['institute_id', 'employee_id']);
    });
  }

  // 8. Students
  if (!(await knex.schema.hasTable('students'))) {
    await knex.schema.createTable('students', (table) => {
      table.string('id', 36).primary();
      table.string('institute_id', 36).notNullable().references('id').inTable('institutes').onDelete('CASCADE');
      table.string('student_number', 100).notNullable();
      table.string('name', 255).notNullable();
      table.string('email', 255).notNullable();
      table.string('phone', 50);
      table.string('department_id', 36).notNullable().references('id').inTable('departments').onDelete('CASCADE');
      table.string('course_id', 36).notNullable().references('id').inTable('courses').onDelete('CASCADE');
      table.string('semester_id', 36).notNullable().references('id').inTable('semesters').onDelete('CASCADE');
      table.string('section_id', 36).notNullable().references('id').inTable('sections').onDelete('CASCADE');
      table.string('status', 50).notNullable().defaultTo('active');
      table.timestamp('created_at').defaultTo(knex.fn.now());
      table.timestamp('updated_at').defaultTo(knex.fn.now());
      table.unique(['institute_id', 'student_number']);
    });
  }

  // 9. Subjects
  if (!(await knex.schema.hasTable('subjects'))) {
    await knex.schema.createTable('subjects', (table) => {
      table.string('id', 36).primary();
      table.string('institute_id', 36).notNullable().references('id').inTable('institutes').onDelete('CASCADE');
      table.string('code', 50).notNullable();
      table.string('name', 255).notNullable();
      table.integer('credits').notNullable().defaultTo(4);
      table.text('description');
      table.timestamp('created_at').defaultTo(knex.fn.now());
      table.timestamp('updated_at').defaultTo(knex.fn.now());
      table.unique(['institute_id', 'code']);
    });
  }

  // 10. Subject Assignments
  if (!(await knex.schema.hasTable('subject_assignments'))) {
    await knex.schema.createTable('subject_assignments', (table) => {
      table.string('id', 36).primary();
      table.string('institute_id', 36).notNullable().references('id').inTable('institutes').onDelete('CASCADE');
      table.string('subject_id', 36).notNullable().references('id').inTable('subjects').onDelete('CASCADE');
      table.string('course_id', 36).notNullable().references('id').inTable('courses').onDelete('CASCADE');
      table.string('semester_id', 36).notNullable().references('id').inTable('semesters').onDelete('CASCADE');
      table.string('section_id', 36).notNullable().references('id').inTable('sections').onDelete('CASCADE');
      table.string('teacher_id', 36).notNullable().references('id').inTable('teachers').onDelete('CASCADE');
      table.string('academic_year', 50).notNullable();
      table.timestamp('created_at').defaultTo(knex.fn.now());
      table.timestamp('updated_at').defaultTo(knex.fn.now());
    });
  }

  // 11. Timetable Entries
  if (!(await knex.schema.hasTable('timetable_entries'))) {
    await knex.schema.createTable('timetable_entries', (table) => {
      table.string('id', 36).primary();
      table.string('institute_id', 36).notNullable().references('id').inTable('institutes').onDelete('CASCADE');
      table.string('day', 20).notNullable();
      table.string('subject_id', 36).notNullable().references('id').inTable('subjects').onDelete('CASCADE');
      table.string('teacher_id', 36).notNullable().references('id').inTable('teachers').onDelete('CASCADE');
      table.string('section_id', 36).notNullable().references('id').inTable('sections').onDelete('CASCADE');
      table.string('start_time', 20).notNullable();
      table.string('end_time', 20).notNullable();
      table.string('room', 50).notNullable();
      table.timestamp('created_at').defaultTo(knex.fn.now());
      table.timestamp('updated_at').defaultTo(knex.fn.now());
    });
  }

  // 12. Teaching Sessions
  if (!(await knex.schema.hasTable('teaching_sessions'))) {
    await knex.schema.createTable('teaching_sessions', (table) => {
      table.string('id', 36).primary();
      table.string('institute_id', 36).notNullable().references('id').inTable('institutes').onDelete('CASCADE');
      table.string('date', 20).notNullable();
      table.string('subject_id', 36).notNullable().references('id').inTable('subjects').onDelete('CASCADE');
      table.string('teacher_id', 36).notNullable().references('id').inTable('teachers').onDelete('CASCADE');
      table.text('section_ids').notNullable(); // JSON array string
      table.string('room', 50);
      table.string('start_time', 20);
      table.string('end_time', 20);
      table.string('type', 20).notNullable().defaultTo('regular'); // 'regular' | 'extra'
      table.text('topic');
      table.text('selected_student_ids'); // JSON array string for extra classes
      table.timestamp('created_at').defaultTo(knex.fn.now());
    });
  }

  // 13. Attendance Records
  if (!(await knex.schema.hasTable('attendance_records'))) {
    await knex.schema.createTable('attendance_records', (table) => {
      table.string('id', 36).primary();
      table.string('institute_id', 36).notNullable().references('id').inTable('institutes').onDelete('CASCADE');
      table.string('teaching_session_id', 36).notNullable().references('id').inTable('teaching_sessions').onDelete('CASCADE');
      table.string('section_id', 36).notNullable().references('id').inTable('sections').onDelete('CASCADE');
      table.string('student_id', 36).notNullable().references('id').inTable('students').onDelete('CASCADE');
      table.string('status', 20).notNullable(); // 'present' | 'absent'
      table.timestamp('marked_at').defaultTo(knex.fn.now());
      table.string('marked_by', 36).notNullable();
      table.timestamp('created_at').defaultTo(knex.fn.now());
      table.timestamp('updated_at').defaultTo(knex.fn.now());
      table.unique(['teaching_session_id', 'section_id', 'student_id']);
    });
  }

  // 14. Attendance Edit Audit
  if (!(await knex.schema.hasTable('attendance_edit_audit'))) {
    await knex.schema.createTable('attendance_edit_audit', (table) => {
      table.string('id', 36).primary();
      table.string('institute_id', 36).notNullable().references('id').inTable('institutes').onDelete('CASCADE');
      table.string('attendance_record_id', 36).notNullable();
      table.string('old_status', 20).notNullable();
      table.string('new_status', 20).notNullable();
      table.string('changed_by', 36).notNullable();
      table.text('reason');
      table.timestamp('created_at').defaultTo(knex.fn.now());
    });
  }

  // 15. Audit Logs
  if (!(await knex.schema.hasTable('audit_logs'))) {
    await knex.schema.createTable('audit_logs', (table) => {
      table.string('id', 36).primary();
      table.string('institute_id', 36).notNullable().references('id').inTable('institutes').onDelete('CASCADE');
      table.string('user_id', 36);
      table.string('action', 100).notNullable();
      table.string('target_type', 100);
      table.string('target_id', 100);
      table.text('details');
      table.string('ip_address', 50);
      table.timestamp('created_at').defaultTo(knex.fn.now());
    });
  }

  // 16. Refresh Tokens
  if (!(await knex.schema.hasTable('refresh_tokens'))) {
    await knex.schema.createTable('refresh_tokens', (table) => {
      table.string('id', 36).primary();
      table.string('user_id', 36).notNullable().references('id').inTable('users').onDelete('CASCADE');
      table.string('token_hash', 255).notNullable();
      table.timestamp('expires_at').notNullable();
      table.boolean('revoked').notNullable().defaultTo(false);
      table.timestamp('created_at').defaultTo(knex.fn.now());
    });
  }
}
