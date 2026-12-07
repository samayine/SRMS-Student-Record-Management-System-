import { useEffect, useState } from "react";
import PropTypes from "prop-types";
import { Link } from "react-router-dom";
import { FaArrowLeft, FaPrint } from "react-icons/fa";
import { apiRequest } from "../../services/apiClient";
import Logo from "../../assets/Logo.png";

function formatScoreCell(semEntry) {
  if (!semEntry) return "—";
  return `${semEntry.total}`;
}

function formatBreakdown(semEntry) {
  if (!semEntry) return "—";
  return `${semEntry.test1} / ${semEntry.assignment} / ${semEntry.test2} / ${semEntry.final}`;
}

/**
 * Print-optimized Student/Parent academic transcript and report card view.
 */
function ReportCardView({ endpointBase = "/student" }) {
  const [reportCard, setReportCard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");

    apiRequest(`${endpointBase}/report-card`)
      .then((res) => {
        if (active) setReportCard(res);
      })
      .catch((err) => {
        if (active) {
          setError(err.message || "Failed to load report card.");
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [endpointBase]);

  const handlePrint = () => {
    window.print();
  };

  if (loading) {
    return (
      <div className="bg-white rounded-xl border border-gray-200 p-8 text-center text-sm text-gray-500">
        Loading official report card...
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-sm text-red-700">
        {error}
      </div>
    );
  }

  if (!reportCard) return null;

  const { student, subjects, summary, remarks } = reportCard;
  const generatedDate = summary?.generatedAt
    ? new Date(summary.generatedAt).toLocaleDateString("en-US", {
        year: "numeric",
        month: "long",
        day: "numeric",
      })
    : "";

  return (
    <div className="space-y-4">
      {/* Screen-only toolbar */}
      <div className="print:hidden flex flex-wrap items-center justify-between gap-3 bg-white p-4 rounded-xl border border-gray-200 shadow-sm">
        <div className="flex items-center gap-3">
          <Link
            to={`${endpointBase}/grade`}
            className="inline-flex items-center gap-2 text-sm font-medium text-gray-600 hover:text-custom-blue"
          >
            <FaArrowLeft className="text-xs" />
            <span>Back to Grade Results</span>
          </Link>
          <span className="hidden sm:inline text-gray-300">|</span>
          <p className="hidden sm:block text-xs text-gray-500">
            Choose &ldquo;Save as PDF&rdquo; in the print dialog to export a PDF copy.
          </p>
        </div>

        <button
          type="button"
          onClick={handlePrint}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-custom-blue text-white text-sm font-semibold hover:opacity-95 transition-opacity shadow-sm"
        >
          <FaPrint className="text-xs" />
          <span>Print / Save as PDF</span>
        </button>
      </div>

      {/* Printable transcript sheet */}
      <article className="bg-white border border-gray-200 rounded-xl shadow-sm p-6 sm:p-8 max-w-4xl mx-auto print:border-0 print:shadow-none print:rounded-none print:p-0 print:max-w-none space-y-6">
        {/* School Header */}
        <header className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b-2 border-custom-blue">
          <div className="flex items-center gap-4">
            <img
              src={Logo}
              alt="SRMS Academy Logo"
              className="w-14 h-14 object-contain"
            />
            <div>
              <h2 className="text-xl sm:text-2xl font-bold text-custom-blue tracking-tight">
                SRMS Academy
              </h2>
              <p className="text-xs sm:text-sm text-gray-600">
                Official Student Academic Transcript &amp; Report Card
              </p>
            </div>
          </div>

          <div className="text-left sm:text-right text-xs text-gray-600">
            <p className="font-semibold text-gray-900 uppercase tracking-wide">
              Academic Report Card
            </p>
            {generatedDate && <p>Issued: {generatedDate}</p>}
          </div>
        </header>

        {/* Student Details + Cumulative Summary */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-4 print-avoid-break">
          <div className="md:col-span-2 bg-gray-50 border border-gray-200 rounded-lg p-4 grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
            <div>
              <span className="text-xs uppercase text-gray-500 block">
                Student Name
              </span>
              <span className="font-semibold text-gray-900">
                {student.fullName}
              </span>
            </div>
            <div>
              <span className="text-xs uppercase text-gray-500 block">
                Student ID
              </span>
              <span className="font-mono font-semibold text-gray-900">
                {student.studentCode}
              </span>
            </div>
            <div>
              <span className="text-xs uppercase text-gray-500 block">
                Class / Section
              </span>
              <span className="font-medium text-gray-900">
                {student.classLabel}
              </span>
            </div>
            <div>
              <span className="text-xs uppercase text-gray-500 block">
                Date of Birth
              </span>
              <span className="font-medium text-gray-900">
                {student.dob || "—"}
              </span>
            </div>
            <div className="col-span-2">
              <span className="text-xs uppercase text-gray-500 block">
                Email
              </span>
              <span className="text-gray-800">{student.email}</span>
            </div>
          </div>

          <div className="bg-light-blue border border-blue-200 rounded-lg p-4 flex flex-col justify-between gap-2">
            <div className="flex items-baseline justify-between">
              <span className="text-xs font-semibold uppercase text-custom-blue">
                Cumulative GPA
              </span>
              <span className="text-2xl font-bold text-custom-blue">
                {Number(summary.gpa || 0).toFixed(2)}
                <span className="text-xs font-normal text-gray-600"> / 4.00</span>
              </span>
            </div>
            <div className="flex items-center justify-between text-sm border-t border-blue-200 pt-2">
              <span className="text-gray-700">Overall Average</span>
              <span className="font-bold text-gray-900">
                {Number(summary.overallAverage || 0).toFixed(2)}% ({summary.letterGrade})
              </span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-gray-700">Class Rank</span>
              <span className="font-bold text-amber-700">
                {summary.overallRank}
              </span>
            </div>
          </div>
        </section>

        {/* Subject & Semester Breakdown Table */}
        <section className="print-avoid-break">
          <h3 className="text-sm font-semibold uppercase tracking-wide text-gray-700 mb-2">
            Subject Assessment Breakdown
          </h3>
          <div className="border border-gray-300 rounded-lg overflow-x-auto">
            <table className="min-w-full text-sm text-left border-collapse">
              <thead className="bg-gray-100 text-xs uppercase text-gray-700 border-b border-gray-300">
                <tr>
                  <th className="px-3 py-2.5 font-semibold border-r border-gray-200">
                    Subject
                  </th>
                  <th className="px-3 py-2.5 font-semibold border-r border-gray-200">
                    Sem 1 (T1/Asg/T2/Fin)
                  </th>
                  <th className="px-3 py-2.5 font-semibold text-center border-r border-gray-200">
                    Sem 1
                  </th>
                  <th className="px-3 py-2.5 font-semibold border-r border-gray-200">
                    Sem 2 (T1/Asg/T2/Fin)
                  </th>
                  <th className="px-3 py-2.5 font-semibold text-center border-r border-gray-200">
                    Sem 2
                  </th>
                  <th className="px-3 py-2.5 font-semibold text-center border-r border-gray-200">
                    Annual Avg
                  </th>
                  <th className="px-3 py-2.5 font-semibold text-center">
                    Grade
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {subjects.length === 0 ? (
                  <tr>
                    <td
                      colSpan="7"
                      className="px-4 py-6 text-center text-gray-500"
                    >
                      No grades have been recorded for this student yet.
                    </td>
                  </tr>
                ) : (
                  subjects.map((row) => (
                    <tr key={row.subject}>
                      <td className="px-3 py-2 font-medium text-gray-900 border-r border-gray-200">
                        {row.subject}
                      </td>
                      <td className="px-3 py-2 text-xs text-gray-600 font-mono border-r border-gray-200">
                        {formatBreakdown(row.semester1)}
                      </td>
                      <td className="px-3 py-2 text-center font-semibold text-gray-900 border-r border-gray-200">
                        {formatScoreCell(row.semester1)}
                      </td>
                      <td className="px-3 py-2 text-xs text-gray-600 font-mono border-r border-gray-200">
                        {formatBreakdown(row.semester2)}
                      </td>
                      <td className="px-3 py-2 text-center font-semibold text-gray-900 border-r border-gray-200">
                        {formatScoreCell(row.semester2)}
                      </td>
                      <td className="px-3 py-2 text-center font-bold text-custom-blue border-r border-gray-200">
                        {row.average.toFixed(1)}%
                      </td>
                      <td className="px-3 py-2 text-center font-semibold text-gray-900">
                        {row.letterGrade}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
              {subjects.length > 0 && (
                <tfoot className="bg-gray-50 border-t-2 border-gray-300 text-xs font-semibold text-gray-800">
                  <tr>
                    <td className="px-3 py-2.5 border-r border-gray-200">
                      Semester Summary
                    </td>
                    <td className="px-3 py-2.5 border-r border-gray-200">
                      Rank: {summary.semester1Rank}
                    </td>
                    <td className="px-3 py-2.5 text-center border-r border-gray-200">
                      {Number(summary.semester1Average || 0).toFixed(1)}%
                    </td>
                    <td className="px-3 py-2.5 border-r border-gray-200">
                      Rank: {summary.semester2Rank}
                    </td>
                    <td className="px-3 py-2.5 text-center border-r border-gray-200">
                      {Number(summary.semester2Average || 0).toFixed(1)}%
                    </td>
                    <td className="px-3 py-2.5 text-center text-custom-blue border-r border-gray-200">
                      {Number(summary.overallAverage || 0).toFixed(1)}%
                    </td>
                    <td className="px-3 py-2.5 text-center">
                      {summary.letterGrade}
                    </td>
                  </tr>
                </tfoot>
              )}
            </table>
          </div>
          <p className="mt-1.5 text-[11px] text-gray-500">
            Component max scores: Test 1 (20) + Assignment (10) + Test 2 (20) + Final (50) = 100.
            Scale: A (90–100), B (80–89), C (70–79), D (60–69), E (50–59), F (&lt;50).
          </p>
        </section>

        {/* Teacher Remarks */}
        <section className="print-avoid-break">
          <h3 className="text-sm font-semibold uppercase tracking-wide text-gray-700 mb-2">
            Teacher Remarks
          </h3>
          {remarks.length === 0 ? (
            <div className="border border-gray-200 rounded-lg p-4 text-sm text-gray-500 bg-gray-50">
              No faculty remarks recorded yet.
            </div>
          ) : (
            <div className="space-y-2">
              {remarks.map((item) => (
                <div
                  key={item.id}
                  className="border border-gray-200 rounded-lg p-3.5 bg-gray-50"
                >
                  <p className="text-sm text-gray-800">{item.note}</p>
                  <p className="text-xs text-gray-500 mt-1">
                    — {item.teacherName} ({item.subject}) ·{" "}
                    {new Date(item.createdAt).toLocaleDateString()}
                  </p>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Official Signatures Footer */}
        <footer className="pt-6 border-t border-gray-200 grid grid-cols-1 sm:grid-cols-3 gap-6 text-xs text-gray-600 print-avoid-break">
          <div>
            <div className="h-8 border-b border-gray-400 mb-1" />
            <p className="font-medium">Homeroom Teacher Signature</p>
          </div>
          <div>
            <div className="h-8 border-b border-gray-400 mb-1" />
            <p className="font-medium">Academic Director / Principal</p>
          </div>
          <div>
            <div className="h-8 border-b border-gray-400 mb-1" />
            <p className="font-medium">School Stamp &amp; Date</p>
          </div>
        </footer>
      </article>
    </div>
  );
}

ReportCardView.propTypes = {
  endpointBase: PropTypes.string,
};

export default ReportCardView;
