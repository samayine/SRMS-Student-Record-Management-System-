import { useEffect, useState } from "react";
import { apiRequest } from "../../services/apiClient";

/**
 * Weekly class timetable loaded from PostgreSQL for the authenticated student.
 */
function WeeklyPeriodView() {
  const [timeSlots, setTimeSlots] = useState([]);
  const [schedule, setSchedule] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    apiRequest("/student/periods")
      .then((res) => {
        if (active) {
          setTimeSlots(res.timeSlots || []);
          setSchedule(res.schedule || {});
        }
      })
      .catch((err) => {
        if (active) setError(err.message || "Failed to load weekly periods.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="bg-white shadow-sm border border-gray-200 rounded-xl p-6 overflow-x-auto">
      <h2 className="text-xl font-semibold text-gray-900 mb-4">
        Weekly Class Schedule
      </h2>

      {error && (
        <div className="mb-4 p-3 rounded-lg bg-red-50 border border-red-200 text-sm text-red-700">
          {error}
        </div>
      )}

      {loading ? (
        <p className="text-sm text-gray-500">Loading weekly timetable...</p>
      ) : (
        <table className="min-w-full border border-gray-200 text-sm">
          <thead className="bg-gray-50">
            <tr>
              <th className="border border-gray-200 px-3 py-2.5 text-left font-semibold text-gray-700">
                Day
              </th>
              {timeSlots.map((slot) => (
                <th
                  key={slot}
                  className="border border-gray-200 px-3 py-2.5 text-center font-semibold text-gray-700 whitespace-nowrap"
                >
                  {slot}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {Object.entries(schedule).map(([day, periods]) => (
              <tr key={day} className="hover:bg-gray-50">
                <td className="border border-gray-200 px-3 py-2.5 font-medium text-gray-900">
                  {day}
                </td>
                {periods.map((period, idx) => {
                  const isBreak = period.toLowerCase().includes("break");
                  return (
                    <td
                      key={`${day}-${idx}`}
                      className={`border border-gray-200 px-3 py-2.5 text-center whitespace-nowrap ${
                        isBreak ? "bg-blue-50 text-custom-blue font-medium" : "text-gray-700"
                      }`}
                    >
                      {period || "-"}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}

export default WeeklyPeriodView;
