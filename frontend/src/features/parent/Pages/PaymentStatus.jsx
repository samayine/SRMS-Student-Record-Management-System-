import { useEffect, useState } from "react";
import StatusBadge from "../../../components/ui/StatusBadge";
import { apiRequest } from "../../../services/apiClient";

function PaymentStatus() {
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    apiRequest("/parent/payments")
      .then((res) => {
        if (active) setPayments(res.payments || []);
      })
      .catch((err) => {
        if (active) setError(err.message || "Failed to load payment records.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-xl font-semibold text-gray-900">
          Tuition &amp; Fee Payments
        </h2>
        <p className="text-sm text-gray-500">
          Payment history and upcoming balances for your child
        </p>
      </div>

      {error && (
        <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-sm text-red-700">
          {error}
        </div>
      )}

      <div className="bg-white shadow-sm border border-gray-200 rounded-xl overflow-x-auto">
        <table className="min-w-full text-sm text-left text-gray-800">
          <thead className="text-xs font-semibold uppercase bg-gray-50 text-gray-600 border-b border-gray-200">
            <tr>
              <th scope="col" className="py-3 px-4">Reference</th>
              <th scope="col" className="py-3 px-4">Student Name</th>
              <th scope="col" className="py-3 px-4">Student ID</th>
              <th scope="col" className="py-3 px-4">Description</th>
              <th scope="col" className="py-3 px-4">Amount</th>
              <th scope="col" className="py-3 px-4">Status</th>
              <th scope="col" className="py-3 px-4">Payment Date</th>
              <th scope="col" className="py-3 px-4">Method</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {loading ? (
              <tr>
                <td colSpan="8" className="py-6 px-4 text-center text-gray-500">
                  Loading payment history...
                </td>
              </tr>
            ) : payments.length === 0 ? (
              <tr>
                <td colSpan="8" className="py-6 px-4 text-center text-gray-500">
                  No payment records found.
                </td>
              </tr>
            ) : (
              payments.map((payment) => (
                <tr key={payment.id} className="hover:bg-gray-50">
                  <td className="py-3.5 px-4 font-mono text-xs text-gray-600">
                    {payment.referenceCode}
                  </td>
                  <td className="py-3.5 px-4 font-medium text-gray-900">
                    {payment.studentName}
                  </td>
                  <td className="py-3.5 px-4 text-gray-600">{payment.studentId}</td>
                  <td className="py-3.5 px-4 text-gray-700">{payment.term}</td>
                  <td className="py-3.5 px-4 font-medium">{payment.amount}</td>
                  <td className="py-3.5 px-4">
                    <StatusBadge status={payment.status} />
                  </td>
                  <td className="py-3.5 px-4 text-gray-600">
                    {payment.paymentDate}
                  </td>
                  <td className="py-3.5 px-4 text-gray-600">
                    {payment.paymentMethod}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default PaymentStatus;
