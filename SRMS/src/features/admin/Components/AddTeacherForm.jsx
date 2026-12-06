import { useState, useEffect } from "react";
import PropTypes from "prop-types";

const EMPTY_FORM = {
  firstName: "",
  middleName: "",
  lastName: "",
  subject: "",
  email: "",
  phone: "",
  title: "",
};

const AddTeacherForm = ({ editingTeacher, onSave, onCancelEdit, saving }) => {
  const [formData, setFormData] = useState(EMPTY_FORM);

  useEffect(() => {
    if (editingTeacher) {
      setFormData({
        firstName: editingTeacher.firstName || "",
        middleName: editingTeacher.middleName || "",
        lastName: editingTeacher.lastName || "",
        subject: editingTeacher.subject || "",
        email: editingTeacher.email || "",
        phone: editingTeacher.phone || "",
        title: editingTeacher.title || "",
      });
    } else {
      setFormData(EMPTY_FORM);
    }
  }, [editingTeacher]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const ok = await onSave(formData);
    if (ok && !editingTeacher) {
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
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mt-4">
        <input
          type="text"
          name="subject"
          value={formData.subject}
          onChange={handleChange}
          placeholder="Subject (e.g. Physics)"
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
          name="phone"
          value={formData.phone}
          onChange={handleChange}
          placeholder="Phone"
          className="w-full p-2 border rounded-lg bg-white text-sm"
          required
        />
        <input
          type="text"
          name="title"
          value={formData.title}
          onChange={handleChange}
          placeholder="Title (Academic Level)"
          className="w-full p-2 border rounded-lg bg-white text-sm"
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
            : editingTeacher
            ? "Save Changes"
            : "Add Teacher"}
        </button>
        {editingTeacher && (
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
  editingTeacher: PropTypes.shape({
    id: PropTypes.string,
    firstName: PropTypes.string,
    middleName: PropTypes.string,
    lastName: PropTypes.string,
    subject: PropTypes.string,
    email: PropTypes.string,
    phone: PropTypes.string,
    title: PropTypes.string,
  }),
  onSave: PropTypes.func.isRequired,
  onCancelEdit: PropTypes.func.isRequired,
  saving: PropTypes.bool,
};

export default AddTeacherForm;
