import "dotenv/config";
import { fileURLToPath } from "node:url";
import bcrypt from "bcryptjs";
import pg from "pg";

const { Pool } = pg;

const DEMO_PASSWORD = "Password123!";

/**
 * Idempotently populates demo classes, subjects, users, students, teachers,
 * parent-student links, grades, schedules, payments, notes, and school events.
 */
export async function seedDatabase(connectionString = process.env.DATABASE_URL) {
  if (!connectionString) {
    throw new Error("DATABASE_URL environment variable is required to seed.");
  }

  const pool = new Pool({ connectionString });
  const client = await pool.connect();

  try {
    await client.query("BEGIN");
    const passwordHash = await bcrypt.hash(DEMO_PASSWORD, 10);

    // 1. Classes (Grades 5-8, Sections A & B)
    const classMap = new Map();
    for (const gradeLevel of [5, 6, 7, 8]) {
      for (const section of ["A", "B"]) {
        const { rows } = await client.query(
          `INSERT INTO classes (grade_level, section)
           VALUES ($1, $2)
           ON CONFLICT (grade_level, section) DO UPDATE SET section = EXCLUDED.section
           RETURNING id, label`,
          [gradeLevel, section]
        );
        classMap.set(rows[0].label, rows[0].id);
      }
    }

    // 2. Subjects
    const subjectSeeds = [
      ["Maths", "MTH"],
      ["English", "ENG"],
      ["Chemistry", "CHM"],
      ["Physics", "PHY"],
      ["Biology", "BIO"],
      ["Amharic", "AMH"],
    ];
    const subjectMap = new Map();
    for (const [name, code] of subjectSeeds) {
      const { rows } = await client.query(
        `INSERT INTO subjects (name, code)
         VALUES ($1, $2)
         ON CONFLICT (name) DO UPDATE SET code = EXCLUDED.code
         RETURNING id, name`,
        [name, code]
      );
      subjectMap.set(rows[0].name, rows[0].id);
    }

    // Helper for upserting users
    const upsertUser = async ({ email, role, fullName }) => {
      const { rows } = await client.query(
        `INSERT INTO users (email, password_hash, role, full_name)
         VALUES ($1, $2, $3, $4)
         ON CONFLICT (email) DO UPDATE
           SET role = EXCLUDED.role,
               full_name = EXCLUDED.full_name
         RETURNING id`,
        [email, passwordHash, role, fullName]
      );
      return rows[0].id;
    };

    // 3. Admin & Parent demo users
    await upsertUser({
      email: "admin@srms-academy.edu",
      role: "admin",
      fullName: "Admin User",
    });

    const parentUserId = await upsertUser({
      email: "parent@srms-academy.edu",
      role: "parent",
      fullName: "Mr. Kebede",
    });

    // 4. Teachers
    const teacherSeeds = [
      {
        email: "teacher@srms-academy.edu",
        firstName: "Jackson",
        middleName: "Solomon",
        lastName: "Tesfaye",
        subject: "Physics",
        phone: "+251 91 122 3344",
        title: "MSc",
      },
      {
        email: "selam.girma@srms-academy.edu",
        firstName: "Selam",
        middleName: "Girma",
        lastName: "Wolde",
        subject: "Maths",
        phone: "+251 91 233 4455",
        title: "BEd",
      },
    ];

    const teacherIds = [];
    for (const t of teacherSeeds) {
      const fullName = `${t.firstName} ${t.lastName}`;
      const userId = await upsertUser({
        email: t.email,
        role: "teacher",
        fullName,
      });
      const { rows } = await client.query(
        `INSERT INTO teachers (user_id, first_name, middle_name, last_name, subject_id, phone, academic_title)
         VALUES ($1, $2, $3, $4, $5, $6, $7)
         ON CONFLICT (user_id) DO UPDATE
           SET first_name = EXCLUDED.first_name,
               subject_id = EXCLUDED.subject_id
         RETURNING id`,
        [userId, t.firstName, t.middleName, t.lastName, subjectMap.get(t.subject), t.phone, t.title]
      );
      teacherIds.push(rows[0].id);
    }

    // 5. Students
    const studentSeeds = [
      {
        email: "abebe.kebede@srms-academy.edu",
        studentCode: "ST/4536/7",
        firstName: "Abebe",
        middleName: "Kebede",
        lastName: "Tadesse",
        dob: "2011-04-12",
        classLabel: "Grade 7B",
      },
      {
        email: "sara.dawit@srms-academy.edu",
        studentCode: "ST/4537/7",
        firstName: "Sara",
        middleName: "Dawit",
        lastName: "Bekele",
        dob: "2011-08-23",
        classLabel: "Grade 7B",
      },
      {
        email: "yonatan.m@srms-academy.edu",
        studentCode: "ST/4538/8",
        firstName: "Yonatan",
        middleName: "Mulugeta",
        lastName: "Alemu",
        dob: "2010-11-05",
        classLabel: "Grade 8A",
      },
    ];

    const studentMap = new Map();
    for (const s of studentSeeds) {
      const fullName = `${s.firstName} ${s.middleName}`;
      const userId = await upsertUser({
        email: s.email,
        role: "student",
        fullName,
      });
      const { rows } = await client.query(
        `INSERT INTO students (user_id, student_code, first_name, middle_name, last_name, dob, class_id)
         VALUES ($1, $2, $3, $4, $5, $6, $7)
         ON CONFLICT (student_code) DO UPDATE
           SET class_id = EXCLUDED.class_id,
               first_name = EXCLUDED.first_name
         RETURNING id, student_code`,
        [userId, s.studentCode, s.firstName, s.middleName, s.lastName, s.dob, classMap.get(s.classLabel)]
      );
      studentMap.set(rows[0].student_code, rows[0].id);
    }

    // 6. Link parent -> Abebe Kebede
    await client.query(
      `INSERT INTO parent_student (parent_user_id, student_id)
       VALUES ($1, $2)
       ON CONFLICT DO NOTHING`,
      [parentUserId, studentMap.get("ST/4536/7")]
    );

    // 7. Semester grades for Abebe & Sara (so class average & rank compute dynamically)
    const abebeId = studentMap.get("ST/4536/7");
    const saraId = studentMap.get("ST/4537/7");
    const primaryTeacherId = teacherIds[0];

    const gradeSeeds = [
      [abebeId, "Maths", 1, 16, 8, 14, 42],
      [abebeId, "English", 1, 18, 9, 17, 43],
      [abebeId, "Chemistry", 1, 10, 6, 12, 34],
      [abebeId, "Physics", 1, 17, 8, 16, 46],
      [abebeId, "Biology", 1, 16, 9, 15, 41],
      [abebeId, "Amharic", 1, 19, 8, 18, 45],
      [abebeId, "Maths", 2, 15, 7, 16, 38],
      [abebeId, "English", 2, 17, 9, 18, 44],
      [abebeId, "Chemistry", 2, 18, 8, 17, 48],
      [abebeId, "Physics", 2, 19, 9, 18, 49],
      [abebeId, "Biology", 2, 18, 9, 17, 47],
      [abebeId, "Amharic", 2, 17, 8, 15, 41],
      [saraId, "Maths", 1, 18, 9, 17, 45],
      [saraId, "English", 1, 17, 8, 16, 41],
      [saraId, "Chemistry", 1, 15, 8, 14, 39],
      [saraId, "Physics", 1, 18, 9, 17, 44],
      [saraId, "Biology", 1, 17, 8, 16, 42],
      [saraId, "Amharic", 1, 18, 9, 17, 44],
    ];

    for (const [studentId, subjectName, semester, t1, asg, t2, fn] of gradeSeeds) {
      await client.query(
        `INSERT INTO grades (student_id, subject_id, teacher_id, semester, test1, assignment, test2, final)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
         ON CONFLICT (student_id, subject_id, semester) DO NOTHING`,
        [studentId, subjectMap.get(subjectName), primaryTeacherId, semester, t1, asg, t2, fn]
      );
    }

    // 8. Exam schedules for Grade 7B (avoid duplicates by checking existing count)
    const { rows: existingExams } = await client.query("SELECT COUNT(*)::int AS count FROM exam_schedules");
    if (existingExams[0].count === 0) {
      const grade7BId = classMap.get("Grade 7B");
      const examSeeds = [
        [grade7BId, "Maths", "2024-09-25", "9:00 AM - 12:00 PM", "Room A101", "Ms. Selam"],
        [grade7BId, "Physics", "2024-09-26", "1:00 PM - 4:00 PM", "Room B202", "Mr. Jackson"],
        [grade7BId, "Amharic", "2024-09-27", "10:00 AM - 1:00 PM", "Room C303", "Teacher Kebede"],
      ];
      for (const [classId, subjectName, examDate, timeSlot, location, examiner] of examSeeds) {
        await client.query(
          `INSERT INTO exam_schedules (class_id, subject_id, exam_date, time_slot, location, examiner_name)
           VALUES ($1, $2, $3, $4, $5, $6)`,
          [classId, subjectMap.get(subjectName), examDate, timeSlot, location, examiner]
        );
      }
    }

    // 9. Period schedule for Grade 7B
    const periodSlots = [
      "2:30 - 3:15", "3:15 - 4:00", "4:00 - 4:45", "4:45 - 5:15",
      "5:15 - 6:00", "6:00 - 6:45", "6:45 - 7:45", "7:45 - 8:30", "8:30 - 9:15",
    ];
    const weekPeriods = {
      Monday: ["Math", "Afan Oromo", "Amharic", "Break", "English", "IT", "Lunch Break", "Civic", "Chemistry"],
      Tuesday: ["English", "Physics", "Math", "Break", "Biology", "Chemistry", "Lunch Break", "Amharic", "IT"],
      Wednesday: ["Sport", "Math", "English", "Break", "Physics", "History", "Lunch Break", "Geography", "Biology"],
      Thursday: ["Chemistry", "Biology", "Amharic", "Break", "English", "Math", "Lunch Break", "IT", "Sport"],
      Friday: ["Amharic", "Chemistry", "Physics", "Break", "Math", "Biology", "Lunch Break", "English", "Civic"],
    };
    const grade7BId = classMap.get("Grade 7B");
    for (const [day, subjects] of Object.entries(weekPeriods)) {
      for (let i = 0; i < periodSlots.length; i++) {
        await client.query(
          `INSERT INTO class_periods (class_id, day_of_week, slot_index, slot_label, subject_name)
           VALUES ($1, $2, $3, $4, $5)
           ON CONFLICT (class_id, day_of_week, slot_index) DO NOTHING`,
          [grade7BId, day, i, periodSlots[i], subjects[i] || ""]
        );
      }
    }

    // 10. Payments
    const paymentSeeds = [
      [abebeId, "PAY-1042", "Semester 1 Tuition", 200, "Paid", "2024-09-05", "Mobile Payment"],
      [abebeId, "PAY-1089", "Lab & Activity Fee", 150, "Pending", "2024-10-01", "Bank Transfer"],
      [saraId, "PAY-1091", "Semester 1 Tuition", 200, "Paid", "2024-09-06", "Bank Transfer"],
      [studentMap.get("ST/4538/8"), "PAY-1095", "Semester 1 Tuition", 200, "Unpaid", "2024-09-15", "Cash"],
    ];
    for (const [studentId, ref, desc, amount, status, pDate, method] of paymentSeeds) {
      await client.query(
        `INSERT INTO payments (student_id, reference_code, description, amount, status, payment_date, method)
         VALUES ($1, $2, $3, $4, $5, $6, $7)
         ON CONFLICT (reference_code) DO NOTHING`,
        [studentId, ref, desc, amount, status, pDate, method]
      );
    }

    // 11. Performance note
    const { rows: existingNotes } = await client.query("SELECT COUNT(*)::int AS count FROM performance_notes");
    if (existingNotes[0].count === 0) {
      await client.query(
        `INSERT INTO performance_notes (student_id, teacher_id, note)
         VALUES ($1, $2, $3)`,
        [abebeId, primaryTeacherId, "Strong classroom participation and steady quiz growth; review chemical balancing ahead of midterms."]
      );
    }

    // 12. Upcoming events
    const eventSeeds = [
      ["Parent-Teacher Meeting", "2024-10-05", "Main Hall", "An opportunity for parents to meet with teachers and discuss student progress."],
      ["Science Fair", "2024-10-15", "Auditorium", "Students will showcase their science projects and experiments."],
      ["School Sports Day", "2024-10-25", "School Playground", "Join us for a day of friendly athletics and team competitions."],
      ["Final Exams Begin", "2024-11-01", "Classrooms", "Students should review subject guides ahead of their final examinations."],
    ];
    for (const [title, eventDate, location, description] of eventSeeds) {
      await client.query(
        `INSERT INTO events (title, event_date, location, description)
         VALUES ($1, $2, $3, $4)
         ON CONFLICT (title, event_date) DO NOTHING`,
        [title, eventDate, location, description]
      );
    }

    await client.query("COMMIT");
    console.log("Database seeded successfully.");
  } catch (err) {
    await client.query("ROLLBACK");
    throw err;
  } finally {
    client.release();
    await pool.end();
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  seedDatabase()
    .then(() => process.exit(0))
    .catch((err) => {
      console.error("Seed failed:", err);
      process.exit(1);
    });
}
