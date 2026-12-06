import { useState, useEffect } from "react";
import PropTypes from "prop-types";

const AddStudentForm = ({
  setStudents,
  editIndex,
  students,
  onSaveEdit,
  onCancelEdit,
}) => {
  const [firstName, setFirstName] = useState("");
  const [middleName, setMiddleName] = useState("");
  const [lastName, setLastName] = useState("");
  const [dob, setDob] = useState("");
  const [email, setEmail] = useState("");
  const [studentClass, setStudentClass] = useState("");

  useEffect(() => {
    if (editIndex !== null) {
      const studentToEdit = students[editIndex];
      setFirstName(studentToEdit.firstName);
      setMiddleName(studentToEdit.middleName);
      setLastName(studentToEdit.lastName);
      setDob(studentToEdit.dob);
      setEmail(studentToEdit.email);
      setStudentClass(studentToEdit.studentClass);
    } else {
      // Reset form for adding a new student
      setFirstName("");
      setMiddleName("");
      setLastName("");
      setDob("");
      setEmail("");
      setStudentClass("");
    }
  }, [editIndex, students]);

  const generateStudentId = () => {
    const uniqueId = Math.floor(1000 + Math.random() * 9000);
    return `ST/${uniqueId}/${studentClass}`;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const studentId =
      editIndex !== null ? students[editIndex].Student_Id : generateStudentId();
    const newStudent = {
      Student_Id: studentId,
      firstName,
      middleName,
      lastName,
      dob,
      email,
      studentClass,
    };

    if (editIndex !== null) {
      onSaveEdit(newStudent, editIndex);
    } else {
      setStudents((prevStudents) => [...prevStudents, newStudent]);
    }

    // Reset form
    setFirstName("");
    setMiddleName("");
    setLastName("");
    setDob("");
    setEmail("");
    setStudentClass("");
  };

  return (
    <form onSubmit={handleSubmit} className="p-4 bg-gray-50 border border-gray-200 rounded-xl">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div>
          <input
            type="text"
            name="firstName"
            value={firstName}
            onChange={(e) => setFirstName(e.target.value)}
            placeholder="First Name"
            className="w-full p-2 border rounded-lg"
            required
          />
        </div>
        <div>
          <input
            type="text"
            name="middleName"
            value={middleName}
            onChange={(e) => setMiddleName(e.target.value)}
            placeholder="Middle Name"
            className="w-full p-2 border rounded-lg"
          />
        </div>
        <div>
          <input
            type="text"
            name="lastName"
            value={lastName}
            onChange={(e) => setLastName(e.target.value)}
            placeholder="Last Name"
            className="w-full p-2 border rounded-lg"
            required
          />
        </div>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
        <div>
          <input
            type="date"
            name="dob"
            value={dob}
            onChange={(e) => setDob(e.target.value)}
            className="w-full p-2 border rounded-lg"
            required
          />
        </div>
        <div>
          <input
            type="email"
            name="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Email"
            className="w-full p-2 border rounded-lg"
            required
          />
        </div>
        <div>
          <input
            type="text"
            name="studentClass"
            value={studentClass}
            onChange={(e) => setStudentClass(e.target.value)}
            placeholder="Class"
            className="w-full p-2 border rounded-lg"
            required
          />
        </div>
      </div>
      <div className="mt-4 flex gap-2">
        <button
          type="submit"
          className="px-4 py-2 bg-custom-blue text-white rounded-lg text-sm font-medium hover:opacity-95"
        >
          {editIndex !== null ? "Save Changes" : "Add Student"}
        </button>
        {editIndex !== null && onCancelEdit && (
          <button
            type="button"
            onClick={onCancelEdit}
            className="px-4 py-2 bg-gray-200 text-gray-800 rounded-lg text-sm font-medium hover:bg-gray-300"
          >
            Cancel
          </button>
        )}
      </div>
    </form>
  );
};

AddStudentForm.propTypes = {
  setStudents: PropTypes.func.isRequired,
  editIndex: PropTypes.number,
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
  onSaveEdit: PropTypes.func.isRequired,
  onCancelEdit: PropTypes.func,
};

export default AddStudentForm;
