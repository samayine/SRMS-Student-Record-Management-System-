import { useCallback, useEffect, useMemo, useState } from "react";
import { FaDownload, FaSearch } from "react-icons/fa";
import { apiRequest } from "../../../services/apiClient";
import BarChart from "../../../components/charts/BarChart";
import ChartCard from "../../../components/charts/ChartCard";
import { downloadCsv } from "../../../utils/csv";

const SCORE_BUCKETS = [
  { label: "90-100", min: 90, max: 100 },
  { label: "80-89", min: 80, max: 89.999 },
  { label: "70-79", min: 70, max: 79.999 },
  { label: "60-69", min: 60, max: 69.999 },
  { label: "50-59", min: 50, max: 59.999 },
  { label: "0-49", min: 0, max: 49.999 },
];

const MAX_SCORES = {
  test1: 20,
  assignment: 10,
  test2: 20,
  final: 50,
};

const computeTotal = (student) =>
  Number(student.test1 || 0) +
  Number(student.assignment || 0) +
  Number(student.test2 || 0) +
  Number(student.final || 0);

const InputGrade = () => {
  const [students, setStudents] = useState([]);
  const [subjectName, setSubjectName] = useState("");
  const [selectedClass, setSelectedClass] = useState("");
  const [selectedSection, setSelectedSection] = useState("");
  const [selectedSemester, setSelectedSemester] = useState("1");
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [notification, setNotification] = useState("");

  const loadGrades = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ semester: selectedSemester });
      if (selectedClass) params.set("gradeLevel", selectedClass);
      if (selectedSection) params.set("section", selectedSection);
      if (searchTerm.trim()) params.set("search", searchTerm.trim());

      const res = await apiRequest(`/teacher/grades?${params.toString()}`);
      setSubjectName(res.subject || "");
      setStudents(res.students || []);
    } catch (err) {
      setNotification(`Error: ${err.message || "Failed to load grades."}`);
    } finally {
      setLoading(false);
    }
  }, [selectedSemester, selectedClass, selectedSection, searchTerm]);

  useEffect(() => {
    loadGrades();
  }, [loadGrades]);

  const handleGradeChange = (e, studentId, field) => {
    const raw = parseFloat(e.target.value);
    const value = Number.isNaN(raw) ? 0 : Math.max(0, raw);
    setNotification("");
    setStudents((prev) =>
      prev.map((student) => {
        if (student.studentId !== studentId) return student;
        const updated = { ...student, [field]: value };
        return { ...updated, total: computeTotal(updated) };
      })
    );
  };

  const hasComponentError = (student) =>
    Object.entries(MAX_SCORES).some(([key, max]) => student[key] > max);

  const liveHistogram = useMemo(() => {
    const scored = students.filter((s) => Number(s.total) > 0);
    const distribution = SCORE_BUCKETS.map((bucket) => ({
      label: bucket.label,
      count: scored.filter(
        (s) => s.total >= bucket.min && s.total <= bucket.max
      ).length,
    }));
    const avg =
      scored.length > 0
        ? Number(
            (
              scored.reduce((sum, s) => sum + Number(s.total || 0), 0) /
              scored.length
            ).toFixed(1)
          )
        : 0;
    const passCount = scored.filter((s) => s.total >= 50).length;
    return { scoredCount: scored.length, distribution, avg, passCount };
  }, [students]);

  const handleSubmit = async () => {
    if (students.length === 0) return;

    const hasError = students.some(
      (student) => student.total > 100 || hasComponentError(student)
    );
    if (hasError) {
      setNotification(
        "Error: Assessment scores must stay within limits (20 / 10 / 20 / 50) and total cannot exceed 100."
      );
      return;
    }

    setSaving(true);
    try {
      const res = await apiRequest("/teacher/grades", {
        method: "PUT",
        body: {
          semester: Number(selectedSemester),
          entries: students.map((student) => ({
            studentId: student.studentId,
            test1: Number(student.test1),
            assignment: Number(student.assignment),
            test2: Number(student.test2),
            final: Number(student.final),
          })),
        },
      });
      setNotification(res.message || "Grades successfully saved.");
    } catch (err) {
      setNotification(`Error: ${err.message || "Failed to save grades."}`);
    } finally {
      setSaving(false);
    }
  };

  const handleExportCsv = () => {
    if (students.length === 0) return;
    const slug = (subjectName || "subject").toLowerCase().replace(/[^a-z0-9]+/g, "-");
    downloadCsv({
      filename: `grades-${slug}-semester-${selectedSemester}.csv`,
      headers: [
        "Student ID",
        "Student Name",
        "Class",
        "Subject",
        "Semester",
        "Test 1 (20)",
        "Assignment (10)",
        "Test 2 (20)",
        "Final (50)",
        "Total (100)",
      ],
      rows: students.map((student) => [
        student.idNumber,
        student.name,
        `Grade ${student.classGrade}${student.section}`,
        subjectName || "General",
        `Semester ${selectedSemester}`,
        student.test1,
        student.assignment,
        student.test2,
        student.final,
        student.total,
      ]),
    });
  };

  return (
    <div className="space-y-4">
      <div className="bg-light-blue flex flex-wrap gap-4 p-4 sm:p-6 rounded-xl items-center justify-between">
        <div className="flex flex-wrap items-center gap-3">
          {subjectName && (
            <span className="px-3 py-1.5 rounded-lg bg-white text-custom-blue font-semibold text-sm border border-blue-100">
              Subject: {subjectName}
            </span>
          )}
          <select
            value={selectedClass}
            onChange={(e) => setSelectedClass(e.target.value)}
            className="border border-gray-300 rounded-lg p-2 bg-white text-sm"
          >
            <option value="">All Classes</option>
            {[5, 6, 7, 8].map((grade) => (
              <option key={grade} value={String(grade)}>
                Grade {grade}
              </option>
            ))}
          </select>
          <select
            value={selectedSection}
            onChange={(e) => setSelectedSection(e.target.value)}
            className="border border-gray-300 rounded-lg p-2 bg-white text-sm"
          >
            <option value="">All Sections</option>
            <option value="A">Section A</option>
            <option value="B">Section B</option>
          </select>
          <select
            value={selectedSemester}
            onChange={(e) => setSelectedSemester(e.target.value)}
            className="border border-gray-300 rounded-lg p-2 bg-white text-sm"
          >
            <option value="1">Semester 1</option>
            <option value="2">Semester 2</option>
          </select>
        </div>

        <div className="relative flex items-center w-full sm:w-72">
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search by name or ID..."
            className="border border-gray-300 rounded-lg p-2 w-full pr-9 bg-white text-sm"
          />
          <FaSearch className="absolute right-3 text-gray-500 text-sm" />
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-x-auto">
        <table className="min-w-full table-auto text-sm">
          <thead className="bg-light-blue text-xs uppercase text-gray-700">
            <tr>
              <th className="px-4 py-3 text-left">#</th>
              <th className="px-4 py-3 text-left">Student</th>
              <th className="px-4 py-3 text-left">Test 1 (20)</th>
              <th className="px-4 py-3 text-left">Assignment (10)</th>
              <th className="px-4 py-3 text-left">Test 2 (20)</th>
              <th className="px-4 py-3 text-left">Final (50)</th>
              <th className="px-4 py-3 text-left">Total</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan="7" className="border px-4 py-6 text-center text-gray-500">
                  Loading student grades...
                </td>
              </tr>
            ) : students.length === 0 ? (
              <tr>
                <td colSpan="7" className="border px-4 py-6 text-center text-gray-500">
                  No matching students found.
                </td>
              </tr>
            ) : (
              students.map((student, index) => (
                <tr
                  key={student.studentId}
                  className={index % 2 === 0 ? "bg-gray-50" : "bg-white"}
                >
                  <td className="border px-4 py-2">{index + 1}</td>
                  <td className="border px-4 py-2">
                    <span className="font-medium text-gray-900">
                      {student.name}
                    </span>
                    <br />
                    <span className="text-gray-500 text-xs">
                      {student.idNumber} · Grade {student.classGrade}
                      {student.section}
                    </span>
                  </td>
                  {["test1", "assignment", "test2", "final"].map((field) => {
                    const exceeds = student[field] > MAX_SCORES[field];
                    return (
                      <td key={field} className="border px-4 py-2">
                        <input
                          type="number"
                          min={0}
                          max={MAX_SCORES[field]}
                          value={student[field]}
                          onChange={(e) =>
                            handleGradeChange(e, student.studentId, field)
                          }
                          className={`w-20 p-1.5 rounded border ${
                            exceeds
                              ? "border-red-500 bg-red-50"
                              : "border-gray-200"
                          }`}
                        />
                      </td>
                    );
                  })}
                  <td className="border px-4 py-2 font-semibold">
                    {student.total}/100
                    {(student.total > 100 || hasComponentError(student)) && (
                      <span className="text-red-600 font-semibold text-xs block">
                        Check limits
                      </span>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <div className="flex flex-wrap justify-end gap-3">
        <button
          type="button"
          disabled={loading || students.length === 0}
          onClick={handleExportCsv}
          className="inline-flex items-center gap-2 border border-gray-300 bg-white hover:bg-gray-50 text-gray-700 px-4 py-2.5 rounded-lg text-sm font-medium disabled:opacity-50"
        >
          <FaDownload className="text-xs" />
          <span>Export CSV</span>
        </button>
        <button
          type="button"
          disabled={saving || loading || students.length === 0}
          className="bg-teal-600 hover:bg-teal-700 text-white px-5 py-2.5 rounded-lg text-sm font-medium disabled:opacity-50"
          onClick={handleSubmit}
        >
          {saving ? "Saving..." : "Post Grades"}
        </button>
      </div>

      {notification && (
        <div
          className={`p-3 text-center rounded-lg text-sm ${
            notification.startsWith("Error")
              ? "bg-red-100 text-red-700"
              : "bg-green-100 text-green-700"
          }`}
        >
          {notification}
        </div>
      )}

      {!loading && students.length > 0 && (
        <ChartCard
          title="Live Class Score Histogram"
          subtitle={`Reflects current filtered view (${students.length} student${students.length === 1 ? "" : "s"}, updates as you edit)`}
          badge={
            liveHistogram.scoredCount > 0
              ? `Avg: ${liveHistogram.avg}% · ${liveHistogram.passCount}/${liveHistogram.scoredCount} Pass`
              : "No non-zero scores"
          }
          isEmpty={liveHistogram.scoredCount === 0}
          emptyMessage="Enter scores above to preview the live score distribution."
        >
          <BarChart
            data={liveHistogram.distribution}
            series={[{ key: "count", label: "Students", color: "#0D9488" }]}
            ariaLabel="Live class score distribution histogram"
          />
        </ChartCard>
      )}
    </div>
  );
};

export default InputGrade;
