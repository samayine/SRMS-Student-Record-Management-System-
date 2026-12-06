import PropTypes from "prop-types";
import { Link } from "react-router-dom";

const Dashboard = ({
  studentCount,
  teacherCount,
  outstandingPaymentsCount,
  examCount,
}) => {
  const metrics = [
    { label: "Enrolled Students", value: studentCount, accent: "text-custom-blue" },
    { label: "Active Teachers", value: teacherCount, accent: "text-custom-blue" },
    { label: "Pending / Unpaid Fees", value: outstandingPaymentsCount, accent: "text-amber-600" },
    { label: "Scheduled Exams", value: examCount, accent: "text-teal-700" },
  ];

  return (
    <div className="space-y-6">
      <div className="p-6 bg-white rounded-xl shadow-sm border border-gray-200">
        <h2 className="text-2xl font-bold text-gray-900 mb-1">Welcome, Admin</h2>
        <p className="text-sm text-gray-600 mb-6">
          Overview of the school management system. All counts below reflect
          your live session edits across Admin portals.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          {metrics.map((metric) => (
            <div
              key={metric.label}
              className="bg-gray-50 border border-gray-200 p-4 rounded-xl"
            >
              <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                {metric.label}
              </p>
              <p className={`text-2xl font-bold mt-1 ${metric.accent}`}>
                {metric.value}
              </p>
            </div>
          ))}
        </div>
      </div>

      <div className="p-6 bg-white rounded-xl shadow-sm border border-gray-200">
        <h3 className="text-lg font-semibold text-gray-900 mb-3">Quick Actions</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <Link
            to="/admin/managestudents"
            className="p-3.5 rounded-lg border border-gray-200 hover:border-blue-300 hover:bg-blue-50 text-sm font-medium text-custom-blue transition-colors"
          >
            Manage Students →
          </Link>
          <Link
            to="/admin/manageteachers"
            className="p-3.5 rounded-lg border border-gray-200 hover:border-blue-300 hover:bg-blue-50 text-sm font-medium text-custom-blue transition-colors"
          >
            Manage Teachers →
          </Link>
          <Link
            to="/admin/paymentstatus"
            className="p-3.5 rounded-lg border border-gray-200 hover:border-blue-300 hover:bg-blue-50 text-sm font-medium text-custom-blue transition-colors"
          >
            View Payment Status →
          </Link>
          <Link
            to="/admin/examschedule"
            className="p-3.5 rounded-lg border border-gray-200 hover:border-blue-300 hover:bg-blue-50 text-sm font-medium text-custom-blue transition-colors"
          >
            Update Exam Schedule →
          </Link>
        </div>
      </div>
    </div>
  );
};

Dashboard.propTypes = {
  studentCount: PropTypes.number.isRequired,
  teacherCount: PropTypes.number.isRequired,
  outstandingPaymentsCount: PropTypes.number.isRequired,
  examCount: PropTypes.number.isRequired,
};

export default Dashboard;
