import { useState } from "react";
import PropTypes from "prop-types";
import StatusBadge from "../../../components/ui/StatusBadge";
import { apiRequest } from "../../../services/apiClient";

const EMPTY_FORM = {
  studentName: "",
  amount: "",
  status: "",
  date: "",
  method: "",
};

const PaymentStatus = ({ payments, onRefresh }) => {
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState("All");
  const [editablePaymentId, setEditablePaymentId] = useState(null);
  const [formData, setFormData] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const handleEdit = (payment) => {
    setEditablePaymentId(payment.id);
    setError("");
    setFormData({
      studentName: payment.studentName,
      amount: payment.amount,
      status: payment.status,
      date: payment.date,
      method: payment.method,
    });
  };

  const handleDelete = async (id) => {
    setError("");
    try {
      await apiRequest(`/admin/payments/${id}`, { method: "DELETE" });
      if (editablePaymentId === id) {
        setEditablePaymentId(null);
        setFormData(EMPTY_FORM);
      }
      await onRefresh();
    } catch (err) {
      setError(err.message || "Failed to delete payment record.");
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError("");
    try {
      const payload = {
        studentName: formData.studentName,
        amount: Number(formData.amount),
        status: formData.status,
        date: formData.date,
        method: formData.method,
      };
      if (editablePaymentId) {
        await apiRequest(`/admin/payments/${editablePaymentId}`, {
          method: "PATCH",
          body: payload,
        });
        setEditablePaymentId(null);
      } else {
        await apiRequest("/admin/payments", {
          method: "POST",
          body: payload,
        });
      }
      setFormData(EMPTY_FORM);
      await onRefresh();
    } catch (err) {
      setError(err.message || "Failed to save payment record.");
    } finally {
      setSaving(false);
    }
  };

  const filteredPayments = payments.filter(
    (payment) =>
      (filterStatus === "All" || payment.status === filterStatus) &&
      payment.studentName.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="p-6 bg-white rounded-xl shadow-sm border border-gray-200">
      <h2 className="text-xl font-bold mb-4 text-gray-900">Payment Status</h2>

      {error && (
        <div className="mb-4 p-3 rounded-lg bg-red-50 border border-red-200 text-sm text-red-700">
          {error}
        </div>
      )}

      <div className="mb-4 flex flex-wrap gap-2">
        <input
          type="text"
          placeholder="Search by Student Name"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="border rounded-lg p-2 text-sm"
        />
        <select
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
          className="border rounded-lg p-2 text-sm bg-white"
        >
          <option value="All">All Statuses</option>
          <option value="Paid">Paid</option>
          <option value="Pending">Pending</option>
          <option value="Unpaid">Unpaid</option>
        </select>
      </div>

      <form onSubmit={handleSubmit} className="mb-6 flex flex-wrap gap-2">
        <input
          type="text"
          placeholder="Student Name or ID"
          value={formData.studentName}
          onChange={(e) =>
            setFormData({ ...formData, studentName: e.target.value })
          }
          required
          className="border rounded-lg p-2 text-sm"
        />
        <input
          type="number"
          min="0"
          placeholder="Amount"
          value={formData.amount}
          onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
          required
          className="border rounded-lg p-2 text-sm"
        />
        <select
          value={formData.status}
          onChange={(e) => setFormData({ ...formData, status: e.target.value })}
          required
          className="border rounded-lg p-2 text-sm bg-white"
        >
          <option value="">Select Status</option>
          <option value="Paid">Paid</option>
          <option value="Pending">Pending</option>
          <option value="Unpaid">Unpaid</option>
        </select>
        <input
          type="date"
          value={formData.date}
          onChange={(e) => setFormData({ ...formData, date: e.target.value })}
          required
          className="border rounded-lg p-2 text-sm"
        />
        <input
          type="text"
          placeholder="Payment Method"
          value={formData.method}
          onChange={(e) => setFormData({ ...formData, method: e.target.value })}
          required
          className="border rounded-lg p-2 text-sm"
        />
        <button
          type="submit"
          disabled={saving}
          className="bg-custom-blue text-white rounded-lg px-4 py-2 text-sm font-medium hover:opacity-95 disabled:opacity-60"
        >
          {saving
            ? "Saving..."
            : editablePaymentId
            ? "Update Payment"
            : "Add Payment"}
        </button>
        {editablePaymentId && (
          <button
            type="button"
            onClick={() => {
              setEditablePaymentId(null);
              setFormData(EMPTY_FORM);
            }}
            className="bg-gray-200 text-gray-800 rounded-lg px-4 py-2 text-sm hover:bg-gray-300"
          >
            Cancel
          </button>
        )}
      </form>

      <div className="overflow-x-auto mt-4">
        <table className="min-w-full bg-white border border-gray-200 text-sm">
          <thead className="bg-gray-50 text-xs uppercase text-gray-600">
            <tr>
              <th className="border px-4 py-2.5 text-left">Student Name</th>
              <th className="border px-4 py-2.5 text-left">Amount</th>
              <th className="border px-4 py-2.5 text-left">Status</th>
              <th className="border px-4 py-2.5 text-left">Payment Date</th>
              <th className="border px-4 py-2.5 text-left">Payment Method</th>
              <th className="border px-4 py-2.5 text-left">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredPayments.length === 0 ? (
              <tr>
                <td colSpan="6" className="border px-4 py-6 text-center text-gray-500">
                  No matching payment records found.
                </td>
              </tr>
            ) : (
              filteredPayments.map((payment) => (
                <tr key={payment.id} className="hover:bg-gray-50">
                  <td className="border px-4 py-2.5 font-medium">{payment.studentName}</td>
                  <td className="border px-4 py-2.5">{payment.amount} Birr</td>
                  <td className="border px-4 py-2.5">
                    <StatusBadge status={payment.status} />
                  </td>
                  <td className="border px-4 py-2.5">{payment.date}</td>
                  <td className="border px-4 py-2.5">{payment.method}</td>
                  <td className="border px-4 py-2.5">
                    <button
                      type="button"
                      className="bg-blue-500 text-white px-2.5 py-1 mr-2 rounded text-xs hover:bg-blue-600"
                      onClick={() => handleEdit(payment)}
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      className="bg-red-500 text-white px-2.5 py-1 rounded text-xs hover:bg-red-600"
                      onClick={() => handleDelete(payment.id)}
                    >
                      Delete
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

PaymentStatus.propTypes = {
  payments: PropTypes.arrayOf(
    PropTypes.shape({
      id: PropTypes.string.isRequired,
      studentName: PropTypes.string.isRequired,
      amount: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
      status: PropTypes.string.isRequired,
      date: PropTypes.string.isRequired,
      method: PropTypes.string.isRequired,
    })
  ).isRequired,
  onRefresh: PropTypes.func.isRequired,
};

export default PaymentStatus;
