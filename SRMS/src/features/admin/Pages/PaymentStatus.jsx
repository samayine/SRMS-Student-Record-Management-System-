import { useState } from "react";
import PropTypes from "prop-types";
import StatusBadge from "../../../components/ui/StatusBadge";

const EMPTY_FORM = {
  studentName: "",
  amount: "",
  status: "",
  date: "",
  method: "",
};

const PaymentStatus = ({ payments, setPayments }) => {

  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState("All");
  const [editablePaymentId, setEditablePaymentId] = useState(null);
  const [formData, setFormData] = useState(EMPTY_FORM);

  const handleEdit = (payment) => {
    setEditablePaymentId(payment.id);
    setFormData({
      studentName: payment.studentName,
      amount: payment.amount,
      status: payment.status,
      date: payment.date,
      method: payment.method,
    });
  };

  const handleDelete = (id) => {
    setPayments((prev) => prev.filter((payment) => payment.id !== id));
    if (editablePaymentId === id) {
      setEditablePaymentId(null);
      setFormData(EMPTY_FORM);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (editablePaymentId) {
      setPayments((prev) =>
        prev.map((payment) =>
          payment.id === editablePaymentId
            ? { ...formData, id: editablePaymentId }
            : payment
        )
      );
      setEditablePaymentId(null);
    } else {
      const newPayment = { ...formData, id: crypto.randomUUID() };
      setPayments((prev) => [...prev, newPayment]);
    }
    setFormData(EMPTY_FORM);
  };

  const filteredPayments = payments.filter(
    (payment) =>
      (filterStatus === "All" || payment.status === filterStatus) &&
      payment.studentName.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="p-6 bg-white rounded-lg shadow">
      <h2 className="text-xl font-bold mb-4">Payment Status</h2>

      <div className="mb-4 flex flex-wrap gap-2">
        <input
          type="text"
          placeholder="Search by Student Name"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="border rounded p-2"
        />
        <select
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
          className="border rounded p-2"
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
          placeholder="Student Name"
          value={formData.studentName}
          onChange={(e) =>
            setFormData({ ...formData, studentName: e.target.value })
          }
          required
          className="border rounded p-2"
        />
        <input
          type="number"
          min="0"
          placeholder="Amount"
          value={formData.amount}
          onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
          required
          className="border rounded p-2"
        />
        <select
          value={formData.status}
          onChange={(e) => setFormData({ ...formData, status: e.target.value })}
          required
          className="border rounded p-2"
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
          className="border rounded p-2"
        />
        <input
          type="text"
          placeholder="Payment Method"
          value={formData.method}
          onChange={(e) => setFormData({ ...formData, method: e.target.value })}
          required
          className="border rounded p-2"
        />
        <button
          type="submit"
          className="bg-blue-600 text-white rounded px-4 py-2 hover:bg-blue-700"
        >
          {editablePaymentId ? "Update Payment" : "Add Payment"}
        </button>
        {editablePaymentId && (
          <button
            type="button"
            onClick={() => {
              setEditablePaymentId(null);
              setFormData(EMPTY_FORM);
            }}
            className="bg-gray-200 text-gray-800 rounded px-4 py-2 hover:bg-gray-300"
          >
            Cancel
          </button>
        )}
      </form>

      <div className="overflow-x-auto mt-4">
        <table className="min-w-full bg-white border border-gray-300">
          <thead>
            <tr>
              <th className="border px-4 py-2">Student Name</th>
              <th className="border px-4 py-2">Amount</th>
              <th className="border px-4 py-2">Status</th>
              <th className="border px-4 py-2">Payment Date</th>
              <th className="border px-4 py-2">Payment Method</th>
              <th className="border px-4 py-2">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredPayments.length === 0 ? (
              <tr>
                <td colSpan="6" className="border px-4 py-2 text-center text-gray-500">
                  No matching payment records found.
                </td>
              </tr>
            ) : (
              filteredPayments.map((payment) => (
                <tr key={payment.id}>
                  <td className="border px-4 py-2">{payment.studentName}</td>
                  <td className="border px-4 py-2">{payment.amount} Birr</td>
                  <td className="border px-4 py-2">
                    <StatusBadge status={payment.status} />
                  </td>
                  <td className="border px-4 py-2">{payment.date}</td>
                  <td className="border px-4 py-2">{payment.method}</td>
                  <td className="border px-4 py-2">
                    <button
                      type="button"
                      className="bg-blue-500 text-white px-2 py-1 mr-2 rounded hover:bg-blue-600"
                      onClick={() => handleEdit(payment)}
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      className="bg-red-500 text-white px-2 py-1 rounded hover:bg-red-600"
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
  setPayments: PropTypes.func.isRequired,
};

export default PaymentStatus;
