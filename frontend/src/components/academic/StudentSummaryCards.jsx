import PropTypes from "prop-types";
import { motion } from "framer-motion";

/**
 * Displays student identity and class placement cards.
 */
function StudentSummaryCards({ studentName, studentId, classGrade, nameLabel }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
      <motion.div
        className="bg-white shadow-sm border border-gray-200 rounded-xl p-6"
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25 }}
      >
        <p className="text-xs font-semibold uppercase tracking-wide text-gray-500 mb-1">
          {nameLabel}
        </p>
        <h3 className="text-lg font-semibold text-gray-900 mb-1">
          {studentName}
        </h3>
        <p className="text-sm text-gray-600">ID: {studentId}</p>
      </motion.div>

      <motion.div
        className="bg-white shadow-sm border border-gray-200 rounded-xl p-6"
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25, delay: 0.05 }}
      >
        <p className="text-xs font-semibold uppercase tracking-wide text-gray-500 mb-1">
          Assigned Class
        </p>
        <p className="text-2xl font-bold text-custom-blue">{classGrade}</p>
      </motion.div>
    </div>
  );
}

StudentSummaryCards.propTypes = {
  studentName: PropTypes.string.isRequired,
  studentId: PropTypes.string.isRequired,
  classGrade: PropTypes.string.isRequired,
  nameLabel: PropTypes.string,
};

StudentSummaryCards.defaultProps = {
  nameLabel: "Student",
};

export default StudentSummaryCards;
