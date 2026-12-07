import { useState } from "react";
import PropTypes from "prop-types";
import { FaDownload, FaEdit, FaFileUpload, FaSearch, FaTrash } from "react-icons/fa";
import { apiRequest } from "../../../services/apiClient";
import { downloadCsv } from "../../../utils/csv";
import AddStudentForm from "../Components/AddStudentForm";
import BulkImportStudentsModal from "../Components/BulkImportStudentsModal";

const ManageStudents = ({ students, onRefresh }) => {
  const [editingStudent, setEditingStudent] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [bulkModalOpen, setBulkModalOpen] = useState(false);

  const handleSaveStudent = async (formData) => {
    setSaving(true);
    setError("");
    try {
      if (editingStudent) {
        await apiRequest(`/admin/students/${editingStudent.id}`, {
          method: "PATCH",
          body: formData,
        });
        setEditingStudent(null);
      } else {
        await apiRequest("/admin/students", {
          method: "POST",
          body: formData,
        });
      }
      await onRefresh();
      return true;
    } catch (err) {
      setError(err.message || "Failed to save student record.");
      return false;
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteStudent = async (id) => {
    setError("");
    try {
      await apiRequest(`/admin/students/${id}`, { method: "DELETE" });
      if (editingStudent?.id === id) {
        setEditingStudent(null);
      }
      await onRefresh();
    } catch (err) {
      setError(err.message || "Failed to delete student.");
    }
  };

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const visibleStudents = students.filter((student) => {
    if (!normalizedQuery) return true;
    const fullName = `${student.firstName} ${student.middleName} ${student.lastName}`.toLowerCase();
    return (
      fullName.includes(normalizedQuery) ||
      student.Student_Id.toLowerCase().includes(normalizedQuery) ||
      student.studentClass.toLowerCase().includes(normalizedQuery)
    );
  });

  const handleExportStudentsCsv = () => {
    if (visibleStudents.length === 0) return;
    downloadCsv({
      filename: "srms-students-roster.csv",
      headers: [
        "Student ID",
        "First Name",
        "Middle Name",
        "Last Name",
        "Date of Birth",
        "Email",
        "Class",
      ],
      rows: visibleStudents.map((student) => [
        student.Student_Id,
        student.firstName,
        student.middleName,
        student.lastName,
        student.dob,
        student.email,
        student.studentClass,
      ]),
    });
  };

  return (
    <div className="p-6 bg-white rounded-xl shadow-sm border border-gray-200 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h2 className="text-xl font-bold text-gray-900">Manage Students</h2>
        <div className="flex flex-wrap items-center gap-2.5 w-full sm:w-auto">
          <div className="relative flex-1 sm:w-64">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by name, ID, or class..."
              className="w-full border border-gray-300 rounded-lg py-2 pl-9 pr-3 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm" />
          </div>
          <button
            type="button"
            onClick={handleExportStudentsCsv}
            disabled={visibleStudents.length === 0}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-gray-300 bg-white text-gray-700 text-sm font-medium hover:bg-gray-50 disabled:opacity-50"
          >
            <FaDownload className="text-xs" />
            <span>Export CSV</span>
          </button>
          <button
            type="button"
            onClick={() => setBulkModalOpen(true)}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-custom-blue text-white text-sm font-medium hover:opacity-95"
          >
            <FaFileUpload className="text-xs" />
            <span>Bulk Import</span>
          </button>
        </div>
      </div>

      {error && (
        <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-sm text-red-700">
          {error}
        </div>
      )}

      <AddStudentForm
        editingStudent={editingStudent}
        onSave={handleSaveStudent}
        onCancelEdit={() => setEditingStudent(null)}
        saving={saving}
      />

      <div className="overflow-x-auto">
        <table className="min-w-full bg-white border border-gray-200 text-sm">
          <thead className="bg-gray-50 text-xs uppercase text-gray-600">
            <tr>
              <th className="border px-4 py-2.5 text-left">Student ID</th>
              <th className="border px-4 py-2.5 text-left">First Name</th>
              <th className="border px-4 py-2.5 text-left">Middle Name</th>
              <th className="border px-4 py-2.5 text-left">Last Name</th>
              <th className="border px-4 py-2.5 text-left">Date of Birth</th>
              <th className="border px-4 py-2.5 text-left">Email</th>
              <th className="border px-4 py-2.5 text-left">Class</th>
              <th className="border px-4 py-2.5 text-left">Actions</th>
            </tr>
          </thead>
          <tbody>
            {visibleStudents.length === 0 ? (
              <tr>
                <td colSpan="8" className="border px-4 py-6 text-center text-gray-500">
                  {students.length === 0
                    ? "No students added yet. Use the form above to add a student."
                    : "No students match your search filter."}
                </td>
              </tr>
            ) : (
              visibleStudents.map((student) => (
                <tr key={student.id} className="hover:bg-gray-50">
                  <td className="border px-4 py-2.5 font-mono text-xs">{student.Student_Id}</td>
                  <td className="border px-4 py-2.5 font-medium">{student.firstName}</td>
                  <td className="border px-4 py-2.5">{student.middleName}</td>
                  <td className="border px-4 py-2.5">{student.lastName}</td>
                  <td className="border px-4 py-2.5">{student.dob}</td>
                  <td className="border px-4 py-2.5">{student.email}</td>
                  <td className="border px-4 py-2.5">{student.studentClass}</td>
                  <td className="border px-4 py-2.5">
                    <button
                      type="button"
                      onClick={() => setEditingStudent(student)}
                      aria-label={`Edit ${student.firstName}`}
                      className="text-blue-600 hover:text-blue-800"
                    >
                      <FaEdit />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteStudent(student.id)}
                      aria-label={`Delete ${student.firstName}`}
                      className="text-red-500 hover:text-red-700 ml-3"
                    >
                      <FaTrash />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <BulkImportStudentsModal
        isOpen={bulkModalOpen}
        onClose={() => setBulkModalOpen(false)}
        onImported={onRefresh}
      />
    </div>
  );
};

ManageStudents.propTypes = {
  students: PropTypes.arrayOf(
    PropTypes.shape({
      id: PropTypes.string.isRequired,
      Student_Id: PropTypes.string,
      firstName: PropTypes.string,
      middleName: PropTypes.string,
      lastName: PropTypes.string,
      dob: PropTypes.string,
      email: PropTypes.string,
      studentClass: PropTypes.string,
    })
  ).isRequired,
  onRefresh: PropTypes.func.isRequired,
};

export default ManageStudents;
