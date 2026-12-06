import { useState } from "react";
import PropTypes from "prop-types";
import { apiRequest } from "../../../services/apiClient";

const ExamSchedule = ({ examSchedules, onRefresh }) => {
  const [selectedGrade, setSelectedGrade] = useState("Grade 7");
  const [newSection, setNewSection] = useState("");
  const [newSubject, setNewSubject] = useState("");
  const [newDate, setNewDate] = useState("");
  const [newLocation, setNewLocation] = useState("");
  const [newExaminer, setNewExaminer] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const resetForm = () => {
    setNewSection("");
    setNewSubject("");
    setNewDate("");
    setNewLocation("");
    setNewExaminer("");
    setEditingId(null);
  };

  const handleAddOrEditSchedule = async (e) => {
    e.preventDefault();

    if (!selectedGrade) {
      setErrorMessage("Please select a grade before saving an exam schedule.");
      return;
    }

    setErrorMessage("");
    setSaving(true);
    try {
      const payload = {
        grade: selectedGrade,
        section: newSection,
        subject: newSubject,
        date: newDate,
        location: newLocation,
        examiner: newExaminer,
      };
      if (editingId) {
        await apiRequest(`/admin/exams/${editingId}`, {
          method: "PATCH",
          body: payload,
        });
      } else {
        await apiRequest("/admin/exams", {
          method: "POST",
          body: payload,
        });
      }
      resetForm();
      await onRefresh();
    } catch (err) {
      setErrorMessage(err.message || "Failed to save exam schedule.");
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (schedule) => {
    setSelectedGrade(schedule.grade);
    setNewSection(schedule.section);
    setNewSubject(schedule.subject);
    setNewDate(schedule.date);
    setNewLocation(schedule.location);
    setNewExaminer(schedule.examiner);
    setEditingId(schedule.id);
    setErrorMessage("");
  };

  const handleDelete = async (id) => {
    setErrorMessage("");
    try {
      await apiRequest(`/admin/exams/${id}`, { method: "DELETE" });
      if (editingId === id) {
        resetForm();
      }
      await onRefresh();
    } catch (err) {
      setErrorMessage(err.message || "Failed to delete exam schedule.");
    }
  };

  const filteredSchedules = examSchedules.filter(
    (schedule) => schedule.grade === selectedGrade
  );

  return (
    <div className="p-6 bg-white rounded-xl shadow-sm border border-gray-200 space-y-6">
      <div>
        <label htmlFor="exam-grade" className="block text-sm font-semibold text-gray-700 mb-1">
          Select Grade:
        </label>
        <select
          id="exam-grade"
          value={selectedGrade}
          onChange={(e) => {
            setSelectedGrade(e.target.value);
            setErrorMessage("");
          }}
          className="border rounded-lg w-full sm:w-64 p-2 bg-white text-sm"
          required
        >
          <option value="">Select Grade</option>
          <option value="Grade 5">Grade 5</option>
          <option value="Grade 6">Grade 6</option>
          <option value="Grade 7">Grade 7</option>
          <option value="Grade 8">Grade 8</option>
        </select>
      </div>

      <div>
        <h2 className="text-xl font-bold text-gray-900 mb-3">
          Exam Schedule for {selectedGrade || "Select a Grade"}
        </h2>

        <div className="overflow-x-auto">
          <table className="min-w-full bg-white border border-gray-200 text-sm">
            <thead className="bg-gray-50 text-xs uppercase text-gray-600">
              <tr>
                <th className="border px-4 py-2.5 text-left">Section</th>
                <th className="border px-4 py-2.5 text-left">Subject</th>
                <th className="border px-4 py-2.5 text-left">Date</th>
                <th className="border px-4 py-2.5 text-left">Location</th>
                <th className="border px-4 py-2.5 text-left">Examiner</th>
                <th className="border px-4 py-2.5 text-left">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredSchedules.map((schedule) => (
                <tr key={schedule.id} className="hover:bg-gray-50">
                  <td className="border px-4 py-2.5">{schedule.section}</td>
                  <td className="border px-4 py-2.5 font-medium">{schedule.subject}</td>
                  <td className="border px-4 py-2.5">{schedule.date}</td>
                  <td className="border px-4 py-2.5">{schedule.location}</td>
                  <td className="border px-4 py-2.5">{schedule.examiner}</td>
                  <td className="border px-4 py-2.5">
                    <button
                      type="button"
                      onClick={() => handleEdit(schedule)}
                      className="bg-yellow-500 text-white px-3 py-1 mr-2 rounded text-xs hover:bg-yellow-600"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(schedule.id)}
                      className="bg-red-500 text-white px-3 py-1 rounded text-xs hover:bg-red-600"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}

              {filteredSchedules.length === 0 && (
                <tr>
                  <td colSpan="6" className="border px-4 py-6 text-center text-gray-500">
                    {selectedGrade
                      ? `No schedules found for ${selectedGrade}.`
                      : "Please select a grade to view or add schedules."}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <form onSubmit={handleAddOrEditSchedule} className="pt-4 border-t border-gray-200 space-y-4">
        <h3 className="text-base font-semibold text-gray-900">
          {editingId ? "Edit Exam Schedule" : "Add Exam Schedule"}
        </h3>
        {errorMessage && (
          <div className="p-3 bg-red-50 text-red-700 border border-red-200 rounded-lg text-sm">
            {errorMessage}
          </div>
        )}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <input
            type="text"
            placeholder="Section (e.g. B)"
            value={newSection}
            onChange={(e) => setNewSection(e.target.value)}
            className="border rounded-lg p-2 text-sm"
            required
          />
          <input
            type="text"
            placeholder="Subject"
            value={newSubject}
            onChange={(e) => setNewSubject(e.target.value)}
            className="border rounded-lg p-2 text-sm"
            required
          />
          <input
            type="date"
            value={newDate}
            onChange={(e) => setNewDate(e.target.value)}
            className="border rounded-lg p-2 text-sm"
            required
          />
          <input
            type="text"
            placeholder="Location (e.g. Room A101)"
            value={newLocation}
            onChange={(e) => setNewLocation(e.target.value)}
            className="border rounded-lg p-2 text-sm"
            required
          />
          <input
            type="text"
            placeholder="Examiner"
            value={newExaminer}
            onChange={(e) => setNewExaminer(e.target.value)}
            className="border rounded-lg p-2 text-sm"
            required
          />
        </div>
        <div className="flex gap-2">
          <button
            type="submit"
            disabled={saving}
            className="bg-custom-blue text-white rounded-lg px-4 py-2 text-sm font-medium hover:opacity-95 disabled:opacity-60"
          >
            {saving
              ? "Saving..."
              : editingId
              ? "Update Exam Schedule"
              : "Add Exam Schedule"}
          </button>
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="bg-gray-200 text-gray-800 rounded-lg px-4 py-2 text-sm hover:bg-gray-300"
            >
              Cancel
            </button>
          )}
        </div>
      </form>
    </div>
  );
};

ExamSchedule.propTypes = {
  examSchedules: PropTypes.arrayOf(
    PropTypes.shape({
      id: PropTypes.string.isRequired,
      grade: PropTypes.string.isRequired,
      section: PropTypes.string.isRequired,
      subject: PropTypes.string.isRequired,
      date: PropTypes.string.isRequired,
      location: PropTypes.string.isRequired,
      examiner: PropTypes.string.isRequired,
    })
  ).isRequired,
  onRefresh: PropTypes.func.isRequired,
};

export default ExamSchedule;
