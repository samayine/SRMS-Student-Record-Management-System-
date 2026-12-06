import WelcomeBanner from "../../../components/academic/WelcomeBanner";
import StudentSummaryCards from "../../../components/academic/StudentSummaryCards";
import UpcomingEventsCarousel from "../../../components/academic/UpcomingEventsCarousel";
import {
  STUDENT_PROFILE,
  UPCOMING_EVENTS,
} from "../../../data/mockAcademicData";

const ParentDashboard = () => {
  return (
    <div className="space-y-6">
      <WelcomeBanner
        name={STUDENT_PROFILE.parentName}
        subtitle="Stay informed about your child's academic progress, results, exam schedules, announcements, and performance."
      />

      <StudentSummaryCards
        studentName={STUDENT_PROFILE.studentName}
        studentId={STUDENT_PROFILE.studentId}
        classGrade={STUDENT_PROFILE.classGrade}
        nameLabel="Child"
      />

      <UpcomingEventsCarousel events={UPCOMING_EVENTS.slice(0, 2)} />
    </div>
  );
};

export default ParentDashboard;
