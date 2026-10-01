import * as xlsx from 'xlsx';
import bcrypt from 'bcryptjs';
import { v4 as uuidv4 } from 'uuid';
import { db } from '../config/knex';
import { logAuditAction } from './audit.service';
import { sanitizeSpreadsheetField } from '../utils/sanitize';

export interface ColumnMapping {
  targetField: string;
  sourceColumn: string;
}

export interface ImportPreviewRow {
  rowNumber: number;
  data: Record<string, any>;
  errors: string[];
  isDuplicateInFile: boolean;
  isDuplicateInDatabase: boolean;
}

export interface ImportPreviewResult {
  targetType: 'teachers' | 'students';
  totalRows: number;
  validRows: number;
  invalidRows: number;
  duplicateRows: number;
  sampleRows: ImportPreviewRow[];
  headers: string[];
  detectedMappings: Record<string, string>;
}

export class ImportService {
  // Common header aliases for smart column auto-mapping
  private teacherAliases: Record<string, string[]> = {
    employeeId: ['employeeid', 'employee_id', 'empid', 'emp_id', 'facultyid', 'faculty_id', 'id'],
    name: ['fullname', 'full_name', 'name', 'facultyname', 'teachername', 'faculty_name', 'teacher_name'],
    email: ['officialemail', 'official_email', 'email', 'emailaddress', 'email_address', 'mail'],
    phone: ['phone', 'phonenumber', 'phone_number', 'mobile', 'mobileno', 'contact'],
    departmentCode: ['departmentcode', 'department_code', 'deptcode', 'dept_code', 'department', 'dept'],
    designation: ['designation', 'role', 'title', 'position'],
  };

  private studentAliases: Record<string, string[]> = {
    studentNumber: ['studentnumber', 'student_number', 'rollno', 'roll_no', 'rollnumber', 'roll_number', 'regno', 'registration_number', 'enrollmentno'],
    name: ['fullname', 'full_name', 'name', 'studentname', 'student_name'],
    email: ['email', 'emailaddress', 'studentemail', 'mail'],
    phone: ['phone', 'phonenumber', 'phone_number', 'mobile', 'contact'],
    departmentCode: ['departmentcode', 'department_code', 'deptcode', 'dept_code', 'department', 'dept'],
    courseCode: ['coursecode', 'course_code', 'course', 'program', 'degree'],
    semesterNumber: ['semesternumber', 'semester_number', 'semester', 'sem', 'term'],
    sectionName: ['sectionname', 'section_name', 'section', 'sec', 'class_section'],
  };

  /**
   * Parse uploaded buffer (CSV or XLSX) into raw headers and rows
   */
  public parseBuffer(buffer: Buffer): { headers: string[]; rows: Record<string, any>[] } {
    const workbook = xlsx.read(buffer, { type: 'buffer' });
    const firstSheetName = workbook.SheetNames[0];
    if (!firstSheetName) {
      throw new Error('Uploaded spreadsheet file has no sheets.');
    }

    const worksheet = workbook.Sheets[firstSheetName];
    // sheet_to_json returns array of objects using first row as keys
    const rawRows: any[] = xlsx.utils.sheet_to_json(worksheet, { defval: '' });
    if (rawRows.length === 0) {
      throw new Error('Uploaded sheet contains no data rows.');
    }

    const headers = Object.keys(rawRows[0]);
    return { headers, rows: rawRows };
  }

  /**
   * Auto-detect column mappings based on header name similarity
   */
  public autoDetectMappings(targetType: 'teachers' | 'students', headers: string[]): Record<string, string> {
    const aliases = targetType === 'teachers' ? this.teacherAliases : this.studentAliases;
    const mappings: Record<string, string> = {};

    for (const [targetField, synonymList] of Object.entries(aliases)) {
      for (const h of headers) {
        const normalized = h.toLowerCase().replace(/[^a-z0-9]/g, '');
        if (synonymList.some((syn) => syn.replace(/[^a-z0-9]/g, '') === normalized)) {
          mappings[targetField] = h;
          break;
        }
      }
    }

    return mappings;
  }

  /**
   * Validate and generate preview with conflict detection
   */
  public async previewImport(
    instituteId: string,
    targetType: 'teachers' | 'students',
    headers: string[],
    rawRows: Record<string, any>[],
    userMappings?: Record<string, string>
  ): Promise<ImportPreviewResult> {
    const mappings = userMappings && Object.keys(userMappings).length > 0
      ? userMappings
      : this.autoDetectMappings(targetType, headers);

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const seenPrimaryKeys = new Set<string>();

    // Preload database keys for fast checking
    const existingDbKeys = new Set<string>();
    if (targetType === 'teachers') {
      const existing = await db('teachers')
        .where({ institute_id: instituteId })
        .select('employee_id');
      existing.forEach((r) => existingDbKeys.add(r.employee_id.toUpperCase()));
    } else {
      const existing = await db('students')
        .where({ institute_id: instituteId })
        .select('student_number');
      existing.forEach((r) => existingDbKeys.add(r.student_number.toUpperCase()));
    }

    // Preload departments/courses/semesters/sections for validation
    const departments = await db('departments').where({ institute_id: instituteId });
    const deptCodes = new Set(departments.map((d) => d.code.toUpperCase()));
    const deptIds = new Set(departments.map((d) => d.id));

    let validCount = 0;
    let invalidCount = 0;
    let duplicateCount = 0;

    const sampleRows: ImportPreviewRow[] = [];

    for (let i = 0; i < rawRows.length; i++) {
      const raw = rawRows[i];
      const rowErrors: string[] = [];
      const mappedData: Record<string, any> = {};

      for (const [targetField, sourceCol] of Object.entries(mappings)) {
        mappedData[targetField] = raw[sourceCol] !== undefined ? String(raw[sourceCol]).trim() : '';
      }

      let isDuplicateInFile = false;
      let isDuplicateInDatabase = false;

      if (targetType === 'teachers') {
        const empId = mappedData.employeeId ? mappedData.employeeId.toUpperCase() : '';
        if (!empId) {
          rowErrors.push('Employee ID is required');
        } else {
          if (seenPrimaryKeys.has(empId)) {
            isDuplicateInFile = true;
            rowErrors.push(`Duplicate Employee ID "${empId}" found in file`);
          } else {
            seenPrimaryKeys.add(empId);
          }
          if (existingDbKeys.has(empId)) {
            isDuplicateInDatabase = true;
          }
        }

        if (!mappedData.name) rowErrors.push('Faculty Name is required');
        if (!mappedData.email) {
          rowErrors.push('Official Email is required');
        } else if (!emailRegex.test(mappedData.email)) {
          rowErrors.push('Invalid email address format');
        }

        if (mappedData.departmentCode) {
          const deptVal = mappedData.departmentCode.toUpperCase();
          if (!deptCodes.has(deptVal) && !deptIds.has(mappedData.departmentCode)) {
            rowErrors.push(`Department "${mappedData.departmentCode}" does not exist`);
          }
        }
      } else {
        // Students
        const roll = mappedData.studentNumber ? mappedData.studentNumber.toUpperCase() : '';
        if (!roll) {
          rowErrors.push('Roll / Student Number is required');
        } else {
          if (seenPrimaryKeys.has(roll)) {
            isDuplicateInFile = true;
            rowErrors.push(`Duplicate Roll Number "${roll}" found in file`);
          } else {
            seenPrimaryKeys.add(roll);
          }
          if (existingDbKeys.has(roll)) {
            isDuplicateInDatabase = true;
          }
        }

        if (!mappedData.name) rowErrors.push('Student Name is required');
        if (!mappedData.email) {
          rowErrors.push('Student Email is required');
        } else if (!emailRegex.test(mappedData.email)) {
          rowErrors.push('Invalid email address format');
        }
      }

      if (isDuplicateInFile || isDuplicateInDatabase) {
        duplicateCount++;
      }

      if (rowErrors.length > 0) {
        invalidCount++;
      } else {
        validCount++;
      }

      sampleRows.push({
        rowNumber: i + 1,
        data: mappedData,
        errors: rowErrors,
        isDuplicateInFile,
        isDuplicateInDatabase,
      });
    }

    return {
      targetType,
      totalRows: rawRows.length,
      validRows: validCount,
      invalidRows: invalidCount,
      duplicateRows: duplicateCount,
      sampleRows,
      headers,
      detectedMappings: mappings,
    };
  }

  /**
   * Execute atomic batch import with duplicate resolution (skip, update, cancel)
   */
  public async executeImport(
    instituteId: string,
    options: {
      targetType: 'teachers' | 'students';
      rows: Record<string, any>[];
      duplicateAction: 'skip' | 'update' | 'cancel';
      defaultMeta?: {
        departmentId?: string;
        courseId?: string;
        semesterId?: string;
        sectionId?: string;
      };
      performedByUserId?: string;
    }
  ) {
    const { targetType, rows, duplicateAction, defaultMeta, performedByUserId } = options;

    const departments = await db('departments').where({ institute_id: instituteId });
    const deptByCode = new Map(departments.map((d) => [d.code.toUpperCase(), d.id]));
    const defaultPasswordHash = await bcrypt.hash('Teacher@123', 10);

    let importedCount = 0;
    let updatedCount = 0;
    let skippedCount = 0;
    const failedRows: { rowNumber: number; data: any; reason: string }[] = [];

    await db.transaction(async (trx) => {
      if (targetType === 'teachers') {
        // Fetch existing teachers
        const existingTeachers = await trx('teachers')
          .where({ institute_id: instituteId })
          .select('id', 'employee_id', 'user_id');
        const existingMap = new Map(existingTeachers.map((t) => [t.employee_id.toUpperCase(), t]));

        for (let i = 0; i < rows.length; i++) {
          const row = rows[i];
          const empId = (row.employeeId || '').trim().toUpperCase();
          const name = (row.name || '').trim();
          const email = (row.email || '').trim().toLowerCase();
          const phone = (row.phone || '').trim() || null;
          const designation = (row.designation || '').trim() || 'Assistant Professor';

          if (!empId || !name || !email) {
            failedRows.push({ rowNumber: i + 1, data: row, reason: 'Missing required fields (employeeId, name, email)' });
            continue;
          }

          // Resolve department
          let departmentId = defaultMeta?.departmentId;
          if (row.departmentCode) {
            const resolved = deptByCode.get(row.departmentCode.trim().toUpperCase());
            if (resolved) departmentId = resolved;
            else if (departments.some((d) => d.id === row.departmentCode)) {
              departmentId = row.departmentCode;
            }
          }
          if (!departmentId && departments.length > 0) {
            departmentId = departments[0].id;
          }

          if (!departmentId) {
            failedRows.push({ rowNumber: i + 1, data: row, reason: 'No valid department specified or found' });
            continue;
          }

          const existing = existingMap.get(empId);
          if (existing) {
            if (duplicateAction === 'cancel') {
              throw new Error(`Import cancelled: Duplicate Employee ID "${empId}" encountered.`);
            } else if (duplicateAction === 'skip') {
              skippedCount++;
              continue;
            } else if (duplicateAction === 'update') {
              await trx('teachers')
                .where({ id: existing.id })
                .update({
                  name,
                  email,
                  phone,
                  department_id: departmentId,
                  designation,
                  updated_at: trx.fn.now(),
                });

              if (existing.user_id) {
                await trx('users')
                  .where({ id: existing.user_id })
                  .update({ name, email, updated_at: trx.fn.now() });
              }
              updatedCount++;
              continue;
            }
          }

          // Insert new teacher & user
          const teacherId = uuidv4();
          const userId = uuidv4();

          await trx('users').insert({
            id: userId,
            institute_id: instituteId,
            role: 'teacher',
            email,
            password_hash: defaultPasswordHash,
            name,
            status: 'active',
          });

          await trx('teachers').insert({
            id: teacherId,
            institute_id: instituteId,
            user_id: userId,
            employee_id: empId,
            name,
            email,
            phone,
            department_id: departmentId,
            designation,
            status: 'active',
          });

          existingMap.set(empId, { id: teacherId, employee_id: empId, user_id: userId });
          importedCount++;
        }
      } else {
        // Students import
        const courses = await trx('courses').where({ institute_id: instituteId });
        const semesters = await trx('semesters').where({ institute_id: instituteId });
        const sections = await trx('sections').where({ institute_id: instituteId });

        const courseByCode = new Map(courses.map((c) => [c.code.toUpperCase(), c.id]));
        const sectionByName = new Map(sections.map((s) => [s.name.toUpperCase(), s.id]));

        const existingStudents = await trx('students')
          .where({ institute_id: instituteId })
          .select('id', 'student_number');
        const existingMap = new Map(existingStudents.map((s) => [s.student_number.toUpperCase(), s.id]));

        for (let i = 0; i < rows.length; i++) {
          const row = rows[i];
          const roll = (row.studentNumber || '').trim().toUpperCase();
          const name = (row.name || '').trim();
          const email = (row.email || '').trim().toLowerCase();
          const phone = (row.phone || '').trim() || null;

          if (!roll || !name || !email) {
            failedRows.push({ rowNumber: i + 1, data: row, reason: 'Missing required fields (studentNumber, name, email)' });
            continue;
          }

          let deptId = defaultMeta?.departmentId || (departments[0]?.id ?? '');
          if (row.departmentCode && deptByCode.has(row.departmentCode.trim().toUpperCase())) {
            deptId = deptByCode.get(row.departmentCode.trim().toUpperCase())!;
          }

          let crsId = defaultMeta?.courseId || (courses[0]?.id ?? '');
          if (row.courseCode && courseByCode.has(row.courseCode.trim().toUpperCase())) {
            crsId = courseByCode.get(row.courseCode.trim().toUpperCase())!;
          }

          let semId = defaultMeta?.semesterId || (semesters[0]?.id ?? '');
          let secId = defaultMeta?.sectionId || (sections[0]?.id ?? '');
          if (row.sectionName && sectionByName.has(row.sectionName.trim().toUpperCase())) {
            secId = sectionByName.get(row.sectionName.trim().toUpperCase())!;
          }

          const existingStudentId = existingMap.get(roll);
          if (existingStudentId) {
            if (duplicateAction === 'cancel') {
              throw new Error(`Import cancelled: Duplicate Student Number "${roll}" encountered.`);
            } else if (duplicateAction === 'skip') {
              skippedCount++;
              continue;
            } else if (duplicateAction === 'update') {
              await trx('students')
                .where({ id: existingStudentId })
                .update({
                  name,
                  email,
                  phone,
                  department_id: deptId,
                  course_id: crsId,
                  semester_id: semId,
                  section_id: secId,
                  updated_at: trx.fn.now(),
                });
              updatedCount++;
              continue;
            }
          }

          const studentId = uuidv4();
          await trx('students').insert({
            id: studentId,
            institute_id: instituteId,
            student_number: roll,
            name,
            email,
            phone,
            department_id: deptId,
            course_id: crsId,
            semester_id: semId,
            section_id: secId,
            status: 'active',
          });

          existingMap.set(roll, studentId);
          importedCount++;
        }
      }
    });

    if (performedByUserId) {
      await logAuditAction({
        instituteId,
        userId: performedByUserId,
        action: `IMPORT_${targetType.toUpperCase()}`,
        targetType,
        details: { importedCount, updatedCount, skippedCount, failedCount: failedRows.length, duplicateAction },
      });
    }

    return {
      success: true,
      importedCount,
      updatedCount,
      skippedCount,
      failedCount: failedRows.length,
      failedRows,
    };
  }

  /**
   * Generates downloadable CSV / Excel templates with sample data
   */
  public generateTemplate(targetType: 'teachers' | 'students', format: 'csv' | 'xlsx'): Buffer {
    let headers: string[] = [];
    let sampleData: Record<string, string>[] = [];

    if (targetType === 'teachers') {
      headers = ['Employee ID', 'Full Name', 'Official Email', 'Phone Number', 'Department Code', 'Designation'];
      sampleData = [
        {
          'Employee ID': 'EMP106',
          'Full Name': 'Dr. Sunita Rao',
          'Official Email': 'sunita.rao@aits.edu',
          'Phone Number': '+91 98765 43220',
          'Department Code': 'CSE',
          'Designation': 'Associate Professor',
        },
        {
          'Employee ID': 'EMP107',
          'Full Name': 'Prof. Rajesh Khanna',
          'Official Email': 'rajesh.khanna@aits.edu',
          'Phone Number': '+91 98765 43221',
          'Department Code': 'IT',
          'Designation': 'Assistant Professor',
        },
      ];
    } else {
      headers = ['Roll Number', 'Full Name', 'Email', 'Phone Number', 'Department Code', 'Course Code', 'Semester Number', 'Section Name'];
      sampleData = [
        {
          'Roll Number': '2024CSE021',
          'Full Name': 'Kavya Raman',
          'Email': 'kavya.raman@student.aits.edu',
          'Phone Number': '+91 91234 00021',
          'Department Code': 'CSE',
          'Course Code': 'BT-CSE',
          'Semester Number': '3',
          'Section Name': 'CSE 3A',
        },
        {
          'Roll Number': '2024CSE022',
          'Full Name': 'Manish Kothari',
          'Email': 'manish.kothari@student.aits.edu',
          'Phone Number': '+91 91234 00022',
          'Department Code': 'CSE',
          'Course Code': 'BT-CSE',
          'Semester Number': '3',
          'Section Name': 'CSE 3A',
        },
      ];
    }

    const worksheet = xlsx.utils.json_to_sheet(sampleData, { header: headers });
    const workbook = xlsx.utils.book_new();
    xlsx.utils.book_append_sheet(workbook, worksheet, `${targetType.toUpperCase()}_TEMPLATE`);

    if (format === 'csv') {
      const csvStr = xlsx.utils.sheet_to_csv(worksheet);
      return Buffer.from(csvStr, 'utf-8');
    } else {
      return xlsx.write(workbook, { type: 'buffer', bookType: 'xlsx' });
    }
  }

  /**
   * Generates downloadable CSV of failed rows with error reasons
   */
  public generateErrorReport(failedRows: { rowNumber: number; data: any; reason: string }[]): string {
    const lines: string[] = [];
    lines.push('"Row Number","Error Reason","Raw Data"');

    for (const f of failedRows) {
      const rawJson = JSON.stringify(f.data).replace(/"/g, '""');
      lines.push(`${f.rowNumber},"${sanitizeSpreadsheetField(f.reason)}","${rawJson}"`);
    }

    return lines.join('\r\n');
  }
}

export const importService = new ImportService();
