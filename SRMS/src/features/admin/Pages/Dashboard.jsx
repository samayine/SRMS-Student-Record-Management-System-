import PropTypes from "prop-types";
import { Link } from "react-router-dom";

const Dashboard = ({ studentCount, teacherCount }) => {
  return (
    <div className="p-6 bg-white rounded-lg shadow">
      <h1 className="text-2xl font-bold mb-2">Welcome, Admin</h1>
      <p className="mb-6 text-gray-600">
        Overview of the school management system. Manage students and teachers,
        track payment statuses, and maintain exam and class schedules.
      </p>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-blue-50 border border-blue-100 p-4 rounded-lg">
          <h2 className="font-semibold text-gray-700">Enrolled Students</h2>
          <p className="text-2xl font-bold text-custom-blue mt-1">
            {studentCount}
          </p>
        </div>
        <div className="bg-blue-50 border border-blue-100 p-4 rounded-lg">
          <h2 className="font-semibold text-gray-700">Active Teachers</h2>
          <p className="text-2xl font-bold text-custom-blue mt-1">
            {teacherCount}
          </p>
        </div>
        <div className="bg-blue-50 border border-blue-100 p-4 rounded-lg">
          <h2 className="font-semibold text-gray-700">Academic Term</h2>
          <p className="text-2xl font-bold text-custom-blue mt-1">
            Semester 1
          </p>
        </div>
      </div>
      <div className="mt-6">
        <h2 className="font-bold mb-2">Quick Actions</h2>
        <ul className="list-disc ml-5 space-y-1">
          <li>
            <Link
              to="/admin/managestudents"
              className="text-blue-600 hover:underline"
            >
              Manage Students
            </Link>
          </li>
          <li>
            <Link
              to="/admin/manageteachers"
              className="text-blue-600 hover:underline"
            >
              Manage Teachers
            </Link>
          </li>
          <li>
            <Link
              to="/admin/paymentstatus"
              className="text-blue-600 hover:underline"
            >
              View Payment Status
            </Link>
          </li>
          <li>
            <Link
              to="/admin/examschedule"
              className="text-blue-600 hover:underline"
            >
              Update Exam Schedule
            </Link>
          </li>
        </ul>
      </div>
    </div>
  );
};

Dashboard.propTypes = {
  studentCount: PropTypes.number.isRequired,
  teacherCount: PropTypes.number.isRequired,
};

export default Dashboard;
