import PropTypes from "prop-types";
import { Link } from "react-router-dom";
import BarChart from "../../../components/charts/BarChart";
import ChartCard from "../../../components/charts/ChartCard";
import DonutChart from "../../../components/charts/DonutChart";

const PAYMENT_COLORS = {
  Paid: "#10B981",
  Pending: "#F59E0B",
  Unpaid: "#EF4444",
};

const Dashboard = ({
  studentCount,
  teacherCount,
  outstandingPaymentsCount,
  examCount,
  analytics,
}) => {
  const metrics = [
    { label: "Enrolled Students", value: studentCount, accent: "text-custom-blue" },
    { label: "Active Teachers", value: teacherCount, accent: "text-custom-blue" },
    { label: "Pending / Unpaid Fees", value: outstandingPaymentsCount, accent: "text-amber-600" },
    { label: "Scheduled Exams", value: examCount, accent: "text-teal-700" },
  ];

  const paymentSegments = (analytics?.payments?.byStatus || []).map((item) => ({
    label: item.status,
    value: item.totalAmount,
    displayValue: `${item.totalAmount.toLocaleString()} Birr`,
    detail: `${item.count} record${item.count === 1 ? "" : "s"}`,
    color: PAYMENT_COLORS[item.status] || "#6B7280",
  }));

  const distributionData = (analytics?.grades?.distribution || []).map((b) => ({
    label: b.label,
    count: b.count,
  }));

  const enrollmentGradeData = (analytics?.enrollment?.byGrade || []).map((g) => ({
    label: g.label,
    count: g.studentCount,
  }));

  const subjectAverageData = (analytics?.grades?.bySubject || [])
    .filter((s) => s.recordCount > 0)
    .map((s) => ({
      label: s.subject,
      average: s.average,
    }));

  return (
    <div className="space-y-6">
      <div className="p-6 bg-white rounded-xl shadow-sm border border-gray-200">
        <h2 className="text-2xl font-bold text-gray-900 mb-1">Welcome, Admin</h2>
        <p className="text-sm text-gray-600 mb-6">
          Overview of the school management system. All counts and charts below
          reflect live database records across Admin portals.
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

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <ChartCard
          title="Tuition Fee Breakdown"
          subtitle="Collected vs. pending and unpaid fees"
          badge={
            analytics
              ? `${analytics.payments.totalCollected.toLocaleString()} Birr collected`
              : undefined
          }
          isEmpty={!analytics || analytics.payments.totalRecords === 0}
          emptyMessage="No tuition payment records found yet."
        >
          <DonutChart
            segments={paymentSegments}
            centerValue={`${(analytics?.payments?.totalAmount || 0).toLocaleString()} Br`}
            centerLabel="Total Billed"
            ariaLabel="Tuition fee breakdown by payment status"
          />
        </ChartCard>

        <ChartCard
          title="School-Wide Grade Distribution"
          subtitle="Score brackets across all recorded subject grades"
          badge={
            analytics
              ? `Overall Avg: ${analytics.grades.overallAverage}%`
              : undefined
          }
          isEmpty={!analytics || analytics.grades.totalRecords === 0}
          emptyMessage="No student grades recorded yet."
        >
          <BarChart
            data={distributionData}
            series={[{ key: "count", label: "Grade Records", color: "#2C387E" }]}
            ariaLabel="School-wide grade score distribution"
          />
        </ChartCard>

        <ChartCard
          title="Enrollment by Grade Level"
          subtitle="Active student distribution across grades"
          badge={
            analytics
              ? `${analytics.enrollment.totalStudents} Total`
              : undefined
          }
          isEmpty={!analytics || enrollmentGradeData.length === 0}
          emptyMessage="No enrollment records available."
        >
          <BarChart
            data={enrollmentGradeData}
            series={[{ key: "count", label: "Students", color: "#0D9488" }]}
            ariaLabel="Student enrollment by grade level"
          />
        </ChartCard>

        <ChartCard
          title="Subject Average Performance"
          subtitle="Mean score out of 100 per subject"
          badge={
            analytics
              ? `${subjectAverageData.length} Active Subjects`
              : undefined
          }
          isEmpty={!analytics || subjectAverageData.length === 0}
          emptyMessage="No subject averages available yet."
        >
          <BarChart
            data={subjectAverageData}
            series={[{ key: "average", label: "Average Score", color: "#4F46E5" }]}
            maxValue={100}
            unit="%"
            ariaLabel="Average score by subject"
          />
        </ChartCard>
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
  analytics: PropTypes.shape({
    enrollment: PropTypes.shape({
      totalStudents: PropTypes.number,
      byGrade: PropTypes.arrayOf(
        PropTypes.shape({
          label: PropTypes.string,
          studentCount: PropTypes.number,
        })
      ),
    }),
    payments: PropTypes.shape({
      totalRecords: PropTypes.number,
      totalAmount: PropTypes.number,
      totalCollected: PropTypes.number,
      byStatus: PropTypes.arrayOf(
        PropTypes.shape({
          status: PropTypes.string,
          count: PropTypes.number,
          totalAmount: PropTypes.number,
        })
      ),
    }),
    grades: PropTypes.shape({
      overallAverage: PropTypes.number,
      totalRecords: PropTypes.number,
      distribution: PropTypes.arrayOf(
        PropTypes.shape({
          label: PropTypes.string,
          count: PropTypes.number,
        })
      ),
      bySubject: PropTypes.arrayOf(
        PropTypes.shape({
          subject: PropTypes.string,
          average: PropTypes.number,
          recordCount: PropTypes.number,
        })
      ),
    }),
  }),
};

export default Dashboard;
