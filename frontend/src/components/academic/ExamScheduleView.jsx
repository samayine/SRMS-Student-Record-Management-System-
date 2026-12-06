import { useEffect, useState } from "react";
import PropTypes from "prop-types";
import { FaSearch } from "react-icons/fa";
import { apiRequest } from "../../services/apiClient";

/**
 * Searchable read-only exam schedule shared across Student and Parent portals.
 */
function ExamScheduleView({ endpointBase = "/student" }) {
  const [exams, setExams] = useState([]);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    setLoading(true);
    apiRequest(`${endpointBase}/exams`)
      .then((res) => {
        if (active) setExams(res.exams || []);
      })
      .catch((err) => {
        if (active) setError(err.message || "Failed to load exam schedule.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [endpointBase]);

  const normalizedQuery = query.trim().toLowerCase();
  const filteredExams = exams.filter(
    (exam) =>
      !normalizedQuery ||
      exam.subject.toLowerCase().includes(normalizedQuery) ||
      exam.location.toLowerCase().includes(normalizedQuery) ||
      exam.examiner.toLowerCase().includes(normalizedQuery)
  );

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h2 className="text-xl font-semibold text-gray-900">
          Upcoming Exam Schedule
        </h2>
        <div className="relative w-full sm:w-72">
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter by subject, room, examiner..."
            className="w-full border border-gray-300 rounded-lg py-2 pl-9 pr-3 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm" />
        </div>
      </div>

      {error && (
        <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-sm text-red-700">
          {error}
        </div>
      )}

      <div className="bg-white shadow-sm border border-gray-200 rounded-xl overflow-x-auto">
        <table className="min-w-full table-auto text-left">
          <thead className="bg-gray-50 border-b border-gray-200 text-xs uppercase text-gray-600">
            <tr>
              <th className="px-4 py-3 font-semibold">Subject</th>
              <th className="px-4 py-3 font-semibold">Date</th>
              <th className="px-4 py-3 font-semibold">Time</th>
              <th className="px-4 py-3 font-semibold">Room</th>
              <th className="px-4 py-3 font-semibold">Examiner</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200 text-sm">
            {loading ? (
              <tr>
                <td colSpan="5" className="px-4 py-6 text-center text-gray-500">
                  Loading exam schedule...
                </td>
              </tr>
            ) : filteredExams.length === 0 ? (
              <tr>
                <td colSpan="5" className="px-4 py-6 text-center text-gray-500">
                  {exams.length === 0
                    ? "No exams scheduled for your class yet."
                    : `No exams match "${query}".`}
                </td>
              </tr>
            ) : (
              filteredExams.map((exam) => (
                <tr key={exam.id || `${exam.subject}-${exam.date}`} className="hover:bg-gray-50">
                  <td className="px-4 py-3 font-medium text-gray-900">
                    {exam.subject}
                  </td>
                  <td className="px-4 py-3 text-gray-700">{exam.date}</td>
                  <td className="px-4 py-3 text-gray-700">{exam.time}</td>
                  <td className="px-4 py-3 text-gray-700">{exam.location}</td>
                  <td className="px-4 py-3 text-gray-700">{exam.examiner}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

ExamScheduleView.propTypes = {
  endpointBase: PropTypes.string,
};

export default ExamScheduleView;
