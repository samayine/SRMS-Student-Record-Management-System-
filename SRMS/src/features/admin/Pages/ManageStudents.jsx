import { useState } from "react";
import PropTypes from "prop-types";
import { FaEdit, FaSearch, FaTrash } from "react-icons/fa";
import AddStudentForm from "../Components/AddStudentForm";

const ManageStudents = ({ students, setStudents }) => {
  const [editIndex, setEditIndex] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");

  const handleEditStudent = (updatedStudent, index) => {
    const updatedStudents = [...students];
    updatedStudents[index] = updatedStudent;
    setStudents(updatedStudents);
    setEditIndex(null);
  };

  const handleDeleteStudent = (index) => {
    setStudents(students.filter((_, i) => i !== index));
    if (editIndex === index) {
      setEditIndex(null);
    } else if (editIndex !== null && editIndex > index) {
      setEditIndex(editIndex - 1);
    }
  };

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const visibleStudents = students
    .map((student, index) => ({ student, index }))
    .filter(({ student }) => {
      if (!normalizedQuery) return true;
      const fullName = `${student.firstName} ${student.middleName} ${student.lastName}`.toLowerCase();
      return (
        fullName.includes(normalizedQuery) ||
        student.Student_Id.toLowerCase().includes(normalizedQuery) ||
        student.studentClass.toLowerCase().includes(normalizedQuery)
      );
    });

  return (
    <div className="p-6 bg-white rounded-xl shadow-sm border border-gray-200 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h2 className="text-xl font-bold text-gray-900">Manage Students</h2>
        <div className="relative w-full sm:w-72">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by name, ID, or class..."
            className="w-full border border-gray-300 rounded-lg py-2 pl-9 pr-3 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm" />
        </div>
      </div>

      <AddStudentForm
        setStudents={setStudents}
        editIndex={editIndex}
        students={students}
        onSaveEdit={handleEditStudent}
        onCancelEdit={() => setEditIndex(null)}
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
              visibleStudents.map(({ student, index }) => (
                <tr key={student.Student_Id || index} className="hover:bg-gray-50">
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
                      onClick={() => setEditIndex(index)}
                      aria-label={`Edit ${student.firstName}`}
                      className="text-blue-600 hover:text-blue-800"
                    >
                      <FaEdit />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteStudent(index)}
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
    </div>
  );
};

ManageStudents.propTypes = {
  students: PropTypes.arrayOf(
    PropTypes.shape({
      Student_Id: PropTypes.string,
      firstName: PropTypes.string,
      middleName: PropTypes.string,
      lastName: PropTypes.string,
      dob: PropTypes.string,
      email: PropTypes.string,
      studentClass: PropTypes.string,
    })
  ).isRequired,
  setStudents: PropTypes.func.isRequired,
};

export default ManageStudents;
