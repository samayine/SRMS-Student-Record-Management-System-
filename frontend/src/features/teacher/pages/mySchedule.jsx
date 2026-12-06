import { useEffect, useState } from "react";
import { apiRequest } from "../../../services/apiClient";

const MORNING_SLOTS = [
  "8:00 - 8:45",
  "8:45 - 9:30",
  "9:30 - 10:15",
  "10:30 - 11:15",
  "11:15 - 12:00",
];

const AFTERNOON_SLOTS = ["1:00 - 1:45", "1:45 - 2:30", "2:30 - 3:00"];
const ALL_SLOTS = [...MORNING_SLOTS, ...AFTERNOON_SLOTS];

const createEmptySchedule = () => {
  const days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"];
  return Object.fromEntries(
    days.map((day) => [
      day,
      Object.fromEntries(ALL_SLOTS.map((slot) => [slot, ""])),
    ])
  );
};

const MySchedule = () => {
  const [schedule, setSchedule] = useState(createEmptySchedule);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    apiRequest("/teacher/schedule")
      .then((res) => {
        if (active && res.schedule) {
          setSchedule(res.schedule);
        }
      })
      .catch((err) => {
        if (active) setError(err.message || "Failed to load schedule.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleSubjectChange = (day, time, value) => {
    setSavedNotice("");
    setError("");
    setSchedule((prev) => ({
      ...prev,
      [day]: { ...prev[day], [time]: value },
    }));
  };

  const handleSave = async () => {
    setSaving(true);
    setError("");
    try {
      const res = await apiRequest("/teacher/schedule", {
        method: "PUT",
        body: { schedule },
      });
      setSavedNotice(res.message || "Weekly schedule saved.");
    } catch (err) {
      setError(err.message || "Failed to save schedule.");
    } finally {
      setSaving(false);
    }
  };

  const renderSlotRow = (timeSlot) => (
    <tr key={timeSlot} className="border-b">
      <td className="p-3 text-center font-semibold text-gray-700 whitespace-nowrap">
        {timeSlot}
      </td>
      {Object.keys(schedule).map((day) => (
        <td key={day} className="p-2 text-center">
          <input
            type="text"
            value={schedule[day][timeSlot] || ""}
            onChange={(e) => handleSubjectChange(day, timeSlot, e.target.value)}
            className="border border-gray-300 rounded-lg p-2 w-full text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
            placeholder="Subject"
          />
        </td>
      ))}
    </tr>
  );

  return (
    <div className="space-y-4">
      {error && (
        <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-sm text-red-700">
          {error}
        </div>
      )}

      <div className="bg-white shadow-sm border border-gray-200 rounded-xl p-4 sm:p-6 overflow-x-auto">
        {loading ? (
          <p className="text-sm text-gray-500">Loading teaching schedule...</p>
        ) : (
          <table className="min-w-full table-fixed border-collapse">
            <thead className="bg-teal-600 text-white text-sm">
              <tr>
                <th className="p-3 text-center font-bold">Time</th>
                <th className="p-3 text-center font-bold">Monday</th>
                <th className="p-3 text-center font-bold">Tuesday</th>
                <th className="p-3 text-center font-bold">Wednesday</th>
                <th className="p-3 text-center font-bold">Thursday</th>
                <th className="p-3 text-center font-bold">Friday</th>
              </tr>
            </thead>
            <tbody>
              {MORNING_SLOTS.map(renderSlotRow)}
              <tr className="bg-gray-100">
                <td className="p-3 text-center font-semibold text-gray-600">
                  10:15 - 10:30
                </td>
                <td
                  colSpan={5}
                  className="p-3 text-center font-medium text-gray-600"
                >
                  Morning Break
                </td>
              </tr>
              {AFTERNOON_SLOTS.map(renderSlotRow)}
            </tbody>
          </table>
        )}
      </div>

      <div className="flex items-center justify-between">
        <div>
          {savedNotice && (
            <span className="text-sm font-medium text-teal-700 bg-teal-50 px-3 py-2 rounded">
              {savedNotice}
            </span>
          )}
        </div>
        <button
          type="button"
          disabled={saving || loading}
          className="bg-teal-600 text-white px-6 py-2.5 rounded-lg shadow-sm hover:bg-teal-700 transition duration-200 disabled:opacity-60"
          onClick={handleSave}
        >
          {saving ? "Saving..." : "Save Schedule"}
        </button>
      </div>
    </div>
  );
};

export default MySchedule;
