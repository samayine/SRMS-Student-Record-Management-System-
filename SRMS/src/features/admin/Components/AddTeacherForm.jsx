import { useState, useEffect } from "react";
import PropTypes from "prop-types";

const AddTeacherForm = ({
  setTeachers,
  teachers,
  editIndex,
  onSaveEdit,
  onCancelEdit,
}) => {
  const [formData, setFormData] = useState({
    firstName: "",
    middleName: "",
    lastName: "",
    subject: "",
    email: "",
    phone: "",
    title: "",
  });

  // Load teacher data into the form when editing
  useEffect(() => {
    if (editIndex !== null) {
      setFormData(teachers[editIndex]);
    } else {
      setFormData({
        firstName: "",
        middleName: "",
        lastName: "",
        subject: "",
        email: "",
        phone: "",
        title: "",
      });
    }
  }, [editIndex, teachers]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (editIndex !== null) {
      onSaveEdit(formData);
    } else {
      setTeachers([...teachers, formData]);
    }
    setFormData({
      firstName: "",
      middleName: "",
      lastName: "",
      subject: "",
      email: "",
      phone: "",
      title: "",
    });
  };

  return (
    <form onSubmit={handleSubmit} className="p-4 bg-gray-50 border border-gray-200 rounded-xl">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div>
          <input
            type="text"
            name="firstName"
            value={formData.firstName}
            onChange={handleChange}
            placeholder="First Name"
            className="w-full p-2 border rounded-lg"
            required
          />
        </div>
        <div>
          <input
            type="text"
            name="middleName"
            value={formData.middleName}
            onChange={handleChange}
            placeholder="Middle Name"
            className="w-full p-2 border rounded-lg"
          />
        </div>
        <div>
          <input
            type="text"
            name="lastName"
            value={formData.lastName}
            onChange={handleChange}
            placeholder="Last Name"
            className="w-full p-2 border rounded-lg"
            required
          />
        </div>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mt-4">
        <div>
          <input
            type="text"
            name="subject"
            value={formData.subject}
            onChange={handleChange}
            placeholder="Subject"
            className="w-full p-2 border rounded-lg"
            required
          />
        </div>
        <div>
          <input
            type="email"
            name="email"
            value={formData.email}
            onChange={handleChange}
            placeholder="Email"
            className="w-full p-2 border rounded-lg"
            required
          />
        </div>
        <div>
          <input
            type="text"
            name="phone"
            value={formData.phone}
            onChange={handleChange}
            placeholder="Phone"
            className="w-full p-2 border rounded-lg"
            required
          />
        </div>
        <div>
          <input
            type="text"
            name="title"
            value={formData.title}
            onChange={handleChange}
            placeholder="Title (Academic Level)"
            className="w-full p-2 border rounded-lg"
          />
        </div>
      </div>

      <div className="mt-4 flex gap-2">
        <button
          type="submit"
          className="px-4 py-2 bg-custom-blue text-white rounded-lg text-sm font-medium hover:opacity-95"
        >
          {editIndex !== null ? "Save Changes" : "Add Teacher"}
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

AddTeacherForm.propTypes = {
  setTeachers: PropTypes.func.isRequired,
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
  editIndex: PropTypes.number,
  onSaveEdit: PropTypes.func.isRequired,
  onCancelEdit: PropTypes.func,
};

export default AddTeacherForm;
