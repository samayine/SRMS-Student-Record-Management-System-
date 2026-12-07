import { Routes, Route } from "react-router-dom";
import {
  FaHome,
  FaClipboard,
  FaCalendarAlt,
  FaClock,
  FaChartLine,
  FaFileAlt,
  FaInfoCircle,
} from "react-icons/fa";
import DashboardLayout from "../../components/layout/DashboardLayout";
import GradeResultsView from "../../components/academic/GradeResultsView";
import ReportCardView from "../../components/academic/ReportCardView";
import WeeklyPeriodView from "../../components/academic/WeeklyPeriodView";
import ExamScheduleView from "../../components/academic/ExamScheduleView";
import PerformanceReportView from "../../components/academic/PerformanceReportView";
import SchoolAboutView from "../../components/academic/SchoolAboutView";
import NotFoundView from "../../components/academic/NotFoundView";
import { useAuth } from "../../context/authHelpers";
import studentAvatar from "../../assets/Vector.png";
import Dashboard from "./Pages/Dashboard";

const STUDENT_NAV_ITEMS = [
  { to: "/student", label: "Dashboard", icon: FaHome, end: true },
  { to: "/student/grade", label: "Grade Result", icon: FaClipboard },
  { to: "/student/report-card", label: "Report Card", icon: FaFileAlt },
  { to: "/student/period", label: "Period", icon: FaCalendarAlt },
  { to: "/student/exams", label: "Exam Schedule", icon: FaClock },
  { to: "/student/performance", label: "Performance", icon: FaChartLine },
  { to: "/student/about", label: "About Us", icon: FaInfoCircle },
];

function StudentDashboard() {
  const { user } = useAuth();
  const displayName = user?.fullName || "Student";

  return (
    <DashboardLayout
      roleLabel="Student"
      userName={displayName}
      avatarSrc={studentAvatar}
      navItems={STUDENT_NAV_ITEMS}
      accent="blue"
    >
      <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="/grade" element={<GradeResultsView endpointBase="/student" />} />
        <Route
          path="/report-card"
          element={<ReportCardView endpointBase="/student" />}
        />
        <Route path="/period" element={<WeeklyPeriodView />} />
        <Route path="/exams" element={<ExamScheduleView endpointBase="/student" />} />
        <Route
          path="/performance"
          element={<PerformanceReportView audience="student" />}
        />
        <Route path="/about" element={<SchoolAboutView />} />
        <Route
          path="*"
          element={
            <NotFoundView homePath="/student" portalName="student portal" />
          }
        />
      </Routes>
    </DashboardLayout>
  );
}

export default StudentDashboard;
