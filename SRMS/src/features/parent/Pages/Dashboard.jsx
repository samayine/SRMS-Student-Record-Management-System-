import WelcomeBackCard from "../Components/WelcomeBackCard";
import StudentInfoCard from "../Components/StudentInfoCard";
import UpcomingEventsCard from "../Components/UpcomingEventsCard";

const ParentDashboard = () => {
  const upcomingEvents = [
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
  ];
  return (
    <div className="space-y-8">
      <WelcomeBackCard studentName="Mr. Kebede" />

      <section>
        <StudentInfoCard
          studentName="Child Name: Abebe Kebede"
          student_id="ST/4536/7"
          class_grade="7B"
        />
      </section>

      <section>
        <UpcomingEventsCard events={upcomingEvents} />
      </section>
    </div>
  );
};

export default ParentDashboard;
