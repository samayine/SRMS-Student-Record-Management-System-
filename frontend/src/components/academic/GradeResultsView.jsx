import { useEffect, useState } from "react";
import PropTypes from "prop-types";
import { Link } from "react-router-dom";
import { FaPrint } from "react-icons/fa";
import { apiRequest } from "../../services/apiClient";
import BarChart from "../charts/BarChart";
import ChartCard from "../charts/ChartCard";

/**
 * Shared semester grade breakdown, average, rank, and Semester 1 vs 2 comparison view.
 */
function GradeResultsView({ endpointBase = "/student", showClassComparison = false }) {
  const [selectedSemester, setSelectedSemester] = useState("1");
  const [data, setData] = useState({ grades: [], average: 0, rank: "N/A" });
  const [reportCard, setReportCard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");

    apiRequest(`${endpointBase}/grades?semester=${selectedSemester}`)
      .then((res) => {
        if (active) {
          setData(res);
        }
      })
      .catch((err) => {
        if (active) {
          setError(err.message || "Failed to load grade results.");
        }
      })
      .finally(() => {
        if (active) {
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, [endpointBase, selectedSemester]);

  useEffect(() => {
    let active = true;
    apiRequest(`${endpointBase}/report-card`)
      .then((res) => {
        if (active) setReportCard(res);
      })
      .catch(() => {
        // Non-blocking: comparison chart degrades gracefully if report-card fails
      });
    return () => {
      active = false;
    };
  }, [endpointBase]);

  const comparisonData = (reportCard?.subjects || []).map((item) => ({
    label: item.subject,
    sem1: item.semester1?.total ?? 0,
    sem2: item.semester2?.total ?? 0,
  }));

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-semibold text-gray-900">Grade Results</h2>
          <p className="text-sm text-gray-500">
            Assessment breakdown out of 100 points per subject
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2">
            <label
              htmlFor="semester-select"
              className="text-sm font-medium text-gray-700"
            >
              Semester
            </label>
            <select
              id="semester-select"
              value={selectedSemester}
              onChange={(e) => setSelectedSemester(e.target.value)}
              className="border border-gray-300 rounded-lg px-3 py-1.5 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="1">Semester 1</option>
              <option value="2">Semester 2</option>
            </select>
          </div>

          <Link
            to={`${endpointBase}/report-card`}
            className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-lg bg-custom-blue text-white text-sm font-medium hover:opacity-95 transition-opacity"
          >
            <FaPrint className="text-xs" />
            <span>Report Card</span>
          </Link>
        </div>
      </div>

      {error && (
        <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-sm text-red-700">
          {error}
        </div>
      )}

      <div className="bg-white shadow-sm border border-gray-200 rounded-xl overflow-x-auto">
        <table className="min-w-full table-auto text-left">
          <thead className="bg-gray-50 border-b border-gray-200 text-xs uppercase text-gray-600">
            <tr>
              <th className="px-4 py-3 font-semibold">Subject</th>
              <th className="px-4 py-3 font-semibold">Test 1 (20)</th>
              <th className="px-4 py-3 font-semibold">Assignment (10)</th>
              <th className="px-4 py-3 font-semibold">Test 2 (20)</th>
              <th className="px-4 py-3 font-semibold">Final (50)</th>
              <th className="px-4 py-3 font-semibold">Total (100)</th>
              {showClassComparison && (
                <>
                  <th className="px-4 py-3 font-semibold">Class Avg</th>
                  <th className="px-4 py-3 font-semibold">Highest</th>
                </>
              )}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200 text-sm">
            {loading ? (
              <tr>
                <td
                  colSpan={showClassComparison ? 8 : 6}
                  className="px-4 py-6 text-center text-gray-500"
                >
                  Loading grades...
                </td>
              </tr>
            ) : data.grades.length === 0 ? (
              <tr>
                <td
                  colSpan={showClassComparison ? 8 : 6}
                  className="px-4 py-6 text-center text-gray-500"
                >
                  No grades recorded for Semester {selectedSemester} yet.
                </td>
              </tr>
            ) : (
              data.grades.map((row) => (
                <tr key={row.subject} className="hover:bg-gray-50">
                  <td className="px-4 py-3 font-medium text-gray-900">
                    {row.subject}
                  </td>
                  <td className="px-4 py-3 text-gray-700">{row.test1}</td>
                  <td className="px-4 py-3 text-gray-700">{row.assignment}</td>
                  <td className="px-4 py-3 text-gray-700">{row.test2}</td>
                  <td className="px-4 py-3 text-gray-700">{row.final}</td>
                  <td className="px-4 py-3 font-semibold text-custom-blue">
                    {row.total}
                  </td>
                  {showClassComparison && (
                    <>
                      <td className="px-4 py-3 text-gray-600">{row.classAvg}</td>
                      <td className="px-4 py-3 font-medium text-gray-800">
                        {row.highest}
                      </td>
                    </>
                  )}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <div className="flex flex-wrap justify-end gap-3">
        <div className="bg-amber-500 text-white text-sm font-semibold px-4 py-2 rounded-full shadow-sm">
          Rank: {data.rank}
        </div>
        <div className="bg-custom-blue text-white text-sm font-semibold px-4 py-2 rounded-full shadow-sm">
          Average: {Number(data.average || 0).toFixed(2)}%
        </div>
      </div>

      <ChartCard
        title="Semester 1 vs. Semester 2 Comparison"
        subtitle="Subject-by-subject score progression across both semesters"
        badge={
          reportCard
            ? `Overall Avg: ${reportCard.summary.overallAverage}% · GPA ${reportCard.summary.gpa.toFixed(2)}`
            : undefined
        }
        isEmpty={comparisonData.length === 0}
        emptyMessage="Subject comparison chart will appear once grades are recorded."
      >
        <BarChart
          data={comparisonData}
          series={[
            { key: "sem1", label: "Semester 1", color: "#2C387E" },
            { key: "sem2", label: "Semester 2", color: "#0D9488" },
          ]}
          maxValue={100}
          unit="%"
          ariaLabel="Semester 1 versus Semester 2 subject score comparison"
        />
      </ChartCard>
    </div>
  );
}

GradeResultsView.propTypes = {
  endpointBase: PropTypes.string,
  showClassComparison: PropTypes.bool,
};

export default GradeResultsView;
