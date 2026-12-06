import { useState } from "react";
import PropTypes from "prop-types";

const ExamSchedule = ({ examSchedules, setExamSchedules }) => {
  const [selectedGrade, setSelectedGrade] = useState("Grade 7");
  const [newSection, setNewSection] = useState("");
  const [newSubject, setNewSubject] = useState("");
  const [newDate, setNewDate] = useState("");
  const [newLocation, setNewLocation] = useState("");
  const [newExaminer, setNewExaminer] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [errorMessage, setErrorMessage] = useState("");

  const resetForm = () => {
    setNewSection("");
    setNewSubject("");
    setNewDate("");
    setNewLocation("");
    setNewExaminer("");
    setEditingId(null);
  };

  const handleAddOrEditSchedule = (e) => {
    e.preventDefault();

    if (!selectedGrade) {
      setErrorMessage("Please select a grade before saving an exam schedule.");
      return;
    }

    setErrorMessage("");
    const schedulePayload = {
      id: editingId || crypto.randomUUID(),
      grade: selectedGrade,
      section: newSection,
      subject: newSubject,
      date: newDate,
      location: newLocation,
      examiner: newExaminer,
    };

    if (editingId) {
      setExamSchedules((prev) =>
        prev.map((item) => (item.id === editingId ? schedulePayload : item))
      );
    } else {
      setExamSchedules((prev) => [...prev, schedulePayload]);
    }

    resetForm();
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

  const handleDelete = (id) => {
    setExamSchedules((prev) => prev.filter((item) => item.id !== id));
    if (editingId === id) {
      resetForm();
    }
  };

  const filteredSchedules = examSchedules.filter(
    (schedule) => schedule.grade === selectedGrade
  );

  return (
    <div className="p-6 bg-white rounded-lg shadow">
      <div className="mb-4">
        <label htmlFor="exam-grade" className="block text-xl font-bold mb-1">
          Select Grade:
        </label>
        <select
          id="exam-grade"
          value={selectedGrade}
          onChange={(e) => {
            setSelectedGrade(e.target.value);
            setErrorMessage("");
          }}
          className="border rounded w-full p-2"
        >
          <option value="">Select Grade</option>
          <option value="Grade 5">Grade 5</option>
          <option value="Grade 6">Grade 6</option>
          <option value="Grade 7">Grade 7</option>
          <option value="Grade 8">Grade 8</option>
        </select>
      </div>

      <h2 className="text-xl font-bold">
        Exam Schedule {selectedGrade ? `for ${selectedGrade}` : ""}
      </h2>

      <div className="overflow-x-auto mt-4">
        <table className="min-w-full bg-white border border-gray-300">
          <thead>
            <tr>
              <th className="border px-4 py-2">Section</th>
              <th className="border px-4 py-2">Subject</th>
              <th className="border px-4 py-2">Date</th>
              <th className="border px-4 py-2">Location</th>
              <th className="border px-4 py-2">Examiner</th>
              <th className="border px-4 py-2">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredSchedules.map((schedule) => (
              <tr key={schedule.id}>
                <td className="border px-4 py-2">{schedule.section}</td>
                <td className="border px-4 py-2">{schedule.subject}</td>
                <td className="border px-4 py-2">{schedule.date}</td>
                <td className="border px-4 py-2">{schedule.location}</td>
                <td className="border px-4 py-2">{schedule.examiner}</td>
                <td className="border px-4 py-2">
                  <button
                    type="button"
                    onClick={() => handleEdit(schedule)}
                    className="bg-yellow-500 text-white px-3 py-1 mr-2 rounded hover:bg-yellow-600"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(schedule.id)}
                    className="bg-red-500 text-white px-3 py-1 rounded hover:bg-red-600"
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}

            {filteredSchedules.length === 0 && (
              <tr>
                <td colSpan="6" className="border px-4 py-2 text-center text-gray-500">
                  {selectedGrade
                    ? `No schedules found for ${selectedGrade}.`
                    : "Select a grade to view or add exam schedules."}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <form onSubmit={handleAddOrEditSchedule} className="mt-8">
        {errorMessage && (
          <p className="mb-4 rounded bg-red-50 border border-red-200 px-4 py-2 text-sm text-red-700">
            {errorMessage}
          </p>
        )}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label htmlFor="exam-section" className="block mb-1 font-medium">
              Section
            </label>
            <input
              id="exam-section"
              type="text"
              value={newSection}
              onChange={(e) => setNewSection(e.target.value)}
              className="border rounded w-full p-2"
              required
            />
          </div>
          <div>
            <label htmlFor="exam-subject" className="block mb-1 font-medium">
              Subject
            </label>
            <input
              id="exam-subject"
              type="text"
              value={newSubject}
              onChange={(e) => setNewSubject(e.target.value)}
              className="border rounded w-full p-2"
              required
            />
          </div>
          <div>
            <label htmlFor="exam-date" className="block mb-1 font-medium">
              Date
            </label>
            <input
              id="exam-date"
              type="date"
              value={newDate}
              onChange={(e) => setNewDate(e.target.value)}
              className="border rounded w-full p-2"
              required
            />
          </div>
          <div>
            <label htmlFor="exam-location" className="block mb-1 font-medium">
              Location
            </label>
            <input
              id="exam-location"
              type="text"
              value={newLocation}
              onChange={(e) => setNewLocation(e.target.value)}
              className="border rounded w-full p-2"
              required
            />
          </div>
          <div className="md:col-span-2">
            <label htmlFor="exam-examiner" className="block mb-1 font-medium">
              Examiner
            </label>
            <input
              id="exam-examiner"
              type="text"
              value={newExaminer}
              onChange={(e) => setNewExaminer(e.target.value)}
              className="border rounded w-full p-2"
              required
            />
          </div>
        </div>
        <div className="mt-4 flex gap-2">
          <button
            type="submit"
            className="bg-blue-600 text-white rounded px-4 py-2 hover:bg-blue-700"
          >
            {editingId ? "Update Exam Schedule" : "Add Exam Schedule"}
          </button>
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="bg-gray-200 text-gray-800 rounded px-4 py-2 hover:bg-gray-300"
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
  setExamSchedules: PropTypes.func.isRequired,
};

export default ExamSchedule;
