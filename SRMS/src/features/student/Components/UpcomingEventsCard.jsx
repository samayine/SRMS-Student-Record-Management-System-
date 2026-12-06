import { useState } from "react";
import PropTypes from "prop-types"; // Import PropTypes
import { motion } from "framer-motion";

const UpcomingEventsCard = ({ events }) => {
  const [currentIndex, setCurrentIndex] = useState(0); // State to track the current index

  const itemVariants = {
    hidden: { opacity: 0, scale: 1.2, x: 20 }, // Zoom effect
    visible: { opacity: 1, scale: 1, x: 0 },
  };

  // Function to handle the next button click
  const handleNext = () => {
    if (currentIndex + 2 < events.length) {
      setCurrentIndex(currentIndex + 2); // Move to the next two events
    }
  };

  // Function to handle the previous button click
  const handlePrev = () => {
    if (currentIndex - 2 >= 0) {
      setCurrentIndex(currentIndex - 2); // Move to the previous two events
    }
  };

  // Get the current events to display
  const currentEvents = events.slice(currentIndex, currentIndex + 2);

  return (
    <div className="bg-white shadow-md rounded-lg p-6">
      <h2 className="text-xl font-semibold mb-4">Upcoming Events</h2>
      <motion.div
        className="grid grid-cols-1 md:grid-cols-2 gap-4"
        initial="hidden"
        animate="visible"
        variants={itemVariants}
        transition={{ duration: 0.25 }}
      >
        {currentEvents.map((event) => (
          <div
            key={`${event.title}-${event.date}`}
            className="p-4 bg-gray-100 rounded-lg border border-gray-200"
          >
            <h3 className="font-bold text-gray-800">{event.title}</h3>
            <p className="text-sm text-gray-600">{event.date}</p>
            <p className="text-sm text-gray-600 mb-2">Location: {event.location}</p>
            <p className="text-sm text-gray-800">{event.description}</p>
          </div>
        ))}
      </motion.div>
      <div className="flex justify-between mt-4">
        <button
          onClick={handlePrev}
          disabled={currentIndex === 0}
          className="bg-blue-500 text-white px-4 py-2 rounded disabled:opacity-50"
        >
          {"<"}
        </button>
        <button
          onClick={handleNext}
          disabled={currentIndex + 2 >= events.length}
          className="bg-blue-500 text-white px-4 py-2 rounded disabled:opacity-50"
        >
          {">"}
        </button>
      </div>
    </div>
  );
};

// Prop validation
UpcomingEventsCard.propTypes = {
  events: PropTypes.arrayOf(
    PropTypes.shape({
      title: PropTypes.string.isRequired,
      date: PropTypes.string.isRequired,
      location: PropTypes.string.isRequired,
      description: PropTypes.string.isRequired,
    })
  ).isRequired, // Expecting an array of objects
};

export default UpcomingEventsCard;
