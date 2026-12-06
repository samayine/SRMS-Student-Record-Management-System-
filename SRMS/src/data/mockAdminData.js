export const INITIAL_STUDENTS = [
  {
    Student_Id: "ST/4536/7",
    firstName: "Abebe",
    middleName: "Kebede",
    lastName: "Tadesse",
    dob: "2011-04-12",
    email: "abebe.kebede@srms-academy.edu",
    studentClass: "Grade 7B",
  },
  {
    Student_Id: "ST/4537/7",
    firstName: "Sara",
    middleName: "Dawit",
    lastName: "Bekele",
    dob: "2011-08-23",
    email: "sara.dawit@srms-academy.edu",
    studentClass: "Grade 7A",
  },
  {
    Student_Id: "ST/4538/8",
    firstName: "Yonatan",
    middleName: "Mulugeta",
    lastName: "Alemu",
    dob: "2010-11-05",
    email: "yonatan.m@srms-academy.edu",
    studentClass: "Grade 8A",
  },
];

export const INITIAL_TEACHERS = [
  {
    firstName: "Jackson",
    middleName: "Solomon",
    lastName: "Tesfaye",
    subject: "Physics",
    email: "jackson.solomon@srms-academy.edu",
    phone: "+251 91 122 3344",
    title: "MSc",
  },
  {
    firstName: "Selam",
    middleName: "Girma",
    lastName: "Wolde",
    subject: "Mathematics",
    email: "selam.girma@srms-academy.edu",
    phone: "+251 91 233 4455",
    title: "BEd",
  },
];

export const INITIAL_PAYMENTS = [
  {
    id: "pay-1",
    studentName: "Abebe Kebede",
    amount: 200,
    status: "Paid",
    date: "2024-09-05",
    method: "Mobile Payment",
  },
  {
    id: "pay-2",
    studentName: "Sara Dawit",
    amount: 150,
    status: "Pending",
    date: "2024-09-10",
    method: "Bank Transfer",
  },
  {
    id: "pay-3",
    studentName: "Yonatan Mulugeta",
    amount: 200,
    status: "Unpaid",
    date: "2024-09-15",
    method: "Cash",
  },
];

export const INITIAL_EXAM_SCHEDULES = [
  {
    id: "exam-1",
    grade: "Grade 7",
    section: "B",
    subject: "Mathematics",
    date: "2024-09-25",
    location: "Room A101",
    examiner: "Ms. Selam",
  },
  {
    id: "exam-2",
    grade: "Grade 7",
    section: "B",
    subject: "Physics",
    date: "2024-09-26",
    location: "Room B202",
    examiner: "Mr. Jackson",
  },
];
