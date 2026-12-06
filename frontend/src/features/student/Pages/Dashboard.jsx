import { useEffect, useState } from "react";
import WelcomeBanner from "../../../components/academic/WelcomeBanner";
import StudentSummaryCards from "../../../components/academic/StudentSummaryCards";
import UpcomingEventsCarousel from "../../../components/academic/UpcomingEventsCarousel";
import { useAuth } from "../../../context/authHelpers";
import { apiRequest } from "../../../services/apiClient";

const Dashboard = () => {
  const { user } = useAuth();
  const [overview, setOverview] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    apiRequest("/student/overview")
      .then((res) => {
        if (active) setOverview(res);
      })
      .catch((err) => {
        if (active) setError(err.message || "Failed to load overview.");
      });
    return () => {
      active = false;
    };
  }, []);

  const studentName = overview?.student?.fullName || user?.fullName || "Student";
  const studentId =
    overview?.student?.studentCode || user?.studentProfile?.studentCode || "—";
  const classGrade =
    overview?.student?.classLabel || user?.studentProfile?.classLabel || "—";

  return (
    <div className="space-y-6">
      {error && (
        <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-sm text-red-700">
          {error}
        </div>
      )}

      <WelcomeBanner
        name={studentName}
        subtitle="Stay informed about your academic progress, results, exam schedule, announcements, and performance."
      />

      <StudentSummaryCards
        studentName={studentName}
        studentId={studentId}
        classGrade={classGrade}
      />

      <UpcomingEventsCarousel events={overview?.events || []} />
    </div>
  );
};

export default Dashboard;
