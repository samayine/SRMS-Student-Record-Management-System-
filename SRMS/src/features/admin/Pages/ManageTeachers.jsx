import { useState } from "react";
import PropTypes from "prop-types";
import AddTeacherForm from "../Components/AddTeacherForm";
import { FaEdit, FaTrashAlt } from "react-icons/fa";

const ManageTeachers = ({ teachers, setTeachers }) => {
  const [editingIndex, setEditingIndex] = useState(null);

  const handleEdit = (index) => {
    setEditingIndex(index);
  };

  const handleDelete = (index) => {
    const updatedTeachers = teachers.filter((_, i) => i !== index);
    setTeachers(updatedTeachers);
    if (editingIndex === index) {
      setEditingIndex(null);
    } else if (editingIndex !== null && editingIndex > index) {
      setEditingIndex(editingIndex - 1);
    }
  };

  const handleSaveEdit = (updatedTeacher) => {
    const updatedTeachers = teachers.map((teacher, index) =>
      index === editingIndex ? updatedTeacher : teacher
    );
    setTeachers(updatedTeachers);
    setEditingIndex(null);
  };

  return (
    <div className="p-6 bg-white rounded-lg shadow">
      <h2 className="text-xl font-bold mb-4">Manage Teachers</h2>

      <AddTeacherForm
        setTeachers={setTeachers}
        teachers={teachers}
        editIndex={editingIndex}
        onSaveEdit={handleSaveEdit}
      />

      <div className="overflow-x-auto mt-6">
        <table className="min-w-full bg-white border border-gray-300">
          <thead>
            <tr>
              <th className="border px-4 py-2">First Name</th>
              <th className="border px-4 py-2">Middle Name</th>
              <th className="border px-4 py-2">Last Name</th>
              <th className="border px-4 py-2">Subject</th>
              <th className="border px-4 py-2">Email</th>
              <th className="border px-4 py-2">Phone</th>
              <th className="border px-4 py-2">Title (Academic Level)</th>
              <th className="border px-4 py-2">Actions</th>
            </tr>
          </thead>
          <tbody>
            {teachers.length === 0 ? (
              <tr>
                <td colSpan="8" className="border px-4 py-2 text-center text-gray-500">
                  No teachers added yet. Use the form above to add a teacher.
                </td>
              </tr>
            ) : (
              teachers.map((teacher, index) => (
                <tr key={teacher.email || index}>
                  <td className="border px-4 py-2">{teacher.firstName}</td>
                  <td className="border px-4 py-2">{teacher.middleName}</td>
                  <td className="border px-4 py-2">{teacher.lastName}</td>
                  <td className="border px-4 py-2">{teacher.subject}</td>
                  <td className="border px-4 py-2">{teacher.email}</td>
                  <td className="border px-4 py-2">{teacher.phone}</td>
                  <td className="border px-4 py-2">{teacher.title}</td>
                  <td className="border px-4 py-2">
                    <button
                      type="button"
                      onClick={() => handleEdit(index)}
                      aria-label={`Edit ${teacher.firstName}`}
                      className="text-yellow-600 hover:text-yellow-700 mr-2"
                    >
                      <FaEdit />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(index)}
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
      firstName: PropTypes.string,
      middleName: PropTypes.string,
      lastName: PropTypes.string,
      subject: PropTypes.string,
      email: PropTypes.string,
      phone: PropTypes.string,
      title: PropTypes.string,
    })
  ).isRequired,
  setTeachers: PropTypes.func.isRequired,
};

export default ManageTeachers;
