import WelcomeBanner from "../../../components/academic/WelcomeBanner";
import StudentSummaryCards from "../../../components/academic/StudentSummaryCards";
import UpcomingEventsCarousel from "../../../components/academic/UpcomingEventsCarousel";
import {
  STUDENT_PROFILE,
  UPCOMING_EVENTS,
} from "../../../data/mockAcademicData";

const Dashboard = () => {
  return (
    <div className="space-y-6">
      <WelcomeBanner
        name={STUDENT_PROFILE.studentName}
        subtitle="Stay informed about your academic progress, results, exam schedule, announcements, and performance."
      />

      <StudentSummaryCards
        studentName={STUDENT_PROFILE.studentName}
        studentId={STUDENT_PROFILE.studentId}
        classGrade={STUDENT_PROFILE.classGrade}
      />

      <UpcomingEventsCarousel events={UPCOMING_EVENTS} />
    </div>
  );
};

export default Dashboard;
