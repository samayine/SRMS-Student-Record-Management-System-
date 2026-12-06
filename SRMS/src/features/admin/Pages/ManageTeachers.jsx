import { useState } from "react";
import PropTypes from "prop-types";
import { FaEdit, FaSearch, FaTrashAlt } from "react-icons/fa";
import { apiRequest } from "../../../services/apiClient";
import AddTeacherForm from "../Components/AddTeacherForm";

const ManageTeachers = ({ teachers, onRefresh }) => {
  const [editingTeacher, setEditingTeacher] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const handleSaveTeacher = async (formData) => {
    setSaving(true);
    setError("");
    try {
      if (editingTeacher) {
        await apiRequest(`/admin/teachers/${editingTeacher.id}`, {
          method: "PATCH",
          body: formData,
        });
        setEditingTeacher(null);
      } else {
        await apiRequest("/admin/teachers", {
          method: "POST",
          body: formData,
        });
      }
      await onRefresh();
      return true;
    } catch (err) {
      setError(err.message || "Failed to save teacher record.");
      return false;
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    setError("");
    try {
      await apiRequest(`/admin/teachers/${id}`, { method: "DELETE" });
      if (editingTeacher?.id === id) {
        setEditingTeacher(null);
      }
      await onRefresh();
    } catch (err) {
      setError(err.message || "Failed to delete teacher.");
    }
  };

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const visibleTeachers = teachers.filter((teacher) => {
    if (!normalizedQuery) return true;
    const fullName = `${teacher.firstName} ${teacher.middleName} ${teacher.lastName}`.toLowerCase();
    return (
      fullName.includes(normalizedQuery) ||
      teacher.subject.toLowerCase().includes(normalizedQuery) ||
      teacher.email.toLowerCase().includes(normalizedQuery)
    );
  });

  return (
    <div className="p-6 bg-white rounded-xl shadow-sm border border-gray-200 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h2 className="text-xl font-bold text-gray-900">Manage Teachers</h2>
        <div className="relative w-full sm:w-72">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by name, subject, or email..."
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

      <AddTeacherForm
        editingTeacher={editingTeacher}
        onSave={handleSaveTeacher}
        onCancelEdit={() => setEditingTeacher(null)}
        saving={saving}
      />

      <div className="overflow-x-auto">
        <table className="min-w-full bg-white border border-gray-200 text-sm">
          <thead className="bg-gray-50 text-xs uppercase text-gray-600">
            <tr>
              <th className="border px-4 py-2.5 text-left">First Name</th>
              <th className="border px-4 py-2.5 text-left">Middle Name</th>
              <th className="border px-4 py-2.5 text-left">Last Name</th>
              <th className="border px-4 py-2.5 text-left">Subject</th>
              <th className="border px-4 py-2.5 text-left">Email</th>
              <th className="border px-4 py-2.5 text-left">Phone</th>
              <th className="border px-4 py-2.5 text-left">Title</th>
              <th className="border px-4 py-2.5 text-left">Actions</th>
            </tr>
          </thead>
          <tbody>
            {visibleTeachers.length === 0 ? (
              <tr>
                <td colSpan="8" className="border px-4 py-6 text-center text-gray-500">
                  {teachers.length === 0
                    ? "No teachers added yet. Use the form above to add a teacher."
                    : "No teachers match your search filter."}
                </td>
              </tr>
            ) : (
              visibleTeachers.map((teacher) => (
                <tr key={teacher.id} className="hover:bg-gray-50">
                  <td className="border px-4 py-2.5 font-medium">{teacher.firstName}</td>
                  <td className="border px-4 py-2.5">{teacher.middleName}</td>
                  <td className="border px-4 py-2.5">{teacher.lastName}</td>
                  <td className="border px-4 py-2.5">{teacher.subject}</td>
                  <td className="border px-4 py-2.5">{teacher.email}</td>
                  <td className="border px-4 py-2.5">{teacher.phone}</td>
                  <td className="border px-4 py-2.5">{teacher.title}</td>
                  <td className="border px-4 py-2.5">
                    <button
                      type="button"
                      onClick={() => setEditingTeacher(teacher)}
                      aria-label={`Edit ${teacher.firstName}`}
                      className="text-yellow-600 hover:text-yellow-700 mr-3"
                    >
                      <FaEdit />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(teacher.id)}
                      aria-label={`Delete ${teacher.firstName}`}
                      className="text-red-500 hover:text-red-700"
                    >
                      <FaTrashAlt />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

ManageTeachers.propTypes = {
  teachers: PropTypes.arrayOf(
    PropTypes.shape({
      id: PropTypes.string.isRequired,
      firstName: PropTypes.string,
      middleName: PropTypes.string,
      lastName: PropTypes.string,
      subject: PropTypes.string,
      email: PropTypes.string,
      phone: PropTypes.string,
      title: PropTypes.string,
    })
  ).isRequired,
  onRefresh: PropTypes.func.isRequired,
};

export default ManageTeachers;
