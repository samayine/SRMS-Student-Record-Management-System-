import { useEffect, useState } from "react";
import { apiRequest } from "../../../services/apiClient";

const Period = () => {
  const [selectedGrade, setSelectedGrade] = useState("Grade 7");
  const [selectedSection, setSelectedSection] = useState("B");
  const [timeSlots, setTimeSlots] = useState([]);
  const [schedule, setSchedule] = useState({});
  const [editingDay, setEditingDay] = useState(null);
  const [editingTimeSlot, setEditingTimeSlot] = useState(null);
  const [newSubject, setNewSubject] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!selectedGrade || !selectedSection) return undefined;
    let active = true;
    setLoading(true);
    setError("");
    const params = new URLSearchParams({
      grade: selectedGrade,
      section: selectedSection,
    });
    apiRequest(`/admin/periods?${params.toString()}`)
      .then((res) => {
        if (active) {
          setTimeSlots(res.timeSlots || []);
          setSchedule(res.schedule || {});
        }
      })
      .catch((err) => {
        if (active) setError(err.message || "Failed to load period schedule.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [selectedGrade, selectedSection]);

  const handleEditSchedule = (day, timeSlotIndex) => {
    if (!selectedGrade || !selectedSection) return;
    setEditingDay(day);
    setEditingTimeSlot(timeSlotIndex);
    setNewSubject(schedule[day]?.[timeSlotIndex] || "");
  };

  const handleSaveSchedule = async () => {
    if (editingDay === null || editingTimeSlot === null) return;
    setSaving(true);
    setError("");
    try {
      const res = await apiRequest("/admin/periods", {
        method: "PUT",
        body: {
          grade: selectedGrade,
          section: selectedSection,
          day: editingDay,
          slotIndex: editingTimeSlot,
          slotLabel: timeSlots[editingTimeSlot],
          subjectName: newSubject,
        },
      });
      setSchedule(res.schedule || {});
      setEditingDay(null);
      setEditingTimeSlot(null);
      setNewSubject("");
    } catch (err) {
      setError(err.message || "Failed to update period slot.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="p-6 bg-white rounded-xl shadow-sm border border-gray-200 space-y-5">
      <div>
        <h2 className="text-xl font-bold text-gray-900">
          Manage Students&apos; Schedule
        </h2>
        <p className="text-sm text-gray-500">
          Click any period cell to assign or update a subject in PostgreSQL.
        </p>
      </div>

      {error && (
        <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-sm text-red-700">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-xl">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Grade
          </label>
          <select
            value={selectedGrade}
            onChange={(e) => {
              setSelectedGrade(e.target.value);
              setEditingDay(null);
              setEditingTimeSlot(null);
            }}
            className="border rounded-lg w-full p-2 bg-white text-sm"
          >
            <option value="Grade 5">Grade 5</option>
            <option value="Grade 6">Grade 6</option>
            <option value="Grade 7">Grade 7</option>
            <option value="Grade 8">Grade 8</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Section
          </label>
          <select
            value={selectedSection}
            onChange={(e) => {
              setSelectedSection(e.target.value);
              setEditingDay(null);
              setEditingTimeSlot(null);
            }}
            className="border rounded-lg w-full p-2 bg-white text-sm"
          >
            <option value="A">Section A</option>
            <option value="B">Section B</option>
          </select>
        </div>
      </div>

      <div className="overflow-x-auto">
        {loading ? (
          <p className="text-sm text-gray-500 py-4">Loading timetable...</p>
        ) : (
          <table className="min-w-full bg-white border border-gray-200 rounded-lg text-sm">
            <thead className="bg-gray-50">
              <tr>
                <th className="border p-2.5 text-left font-semibold">Day</th>
                {timeSlots.map((slot) => (
                  <th key={slot} className="border p-2.5 font-semibold whitespace-nowrap">
                    {slot}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {Object.keys(schedule).map((day) => (
                <tr key={day}>
                  <td className="border p-2.5 font-semibold text-gray-900">{day}</td>
                  {schedule[day].map((period, idx) => (
                    <td
                      key={`${day}-${idx}`}
                      className="border p-2.5 text-center cursor-pointer hover:bg-blue-50 whitespace-nowrap"
                      onClick={() => handleEditSchedule(day, idx)}
                    >
                      {period || "-"}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {editingDay !== null && editingTimeSlot !== null && (
        <div className="p-4 rounded-lg bg-gray-50 border border-gray-200 max-w-md space-y-3">
          <h3 className="font-semibold text-sm text-gray-900">
            Edit {selectedGrade} {selectedSection} · {editingDay} (
            {timeSlots[editingTimeSlot]})
          </h3>
          <input
            type="text"
            value={newSubject}
            onChange={(e) => setNewSubject(e.target.value)}
            placeholder="Subject name (leave empty to clear)"
            className="border rounded-lg w-full p-2 bg-white text-sm"
          />
          <div className="flex gap-2">
            <button
              type="button"
              disabled={saving}
              onClick={handleSaveSchedule}
              className="bg-custom-blue text-white px-4 py-2 rounded-lg text-sm font-medium hover:opacity-95 disabled:opacity-60"
            >
              {saving ? "Saving..." : "Save"}
            </button>
            <button
              type="button"
              onClick={() => {
                setEditingDay(null);
                setEditingTimeSlot(null);
              }}
              className="bg-gray-200 text-gray-800 px-4 py-2 rounded-lg text-sm hover:bg-gray-300"
            >
              Cancel
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default Period;
