import { useEffect, useState } from "react";
import PropTypes from "prop-types";
import { apiRequest } from "../../services/apiClient";

/**
 * Shared performance notes & weekly progress report backed by teacher feedback notes.
 */
function PerformanceReportView({ audience = "student" }) {
  const isParent = audience === "parent";
  const endpointBase = isParent ? "/parent" : "/student";
  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    apiRequest(`${endpointBase}/performance`)
      .then((res) => {
        if (active) setNotes(res.notes || []);
      })
      .catch((err) => {
        if (active) setError(err.message || "Failed to load performance notes.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [endpointBase]);

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="bg-white p-6 shadow-sm border border-gray-200 rounded-xl space-y-4">
        <div>
          <h2 className="text-xl font-semibold text-gray-900">
            {isParent
              ? "Teacher Feedback for Your Child"
              : "Teacher Performance Feedback"}
          </h2>
          <p className="text-sm text-gray-500 mt-1">
            Recent notes recorded by subject instructors
          </p>
        </div>

        {error && (
          <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-sm text-red-700">
            {error}
          </div>
        )}

        {loading ? (
          <p className="text-sm text-gray-500">Loading feedback notes...</p>
        ) : notes.length === 0 ? (
          <p className="text-sm text-gray-500">
            No teacher performance notes recorded yet.
          </p>
        ) : (
          <ul className="space-y-3">
            {notes.map((item) => (
              <li
                key={item.id}
                className="p-4 rounded-lg bg-gray-50 border border-gray-200"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
                  <span className="text-sm font-semibold text-custom-blue">
                    {item.teacherName} · {item.subject}
                  </span>
                  <span className="text-xs text-gray-500">
                    {new Date(item.createdAt).toLocaleDateString()}
                  </span>
                </div>
                <p className="text-sm text-gray-700">{item.note}</p>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="bg-white p-6 shadow-sm border border-gray-200 rounded-xl space-y-4">
        <h3 className="text-lg font-semibold text-gray-900">
          Semester Progress Summary
        </h3>
        <p className="text-sm text-gray-700 leading-relaxed">
          {isParent ? "Your child continues" : "You continue"} to maintain strong
          classroom engagement, consistent homework completion, and steady growth
          across core STEM and language subjects.
        </p>
      </div>
    </div>
  );
}

PerformanceReportView.propTypes = {
  audience: PropTypes.oneOf(["student", "parent"]),
};

export default PerformanceReportView;
