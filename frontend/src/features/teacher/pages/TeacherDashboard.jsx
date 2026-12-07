import { useEffect, useState } from "react";
import PropTypes from "prop-types";
import { useAuth } from "../../../context/authHelpers";
import { apiRequest } from "../../../services/apiClient";
import teacher from "../../../assets/teacher.png";
import BarChart from "../../../components/charts/BarChart";
import ChartCard from "../../../components/charts/ChartCard";

const TeacherDashboard = ({ onEditProfile }) => {
  const { user } = useAuth();
  const [semester, setSemester] = useState("1");
  const [analytics, setAnalytics] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    setError("");
    apiRequest(`/teacher/analytics?semester=${semester}`)
      .then((res) => {
        if (active) setAnalytics(res);
      })
      .catch((err) => {
        if (active) setError(err.message || "Failed to load class analytics.");
      });
    return () => {
      active = false;
    };
  }, [semester]);

  const fullName = user?.fullName || "Instructor";
  const email = user?.email || "—";
  const subject = analytics?.subject || user?.teacherProfile?.subject || "General";
  const academicTitle = user?.teacherProfile?.academicTitle || "Faculty";

  const distributionData = (analytics?.distribution || []).map((bucket) => ({
    label: bucket.label,
    count: bucket.count,
  }));

  const classAverageData = (analytics?.byClass || [])
    .filter((cls) => cls.gradedCount > 0)
    .map((cls) => ({
      label: cls.classLabel,
      average: cls.averageScore,
      passRate: cls.passRate,
    }));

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

      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-lg font-semibold text-gray-900">
              {subject} Class Analytics
            </h3>
            <p className="text-xs text-gray-500">
              Score distribution and class pass statistics for your subject
            </p>
          </div>
          <div className="flex items-center gap-2">
            <label
              htmlFor="teacher-analytics-semester"
              className="text-xs font-medium text-gray-600"
            >
              Semester
            </label>
            <select
              id="teacher-analytics-semester"
              value={semester}
              onChange={(e) => setSemester(e.target.value)}
              className="border border-gray-300 rounded-lg px-3 py-1.5 bg-white text-sm"
            >
              <option value="1">Semester 1</option>
              <option value="2">Semester 2</option>
            </select>
          </div>
        </div>

        {error && (
          <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-sm text-red-700">
            {error}
          </div>
        )}

        {analytics && (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white border border-gray-200 p-4 rounded-xl shadow-sm">
              <p className="text-xs font-semibold uppercase text-gray-500">
                Graded Students
              </p>
              <p className="text-2xl font-bold text-gray-900 mt-1">
                {analytics.summary.gradedCount}
                <span className="text-sm font-normal text-gray-500">
                  /{analytics.summary.totalStudents}
                </span>
              </p>
            </div>
            <div className="bg-white border border-gray-200 p-4 rounded-xl shadow-sm">
              <p className="text-xs font-semibold uppercase text-gray-500">
                Subject Average
              </p>
              <p className="text-2xl font-bold text-teal-700 mt-1">
                {analytics.summary.averageScore}%
              </p>
            </div>
            <div className="bg-white border border-gray-200 p-4 rounded-xl shadow-sm">
              <p className="text-xs font-semibold uppercase text-gray-500">
                Pass Rate (≥{analytics.passThreshold}%)
              </p>
              <p className="text-2xl font-bold text-emerald-600 mt-1">
                {analytics.summary.passRate}%
              </p>
            </div>
            <div className="bg-white border border-gray-200 p-4 rounded-xl shadow-sm">
              <p className="text-xs font-semibold uppercase text-gray-500">
                High / Low Score
              </p>
              <p className="text-2xl font-bold text-custom-blue mt-1">
                {analytics.summary.highestScore} / {analytics.summary.lowestScore}
              </p>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <ChartCard
            title="Score Distribution Histogram"
            subtitle={`Semester ${semester} student counts per score band`}
            badge={
              analytics
                ? `${analytics.summary.passCount} Pass · ${analytics.summary.failCount} Below ${analytics.passThreshold}`
                : undefined
            }
            isEmpty={!analytics || analytics.summary.gradedCount === 0}
            emptyMessage={`No ${subject} grades recorded for Semester ${semester} yet.`}
          >
            <BarChart
              data={distributionData}
              series={[{ key: "count", label: "Students", color: "#0D9488" }]}
              ariaLabel={`${subject} score distribution histogram`}
            />
          </ChartCard>

          <ChartCard
            title="Class Average & Pass Rate"
            subtitle="Comparison across classes with recorded grades"
            isEmpty={!analytics || classAverageData.length === 0}
            emptyMessage="No graded classes to compare for this semester."
          >
            <BarChart
              data={classAverageData}
              series={[
                { key: "average", label: "Average (%)", color: "#2C387E" },
                { key: "passRate", label: "Pass Rate (%)", color: "#10B981" },
              ]}
              maxValue={100}
              unit="%"
              ariaLabel="Class average and pass rate comparison"
            />
          </ChartCard>
        </div>
      </section>
    </div>
  );
};

TeacherDashboard.propTypes = {
  onEditProfile: PropTypes.func,
};

export default TeacherDashboard;
