import { useEffect, useState } from "react";
import { FaSearch } from "react-icons/fa";
import { apiRequest } from "../../../services/apiClient";

const ExamSchedule = () => {
  const [exams, setExams] = useState([]);
  const [selectedClass, setSelectedClass] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    apiRequest("/teacher/exams")
      .then((res) => {
        if (active) setExams(res.exams || []);
      })
      .catch((err) => {
        if (active) setError(err.message || "Failed to load exams.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const classOptions = ["All", ...new Set(exams.map((exam) => exam.className))];

  const filteredExams = exams.filter((exam) => {
    const matchesClass =
      selectedClass === "All" || exam.className === selectedClass;
    const query = searchQuery.trim().toLowerCase();
    const matchesSearch =
      !query ||
      exam.subject.toLowerCase().includes(query) ||
      exam.location.toLowerCase().includes(query) ||
      exam.examiner.toLowerCase().includes(query);
    return matchesClass && matchesSearch;
  });

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <label
            htmlFor="classSelect"
            className="text-sm font-semibold text-gray-700"
          >
            Class:
          </label>
          <select
            id="classSelect"
            className="border border-gray-300 rounded-lg px-3 py-2 bg-white text-sm"
            value={selectedClass}
            onChange={(e) => setSelectedClass(e.target.value)}
          >
            {classOptions.map((className) => (
              <option key={className} value={className}>
                {className}
              </option>
            ))}
          </select>
        </div>

        <div className="relative w-full sm:w-72">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search exam, room, or examiner..."
            className="border border-gray-300 rounded-lg py-2 pl-9 pr-3 w-full text-sm bg-white"
          />
          <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm" />
        </div>
      </div>

      {error && (
        <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-sm text-red-700">
          {error}
        </div>
      )}

      <div className="bg-white shadow-sm border border-gray-200 rounded-xl p-4 overflow-x-auto">
        <table className="min-w-full text-left text-sm">
          <thead>
            <tr className="border-b bg-gray-50">
              <th className="p-3 text-gray-700 font-semibold">#</th>
              <th className="p-3 text-gray-700 font-semibold">Class</th>
              <th className="p-3 text-gray-700 font-semibold">Subject</th>
              <th className="p-3 text-gray-700 font-semibold">Date</th>
              <th className="p-3 text-gray-700 font-semibold">Time</th>
              <th className="p-3 text-gray-700 font-semibold">Location</th>
              <th className="p-3 text-gray-700 font-semibold">Examiner</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan="7" className="p-4 text-center text-gray-500">
                  Loading exams...
                </td>
              </tr>
            ) : filteredExams.length === 0 ? (
              <tr>
                <td colSpan="7" className="p-4 text-center text-gray-500">
                  No exams match your filter.
                </td>
              </tr>
            ) : (
              filteredExams.map((exam, index) => (
                <tr key={exam.id} className="border-b hover:bg-gray-50">
                  <td className="p-3">{index + 1}</td>
                  <td className="p-3">{exam.className}</td>
                  <td className="p-3 font-medium text-gray-900">
                    {exam.subject}
                  </td>
                  <td className="p-3">{exam.date}</td>
                  <td className="p-3">{exam.time}</td>
                  <td className="p-3">{exam.location}</td>
                  <td className="p-3">{exam.examiner}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default ExamSchedule;
