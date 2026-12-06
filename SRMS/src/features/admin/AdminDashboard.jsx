import { useState } from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import {
  FaHome,
  FaUsers,
  FaClipboardList,
  FaMoneyCheckAlt,
  FaCalendarAlt,
  FaClock,
} from "react-icons/fa";
import DashboardLayout from "../../components/layout/DashboardLayout";
import Dashboard from "./Pages/Dashboard";
import ManageStudents from "./Pages/ManageStudents";
import ManageTeachers from "./Pages/ManageTeachers";
import PaymentStatus from "./Pages/PaymentStatus";
import ExamSchedule from "./Pages/ExamSchedule";
import Period from "./Pages/Period";

const ADMIN_NAV_ITEMS = [
  { to: "/admin", label: "Dashboard", icon: FaHome, end: true },
  { to: "/admin/managestudents", label: "Manage Students", icon: FaUsers },
  { to: "/admin/manageteachers", label: "Manage Teachers", icon: FaClipboardList },
  { to: "/admin/paymentstatus", label: "Payment Status", icon: FaMoneyCheckAlt },
  { to: "/admin/examschedule", label: "Exam Schedule", icon: FaCalendarAlt },
  { to: "/admin/period", label: "Period", icon: FaClock },
];

const AdminDashboard = () => {
  const [teachers, setTeachers] = useState([]);
  const [students, setStudents] = useState([]);

  return (
    <DashboardLayout
      roleLabel="Admin"
      userName="Admin User"
      navItems={ADMIN_NAV_ITEMS}
      accent="blue"
    >
      <Routes>
        <Route
          path="/"
          element={
            <Dashboard
              studentCount={students.length}
              teacherCount={teachers.length}
            />
          }
        />
        <Route
          path="/managestudents"
          element={
            <ManageStudents
              students={students}
              setStudents={setStudents}
            />
          }
        />
        <Route
          path="/manageteachers"
          element={
            <ManageTeachers
              teachers={teachers}
              setTeachers={setTeachers}
            />
          }
        />
        <Route path="/paymentstatus" element={<PaymentStatus />} />
        <Route path="/examschedule" element={<ExamSchedule />} />
        <Route path="/period" element={<Period />} />
        <Route path="*" element={<Navigate to="/admin" replace />} />
      </Routes>
    </DashboardLayout>
  );
};

export default AdminDashboard;
