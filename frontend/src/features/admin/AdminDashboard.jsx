import { useCallback, useEffect, useState } from "react";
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
import { useAuth } from "../../context/authHelpers";
import { apiRequest } from "../../services/apiClient";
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
  const { user } = useAuth();
  const [teachers, setTeachers] = useState([]);
  const [students, setStudents] = useState([]);
  const [payments, setPayments] = useState([]);
  const [examSchedules, setExamSchedules] = useState([]);
  const [overview, setOverview] = useState({
    studentCount: 0,
    teacherCount: 0,
    outstandingPaymentsCount: 0,
    examCount: 0,
  });
  const [analytics, setAnalytics] = useState(null);
  const [loadError, setLoadError] = useState("");

  const refreshAdminData = useCallback(async () => {
    try {
      const [ov, st, tc, py, ex, an] = await Promise.all([
        apiRequest("/admin/overview"),
        apiRequest("/admin/students"),
        apiRequest("/admin/teachers"),
        apiRequest("/admin/payments"),
        apiRequest("/admin/exams"),
        apiRequest("/admin/analytics"),
      ]);
      setOverview(ov);
      setStudents(st.students || []);
      setTeachers(tc.teachers || []);
      setPayments(py.payments || []);
      setExamSchedules(ex.examSchedules || []);
      setAnalytics(an);
      setLoadError("");
    } catch (err) {
      setLoadError(err.message || "Failed to load admin records.");
    }
  }, []);

  useEffect(() => {
    refreshAdminData();
  }, [refreshAdminData]);

  return (
    <DashboardLayout
      roleLabel="Admin"
      userName={user?.fullName || "Admin User"}
      navItems={ADMIN_NAV_ITEMS}
      accent="blue"
    >
      {loadError && (
        <div className="mb-4 p-3 rounded-lg bg-red-50 border border-red-200 text-sm text-red-700">
          {loadError}
        </div>
      )}

      <Routes>
        <Route
          path="/"
          element={
            <Dashboard
              studentCount={overview.studentCount}
              teacherCount={overview.teacherCount}
              outstandingPaymentsCount={overview.outstandingPaymentsCount}
              examCount={overview.examCount}
              analytics={analytics}
            />
          }
        />
        <Route
          path="/managestudents"
          element={
            <ManageStudents
              students={students}
              onRefresh={refreshAdminData}
            />
          }
        />
        <Route
          path="/manageteachers"
          element={
            <ManageTeachers
              teachers={teachers}
              onRefresh={refreshAdminData}
            />
          }
        />
        <Route
          path="/paymentstatus"
          element={
            <PaymentStatus
              payments={payments}
              onRefresh={refreshAdminData}
            />
          }
        />
        <Route
          path="/examschedule"
          element={
            <ExamSchedule
              examSchedules={examSchedules}
              onRefresh={refreshAdminData}
            />
          }
        />
        <Route path="/period" element={<Period />} />
        <Route path="*" element={<Navigate to="/admin" replace />} />
      </Routes>
    </DashboardLayout>
  );
};

export default AdminDashboard;
