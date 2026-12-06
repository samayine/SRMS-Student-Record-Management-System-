import { PARENT_PAYMENTS } from "../../../data/mockAcademicData";

const STATUS_BADGE_CLASSES = {
  Paid: "bg-green-100 text-green-800",
  Pending: "bg-amber-100 text-amber-800",
  Unpaid: "bg-red-100 text-red-800",
};

function PaymentStatus() {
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
            {PARENT_PAYMENTS.map((payment) => (
              <tr key={payment.id} className="hover:bg-gray-50">
                <td className="py-3.5 px-4 font-mono text-xs text-gray-600">
                  {payment.id}
                </td>
                <td className="py-3.5 px-4 font-medium text-gray-900">
                  {payment.studentName}
                </td>
                <td className="py-3.5 px-4 text-gray-600">{payment.studentId}</td>
                <td className="py-3.5 px-4 text-gray-700">{payment.term}</td>
                <td className="py-3.5 px-4 font-medium">{payment.amount}</td>
                <td className="py-3.5 px-4">
                  <span
                    className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                      STATUS_BADGE_CLASSES[payment.status] || "bg-gray-100 text-gray-800"
                    }`}
                  >
                    {payment.status}
                  </span>
                </td>
                <td className="py-3.5 px-4 text-gray-600">
                  {payment.paymentDate}
                </td>
                <td className="py-3.5 px-4 text-gray-600">
                  {payment.paymentMethod}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default PaymentStatus;
