import { Routes, Route } from "react-router-dom";
import {
  FaHome,
  FaClipboard,
  FaCalendarAlt,
  FaChartLine,
  FaFileAlt,
  FaMoneyCheckAlt,
  FaInfoCircle,
} from "react-icons/fa";
import DashboardLayout from "../../components/layout/DashboardLayout";
import GradeResultsView from "../../components/academic/GradeResultsView";
import ReportCardView from "../../components/academic/ReportCardView";
import ExamScheduleView from "../../components/academic/ExamScheduleView";
import PerformanceReportView from "../../components/academic/PerformanceReportView";
import SchoolAboutView from "../../components/academic/SchoolAboutView";
import NotFoundView from "../../components/academic/NotFoundView";
import { useAuth } from "../../context/authHelpers";
import studentAvatar from "../../assets/Vector.png";
import Dashboard from "./Pages/Dashboard";
import PaymentStatus from "./Pages/PaymentStatus";

const PARENT_NAV_ITEMS = [
  { to: "/parent", label: "Dashboard", icon: FaHome, end: true },
  { to: "/parent/grade", label: "Grade Result", icon: FaClipboard },
  { to: "/parent/report-card", label: "Report Card", icon: FaFileAlt },
  { to: "/parent/exams", label: "Exam Schedule", icon: FaCalendarAlt },
  { to: "/parent/performance", label: "Performance", icon: FaChartLine },
  { to: "/parent/paymentstatus", label: "Payment Status", icon: FaMoneyCheckAlt },
  { to: "/parent/about", label: "About Us", icon: FaInfoCircle },
];

function ParentDashboard() {
  const { user } = useAuth();
  const displayName = user?.fullName || "Parent";

  return (
    <DashboardLayout
      roleLabel="Parent"
      userName={displayName}
      avatarSrc={studentAvatar}
      navItems={PARENT_NAV_ITEMS}
      accent="blue"
    >
      <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route
          path="/grade"
          element={<GradeResultsView endpointBase="/parent" showClassComparison />}
        />
        <Route
          path="/report-card"
          element={<ReportCardView endpointBase="/parent" />}
        />
        <Route path="/exams" element={<ExamScheduleView endpointBase="/parent" />} />
        <Route
          path="/performance"
          element={<PerformanceReportView audience="parent" />}
        />
        <Route path="/paymentstatus" element={<PaymentStatus />} />
        <Route path="/about" element={<SchoolAboutView showFooter />} />
        <Route
          path="*"
          element={
            <NotFoundView homePath="/parent" portalName="parent portal" />
          }
        />
      </Routes>
    </DashboardLayout>
  );
}

export default ParentDashboard;
