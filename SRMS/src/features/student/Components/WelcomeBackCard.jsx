import PropTypes from "prop-types";
import { motion } from "framer-motion"; // Import framer-motion
import "../Styles/MainContent.css";
import studentImage from "../../../assets/student1.png";

const WelcomeBackCard = ({ studentName }) => {
  const cardVariants = {
    hidden: { opacity: 0, y: 20 }, // Hidden state
    visible: { opacity: 1, y: 0 }, // Visible state
  };

  return (
    <motion.section
      className="rounded-lg p-6 text-white mb-6 flex items-center justify-between gap-4"
      style={{ backgroundColor: "#2C437E" }}
      initial="hidden"
      animate="visible"
      variants={cardVariants}
      transition={{ duration: 0.25 }}
    >
      <div>
        <h1 className="text-2xl font-bold mb-1">Welcome back, {studentName}</h1>
        <p className="text-blue-100 text-sm sm:text-base">
          Stay informed about your academic progress, results, exam schedule,
          announcements, and performance.
        </p>
      </div>
      <div className="w-20 h-20 shrink-0 rounded-lg overflow-hidden">
        <img src={studentImage} alt="Student" className="w-full h-full object-cover" />
      </div>
    </motion.section>
  );
};

WelcomeBackCard.propTypes = {
  studentName: PropTypes.string.isRequired,
};

export default WelcomeBackCard;
