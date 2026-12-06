import WelcomeBackCard from "../Components/WelcomeBackCard";
import StudentInfoCard from "../Components/StudentInfoCard";
import UpcomingEventsCard from "../Components/UpcomingEventsCard";

const Dashboard = () => {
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
    {
      title: "School Sports Day",
      date: "October 25, 2024",
      location: "School Playground",
      description: "Join us for a day of fun and sports competitions.",
    },
    {
      title: "Final Exams Begin",
      date: "November 1, 2024",
      location: "Classrooms",
      description:
        "Students should prepare for their final examinations during this period.",
    },
  ];

  return (
    <div className="space-y-8">
      <WelcomeBackCard studentName="Abebe Kebede" />

      <section className="grid grid-cols-1 gap-6">
        <StudentInfoCard
          studentName="Abebe Kebede"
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

export default Dashboard;
