import { useEffect, useState } from "react";
import WelcomeBanner from "../../../components/academic/WelcomeBanner";
import StudentSummaryCards from "../../../components/academic/StudentSummaryCards";
import UpcomingEventsCarousel from "../../../components/academic/UpcomingEventsCarousel";
import { useAuth } from "../../../context/authHelpers";
import { apiRequest } from "../../../services/apiClient";

const ParentDashboard = () => {
  const { user } = useAuth();
  const [overview, setOverview] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    apiRequest("/parent/overview")
      .then((res) => {
        if (active) setOverview(res);
      })
      .catch((err) => {
        if (active) setError(err.message || "Failed to load child overview.");
      });
    return () => {
      active = false;
    };
  }, []);

  const parentName = user?.fullName || "Parent";
  const childName =
    overview?.student?.fullName || user?.linkedStudent?.fullName || "Student";
  const studentId =
    overview?.student?.studentCode || user?.linkedStudent?.studentCode || "—";
  const classGrade =
    overview?.student?.classLabel || user?.linkedStudent?.classLabel || "—";

  return (
    <div className="space-y-6">
      {error && (
        <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-sm text-red-700">
          {error}
        </div>
      )}

      <WelcomeBanner
        name={parentName}
        subtitle="Stay informed about your child's academic progress, results, exam schedules, announcements, and performance."
      />

      <StudentSummaryCards
        studentName={childName}
        studentId={studentId}
        classGrade={classGrade}
        nameLabel="Child"
      />

      <UpcomingEventsCarousel events={overview?.events || []} />
    </div>
  );
};

export default ParentDashboard;
