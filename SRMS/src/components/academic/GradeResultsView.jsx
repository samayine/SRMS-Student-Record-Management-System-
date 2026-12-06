import { useState } from "react";
import PropTypes from "prop-types";
import { SEMESTER_GRADES, SEMESTER_RANKS } from "../../data/mockAcademicData";

/**
 * Shared semester grade breakdown, average, and rank view for Student and Parent portals.
 */
function GradeResultsView({ showClassComparison = false }) {
  const [selectedSemester, setSelectedSemester] = useState("1");
  const grades = SEMESTER_GRADES[selectedSemester] || [];

  const totals = grades.map(
    (row) => row.test1 + row.assignment + row.test2 + row.final
  );
  const average =
    totals.length > 0
      ? (totals.reduce((sum, val) => sum + val, 0) / totals.length).toFixed(2)
      : "0.00";
  const rank = SEMESTER_RANKS[selectedSemester] || "N/A";

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-semibold text-gray-900">Grade Results</h2>
          <p className="text-sm text-gray-500">
            Assessment breakdown out of 100 points per subject
          </p>
        </div>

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
      </div>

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
            {grades.map((row) => {
              const total = row.test1 + row.assignment + row.test2 + row.final;
              return (
                <tr key={row.subject} className="hover:bg-gray-50">
                  <td className="px-4 py-3 font-medium text-gray-900">
                    {row.subject}
                  </td>
                  <td className="px-4 py-3 text-gray-700">{row.test1}</td>
                  <td className="px-4 py-3 text-gray-700">{row.assignment}</td>
                  <td className="px-4 py-3 text-gray-700">{row.test2}</td>
                  <td className="px-4 py-3 text-gray-700">{row.final}</td>
                  <td className="px-4 py-3 font-semibold text-custom-blue">
                    {total}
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
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="flex flex-wrap justify-end gap-3">
        <div className="bg-amber-500 text-white text-sm font-semibold px-4 py-2 rounded-full shadow-sm">
          Rank: {rank}
        </div>
        <div className="bg-custom-blue text-white text-sm font-semibold px-4 py-2 rounded-full shadow-sm">
          Average: {average}%
        </div>
      </div>
    </div>
  );
}

GradeResultsView.propTypes = {
  showClassComparison: PropTypes.bool,
};

export default GradeResultsView;
