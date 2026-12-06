import { useState } from "react";
import { apiRequest } from "../../../services/apiClient";

const PerformancePage = () => {
  const [studentCode, setStudentCode] = useState("");
  const [note, setNote] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const wordCount = note.trim() ? note.trim().split(/\s+/).length : 0;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (wordCount > 20) {
      setError("Description cannot exceed 20 words.");
      setSuccess("");
      return;
    }

    setSubmitting(true);
    setError("");
    setSuccess("");
    try {
      const res = await apiRequest("/teacher/performance", {
        method: "POST",
        body: { studentCode: studentCode.trim(), note: note.trim() },
      });
      setSuccess(res.message || "Performance feedback recorded.");
      setStudentCode("");
      setNote("");
    } catch (err) {
      setError(err.message || "Failed to send performance feedback.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-3xl space-y-4">
      <h2 className="text-xl font-bold text-gray-900">
        Send Performance Feedback
      </h2>
      <form
        onSubmit={handleSubmit}
        className="bg-white shadow-sm border border-gray-200 rounded-xl p-6"
      >
        <div className="mb-4">
          <label
            htmlFor="studentId"
            className="block text-sm font-semibold text-gray-700 mb-1"
          >
            Student ID:
          </label>
          <input
            type="text"
            id="studentId"
            value={studentCode}
            onChange={(e) => {
              setStudentCode(e.target.value);
              setSuccess("");
            }}
            placeholder="e.g. ST/4536/7"
            className="border border-gray-300 rounded-lg p-2.5 w-full text-sm"
            required
          />
        </div>
        <div className="mb-4">
          <label
            htmlFor="description"
            className="block text-sm font-semibold text-gray-700 mb-1"
          >
            Description (max 20 words):
          </label>
          <textarea
            id="description"
            value={note}
            onChange={(e) => {
              setNote(e.target.value);
              setError("");
              setSuccess("");
            }}
            className="border border-gray-300 rounded-lg p-2.5 w-full text-sm"
            rows="3"
            required
          />
          <small className={wordCount > 20 ? "text-red-500" : "text-gray-500"}>
            {Math.max(0, 20 - wordCount)} words remaining ({wordCount}/20)
          </small>
        </div>
        {error && <p className="text-red-600 text-sm mb-3">{error}</p>}
        {success && (
          <p className="text-green-700 bg-green-50 border border-green-200 rounded-lg p-2.5 text-sm mb-3">
            {success}
          </p>
        )}
        <button
          type="submit"
          disabled={submitting}
          className="bg-teal-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-teal-700 disabled:opacity-60"
        >
          {submitting ? "Sending..." : "Send Feedback"}
        </button>
      </form>
    </div>
  );
};

export default PerformancePage;
