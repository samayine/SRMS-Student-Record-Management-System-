import PropTypes from "prop-types";
import { motion } from "framer-motion";
import studentImage from "../../assets/student1.png";

/**
 * Hero welcome card used on Student and Parent overview dashboards.
 */
function WelcomeBanner({ name, subtitle }) {
  return (
    <motion.section
      className="rounded-xl p-6 text-white flex items-center justify-between gap-4 shadow-sm"
      style={{ backgroundColor: "#2C437E" }}
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
    >
      <div>
        <h2 className="text-xl sm:text-2xl font-bold mb-1">
          Welcome back, {name}
        </h2>
        <p className="text-blue-100 text-sm sm:text-base">{subtitle}</p>
      </div>
      <div className="w-16 h-16 sm:w-20 sm:h-20 shrink-0 rounded-lg overflow-hidden bg-white/10">
        <img
          src={studentImage}
          alt="Student illustration"
          className="w-full h-full object-cover"
        />
      </div>
    </motion.section>
  );
}

WelcomeBanner.propTypes = {
  name: PropTypes.string.isRequired,
  subtitle: PropTypes.string.isRequired,
};

export default WelcomeBanner;
