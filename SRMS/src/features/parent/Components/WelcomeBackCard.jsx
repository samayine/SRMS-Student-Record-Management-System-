import PropTypes from "prop-types";
import "../Styles/MainContent.css";
import studentImage from "../../../assets/student1.png";

const WelcomeBackCard = ({ studentName }) => {
  return (
    <section
      className="rounded-lg p-6 text-white mb-6 flex items-center justify-between gap-4"
      style={{ backgroundColor: "#2C437E" }}
    >
      <div>
        <h1 className="text-2xl font-bold mb-1">Welcome back, {studentName}</h1>
        <p className="text-blue-100 text-sm sm:text-base">
          Stay informed about your child&apos;s academic progress, results, exam
          schedule, announcements, and performance.
        </p>
      </div>
      <div className="w-20 h-20 shrink-0 rounded-lg overflow-hidden">
        <img src={studentImage} alt="Student" className="w-full h-full object-cover" />
      </div>
    </section>
  );
};

WelcomeBackCard.propTypes = {
  studentName: PropTypes.string.isRequired,
};
export default WelcomeBackCard;
