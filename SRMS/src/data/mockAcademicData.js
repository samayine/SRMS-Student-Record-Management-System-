export const STUDENT_PROFILE = {
  studentName: "Abebe Kebede",
  parentName: "Mr. Kebede",
  studentId: "ST/4536/7",
  classGrade: "7B",
};

export const SEMESTER_GRADES = {
  1: [
    { subject: "Maths", test1: 16, assignment: 8, test2: 14, final: 42, classAvg: 74.5, highest: 95 },
    { subject: "English", test1: 18, assignment: 9, test2: 17, final: 43, classAvg: 76.0, highest: 94 },
    { subject: "Chemistry", test1: 10, assignment: 6, test2: 12, final: 34, classAvg: 71.5, highest: 91 },
    { subject: "Physics", test1: 17, assignment: 8, test2: 16, final: 46, classAvg: 75.0, highest: 93 },
    { subject: "Biology", test1: 16, assignment: 9, test2: 15, final: 41, classAvg: 73.5, highest: 92 },
    { subject: "Amharic", test1: 19, assignment: 8, test2: 18, final: 45, classAvg: 78.0, highest: 96 },
  ],
  2: [
    { subject: "Maths", test1: 15, assignment: 7, test2: 16, final: 38, classAvg: 72.0, highest: 90 },
    { subject: "English", test1: 17, assignment: 9, test2: 18, final: 44, classAvg: 77.5, highest: 95 },
    { subject: "Chemistry", test1: 18, assignment: 8, test2: 17, final: 48, classAvg: 76.0, highest: 94 },
    { subject: "Physics", test1: 19, assignment: 9, test2: 18, final: 49, classAvg: 78.5, highest: 96 },
    { subject: "Biology", test1: 18, assignment: 9, test2: 17, final: 47, classAvg: 79.0, highest: 95 },
    { subject: "Amharic", test1: 17, assignment: 8, test2: 15, final: 41, classAvg: 75.5, highest: 91 },
  ],
};

export const SEMESTER_RANKS = {
  1: "3/45",
  2: "7/50",
};

export const UPCOMING_EVENTS = [
  {
    title: "Parent-Teacher Meeting",
    date: "October 5, 2024",
    location: "Main Hall",
    description:
      "An opportunity for parents to meet with teachers and discuss student progress.",
  },
  {
    title: "Science Fair",
    date: "October 15, 2024",
    location: "Auditorium",
    description:
      "Students will showcase their science projects and experiments.",
  },
  {
    title: "School Sports Day",
    date: "October 25, 2024",
    location: "School Playground",
    description: "Join us for a day of friendly athletics and team competitions.",
  },
  {
    title: "Final Exams Begin",
    date: "November 1, 2024",
    location: "Classrooms",
    description:
      "Students should review subject guides ahead of their final examinations.",
  },
];

export const EXAM_TIMETABLE = [
  {
    subject: "Math",
    date: "September 25, 2024",
    time: "9:00 AM - 12:00 PM",
    location: "Room A101",
    examiner: "Mr. Habtamu",
  },
  {
    subject: "Physics",
    date: "September 26, 2024",
    time: "1:00 PM - 4:00 PM",
    location: "Room B202",
    examiner: "Ms. Selam",
  },
  {
    subject: "Amharic",
    date: "September 27, 2024",
    time: "10:00 AM - 1:00 PM",
    location: "Room C303",
    examiner: "Teacher Kebede",
  },
];

export const PERIOD_TIME_SLOTS = [
  "2:30 - 3:15",
  "3:15 - 4:00",
  "4:00 - 4:45",
  "4:45 - 5:15",
  "5:15 - 6:00",
  "6:00 - 6:45",
  "6:45 - 7:45",
  "7:45 - 8:30",
  "8:30 - 9:15",
];

export const WEEKLY_PERIOD_SCHEDULE = {
  Monday: ["Math", "Afan Oromo", "Amharic", "Break", "English", "IT", "Lunch Break", "Civic", "Chemistry"],
  Tuesday: ["English", "Physics", "Math", "Break", "Biology", "Chemistry", "Lunch Break", "Amharic", "IT"],
  Wednesday: ["Sport", "Math", "English", "Break", "Physics", "History", "Lunch Break", "Geography", "Biology"],
  Thursday: ["Chemistry", "Biology", "Amharic", "Break", "English", "Math", "Lunch Break", "IT", "Sport"],
  Friday: ["Amharic", "Chemistry", "Physics", "Break", "Math", "Biology", "Lunch Break", "English", "Civic"],
};

export const PARENT_PAYMENTS = [
  {
    id: "PAY-1042",
    studentName: "Abebe Kebede",
    studentId: "ST/4536/7",
    term: "Semester 1 Tuition",
    amount: "200 Birr",
    status: "Paid",
    paymentDate: "2024-09-05",
    paymentMethod: "Mobile Payment",
  },
  {
    id: "PAY-1089",
    studentName: "Abebe Kebede",
    studentId: "ST/4536/7",
    term: "Lab & Activity Fee",
    amount: "150 Birr",
    status: "Pending",
    paymentDate: "2024-10-01",
    paymentMethod: "Bank Transfer",
  },
];
