import { useState } from "react";
import PropTypes from "prop-types";
import { FaEdit, FaTrash } from "react-icons/fa";
import AddStudentForm from "../Components/AddStudentForm";

const ManageStudents = ({ students, setStudents }) => {
  const [editIndex, setEditIndex] = useState(null);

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

  return (
    <div className="p-6 bg-white rounded-lg shadow">
      <h2 className="text-xl font-bold mb-4">Manage Students</h2>
      <AddStudentForm
        setStudents={setStudents}
        editIndex={editIndex}
        students={students}
        onSaveEdit={handleEditStudent}
      />

      <div className="overflow-x-auto mt-6">
        <table className="min-w-full bg-white border border-gray-300">
          <thead>
            <tr>
              <th className="border px-4 py-2">Student ID</th>
              <th className="border px-4 py-2">First Name</th>
              <th className="border px-4 py-2">Middle Name</th>
              <th className="border px-4 py-2">Last Name</th>
              <th className="border px-4 py-2">Date of Birth</th>
              <th className="border px-4 py-2">Email</th>
              <th className="border px-4 py-2">Class</th>
              <th className="border px-4 py-2">Actions</th>
            </tr>
          </thead>
          <tbody>
            {students.length === 0 ? (
              <tr>
                <td colSpan="8" className="border px-4 py-2 text-center text-gray-500">
                  No students added yet. Use the form above to add a student.
                </td>
              </tr>
            ) : (
              students.map((student, index) => (
                <tr key={student.Student_Id || index}>
                  <td className="border px-4 py-2">{student.Student_Id}</td>
                  <td className="border px-4 py-2">{student.firstName}</td>
                  <td className="border px-4 py-2">{student.middleName}</td>
                  <td className="border px-4 py-2">{student.lastName}</td>
                  <td className="border px-4 py-2">{student.dob}</td>
                  <td className="border px-4 py-2">{student.email}</td>
                  <td className="border px-4 py-2">{student.studentClass}</td>
                  <td className="border px-4 py-2">
                    <button
                      type="button"
                      onClick={() => setEditIndex(index)}
                      aria-label={`Edit ${student.firstName}`}
                      className="text-blue-500 hover:text-blue-700"
                    >
                      <FaEdit />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteStudent(index)}
                      aria-label={`Delete ${student.firstName}`}
                      className="text-red-500 hover:text-red-700 ml-2"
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
