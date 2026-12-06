import PropTypes from "prop-types";
import { useAuth } from "../../../context/authHelpers";
import teacher from "../../../assets/teacher.png";

const TeacherDashboard = ({ onEditProfile }) => {
  const { user } = useAuth();
  const fullName = user?.fullName || "Instructor";
  const email = user?.email || "—";
  const subject = user?.teacherProfile?.subject || "General";
  const academicTitle = user?.teacherProfile?.academicTitle || "Faculty";

  return (
    <div className="space-y-6">
      <section className="bg-teal-600 rounded-xl p-6 text-white flex items-center justify-between gap-4 shadow-sm">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold mb-1">
            Welcome back, {fullName}
          </h2>
          <p className="text-teal-50 text-sm sm:text-base">
            Manage class assessments, exam schedules, and weekly teaching plans.
          </p>
        </div>
        <div className="w-16 h-16 sm:w-20 sm:h-20 shrink-0 rounded-lg overflow-hidden bg-white/10">
          <img
            src={teacher}
            alt="Teacher illustration"
            className="w-full h-full object-cover"
          />
        </div>
      </section>

      <section className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
        <div className="bg-white border border-gray-200 p-6 rounded-xl shadow-sm space-y-2">
          <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
            Instructor Details
          </p>
          <h3 className="text-teal-700 font-semibold text-lg">{fullName}</h3>
          <p className="text-sm text-gray-600">Email: {email}</p>
          {onEditProfile && (
            <button
              type="button"
              onClick={onEditProfile}
              className="mt-2 inline-block text-xs font-medium text-teal-700 hover:underline"
            >
              Update profile photo or password
            </button>
          )}
        </div>

        <div className="bg-white border border-gray-200 p-6 rounded-xl shadow-sm space-y-2">
          <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
            Assigned Subject
          </p>
          <p className="text-lg font-semibold text-gray-900">{subject}</p>
          <p className="text-sm text-gray-600">
            Qualification: {academicTitle} · Grades 5–8
          </p>
        </div>
      </section>
    </div>
  );
};

TeacherDashboard.propTypes = {
  onEditProfile: PropTypes.func,
};

export default TeacherDashboard;
