import { useState, useEffect } from "react";
import PropTypes from "prop-types";

const EMPTY_FORM = {
  firstName: "",
  middleName: "",
  lastName: "",
  dob: "",
  email: "",
  studentClass: "",
};

const AddStudentForm = ({ editingStudent, onSave, onCancelEdit, saving }) => {
  const [formData, setFormData] = useState(EMPTY_FORM);

  useEffect(() => {
    if (editingStudent) {
      setFormData({
        firstName: editingStudent.firstName || "",
        middleName: editingStudent.middleName || "",
        lastName: editingStudent.lastName || "",
        dob: editingStudent.dob || "",
        email: editingStudent.email || "",
        studentClass: editingStudent.studentClass || "",
      });
    } else {
      setFormData(EMPTY_FORM);
    }
  }, [editingStudent]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const ok = await onSave(formData);
    if (ok && !editingStudent) {
      setFormData(EMPTY_FORM);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="p-4 bg-gray-50 border border-gray-200 rounded-xl"
    >
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <input
          type="text"
          name="firstName"
          value={formData.firstName}
          onChange={handleChange}
          placeholder="First Name"
          className="w-full p-2 border rounded-lg bg-white text-sm"
          required
        />
        <input
          type="text"
          name="middleName"
          value={formData.middleName}
          onChange={handleChange}
          placeholder="Middle Name"
          className="w-full p-2 border rounded-lg bg-white text-sm"
        />
        <input
          type="text"
          name="lastName"
          value={formData.lastName}
          onChange={handleChange}
          placeholder="Last Name"
          className="w-full p-2 border rounded-lg bg-white text-sm"
          required
        />
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
        <input
          type="date"
          name="dob"
          value={formData.dob}
          onChange={handleChange}
          className="w-full p-2 border rounded-lg bg-white text-sm"
          required
        />
        <input
          type="email"
          name="email"
          value={formData.email}
          onChange={handleChange}
          placeholder="Email"
          className="w-full p-2 border rounded-lg bg-white text-sm"
          required
        />
        <input
          type="text"
          name="studentClass"
          value={formData.studentClass}
          onChange={handleChange}
          placeholder="Class (e.g. Grade 7B)"
          className="w-full p-2 border rounded-lg bg-white text-sm"
          required
        />
      </div>
      <div className="mt-4 flex gap-2">
        <button
          type="submit"
          disabled={saving}
          className="px-4 py-2 bg-custom-blue text-white rounded-lg text-sm font-medium hover:opacity-95 disabled:opacity-60"
        >
          {saving
            ? "Saving..."
            : editingStudent
            ? "Save Changes"
            : "Add Student"}
        </button>
        {editingStudent && (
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
  editingStudent: PropTypes.shape({
    id: PropTypes.string,
    Student_Id: PropTypes.string,
    firstName: PropTypes.string,
    middleName: PropTypes.string,
    lastName: PropTypes.string,
    dob: PropTypes.string,
    email: PropTypes.string,
    studentClass: PropTypes.string,
  }),
  onSave: PropTypes.func.isRequired,
  onCancelEdit: PropTypes.func.isRequired,
  saving: PropTypes.bool,
};

export default AddStudentForm;
