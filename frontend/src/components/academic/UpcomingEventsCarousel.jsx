import { useState } from "react";
import PropTypes from "prop-types";
import { FaChevronLeft, FaChevronRight } from "react-icons/fa";

/**
 * Paginated grid showing upcoming academic events two cards at a time.
 */
function UpcomingEventsCarousel({ events }) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const pageSize = 2;

  const handleNext = () => {
    if (currentIndex + pageSize < events.length) {
      setCurrentIndex(currentIndex + pageSize);
    }
  };

  const handlePrev = () => {
    if (currentIndex - pageSize >= 0) {
      setCurrentIndex(currentIndex - pageSize);
    }
  };

  const currentEvents = events.slice(currentIndex, currentIndex + pageSize);

  return (
    <section className="bg-white shadow-sm border border-gray-200 rounded-xl p-6">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold text-gray-900">Upcoming Events</h2>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handlePrev}
            disabled={currentIndex === 0}
            aria-label="Previous events"
            className="p-2 rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-100 disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <FaChevronLeft className="text-xs" />
          </button>
          <button
            type="button"
            onClick={handleNext}
            disabled={currentIndex + pageSize >= events.length}
            aria-label="Next events"
            className="p-2 rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-100 disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <FaChevronRight className="text-xs" />
          </button>
        </div>
      </div>

      {currentEvents.length === 0 ? (
        <p className="text-sm text-gray-500">No upcoming events scheduled.</p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {currentEvents.map((event) => (
            <div
              key={`${event.title}-${event.date}`}
              className="p-4 bg-gray-50 border border-gray-200 rounded-lg"
            >
              <h3 className="font-semibold text-gray-900">{event.title}</h3>
              <p className="text-xs text-gray-500 mt-0.5">
                {event.date} · {event.location}
              </p>
              <p className="text-sm text-gray-700 mt-2">{event.description}</p>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

UpcomingEventsCarousel.propTypes = {
  events: PropTypes.arrayOf(
    PropTypes.shape({
      title: PropTypes.string.isRequired,
      date: PropTypes.string.isRequired,
      location: PropTypes.string.isRequired,
      description: PropTypes.string.isRequired,
    })
  ).isRequired,
};

export default UpcomingEventsCarousel;
