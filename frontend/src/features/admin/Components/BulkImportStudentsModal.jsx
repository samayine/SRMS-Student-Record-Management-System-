import { useEffect, useState } from "react";
import PropTypes from "prop-types";
import { FaDownload, FaFileUpload, FaTimes } from "react-icons/fa";
import { apiRequest } from "../../../services/apiClient";
import { downloadSampleStudentCsv, parseStudentCsv } from "../../../utils/csv";

/**
 * Modal dialog allowing Admins to upload, preview, validate, and bulk-import student CSVs.
 */
function BulkImportStudentsModal({ isOpen, onClose, onImported }) {
  const [fileName, setFileName] = useState("");
  const [parsedRows, setParsedRows] = useState([]);
  const [errors, setErrors] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");

  useEffect(() => {
    if (!isOpen) return undefined;
    const handleKeyDown = (event) => {
      if (event.key === "Escape" && !submitting) {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose, submitting]);

  const resetState = () => {
    setFileName("");
    setParsedRows([]);
    setErrors([]);
    setSuccessMessage("");
  };

  const handleClose = () => {
    if (submitting) return;
    resetState();
    onClose();
  };

  const handleFileChange = (event) => {
    const file = event.target.files?.[0];
    setSuccessMessage("");
    if (!file) {
      resetState();
      return;
    }
    setFileName(file.name);
    const reader = new FileReader();
    reader.onload = () => {
      const text = typeof reader.result === "string" ? reader.result : "";
      const result = parseStudentCsv(text);
      setParsedRows(result.rows);
      setErrors(result.errors);
    };
    reader.readAsText(file);
  };

  const handleImport = async () => {
    if (parsedRows.length === 0 || errors.length > 0) return;
    setSubmitting(true);
    setErrors([]);
    setSuccessMessage("");

    try {
      const res = await apiRequest("/admin/students/bulk", {
        method: "POST",
        body: { students: parsedRows },
      });
      setSuccessMessage(
        `Successfully imported ${res.importedCount} student${res.importedCount === 1 ? "" : "s"} (default password: Password123!).`
      );
      setParsedRows([]);
      setFileName("");
      await onImported();
    } catch (err) {
      if (Array.isArray(err.details) && err.details.length > 0) {
        setErrors(
          err.details.map((detail) => ({
            row: detail.row,
            message: detail.row
              ? `Row ${detail.row}: ${detail.message}`
              : detail.message,
          }))
        );
      } else {
        setErrors([{ row: 0, message: err.message || "Bulk import failed." }]);
      }
    } finally {
      setSubmitting(false);
    }
  };

  if (!isOpen) return null;

  const previewRows = parsedRows.slice(0, 8);

  return (
    <div
      className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="bulk-import-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) handleClose();
      }}
    >
      <div className="bg-white rounded-xl shadow-xl border border-gray-200 w-full max-w-3xl max-h-[90vh] flex flex-col overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between gap-4">
          <div>
            <h3
              id="bulk-import-title"
              className="text-lg font-bold text-gray-900"
            >
              Bulk Import Students (CSV)
            </h3>
            <p className="text-xs text-gray-500 mt-0.5">
              Required columns: firstName, lastName, dob (YYYY-MM-DD), email,
              studentClass. Optional: middleName, studentCode.
            </p>
          </div>
          <button
            type="button"
            onClick={handleClose}
            aria-label="Close bulk import modal"
            className="p-2 rounded-lg text-gray-500 hover:bg-gray-100"
          >
            <FaTimes />
          </button>
        </div>

        <div className="p-6 overflow-y-auto space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 bg-gray-50 border border-gray-200 rounded-lg p-4">
            <label className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-custom-blue text-white text-sm font-medium cursor-pointer hover:opacity-95">
              <FaFileUpload className="text-xs" />
              <span>{fileName ? "Choose Another CSV" : "Select CSV File"}</span>
              <input
                type="file"
                accept=".csv,text/csv"
                onChange={handleFileChange}
                className="sr-only"
              />
            </label>

            <div className="flex items-center gap-3">
              {fileName && (
                <span className="text-xs text-gray-600 font-medium">
                  Selected: {fileName}
                </span>
              )}
              <button
                type="button"
                onClick={downloadSampleStudentCsv}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-custom-blue hover:underline"
              >
                <FaDownload className="text-[11px]" />
                <span>Download Sample CSV</span>
              </button>
            </div>
          </div>

          {successMessage && (
            <div className="p-3 rounded-lg bg-green-50 border border-green-200 text-sm text-green-800">
              {successMessage}
            </div>
          )}

          {errors.length > 0 && (
            <div className="p-3.5 rounded-lg bg-red-50 border border-red-200 text-sm text-red-700 space-y-1">
              <p className="font-semibold">
                Please fix the following issue{errors.length === 1 ? "" : "s"}:
              </p>
              <ul className="list-disc pl-5 text-xs space-y-0.5 max-h-36 overflow-y-auto">
                {errors.map((err, idx) => (
                  <li key={`${err.row}-${idx}`}>{err.message}</li>
                ))}
              </ul>
            </div>
          )}

          {parsedRows.length > 0 && (
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs text-gray-600">
                <span className="font-semibold text-gray-800">
                  Preview ({parsedRows.length} valid row
                  {parsedRows.length === 1 ? "" : "s"} ready)
                </span>
                {parsedRows.length > previewRows.length && (
                  <span>Showing first {previewRows.length} rows</span>
                )}
              </div>

              <div className="border border-gray-200 rounded-lg overflow-x-auto">
                <table className="min-w-full text-xs text-left">
                  <thead className="bg-gray-50 text-gray-600 uppercase border-b border-gray-200">
                    <tr>
                      <th className="px-3 py-2">Name</th>
                      <th className="px-3 py-2">DOB</th>
                      <th className="px-3 py-2">Email</th>
                      <th className="px-3 py-2">Class</th>
                      <th className="px-3 py-2">Student ID</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {previewRows.map((row, idx) => (
                      <tr key={`${row.email}-${idx}`}>
                        <td className="px-3 py-2 font-medium text-gray-900">
                          {[row.firstName, row.middleName, row.lastName]
                            .filter(Boolean)
                            .join(" ")}
                        </td>
                        <td className="px-3 py-2">{row.dob}</td>
                        <td className="px-3 py-2">{row.email}</td>
                        <td className="px-3 py-2">{row.studentClass}</td>
                        <td className="px-3 py-2 font-mono text-gray-500">
                          {row.studentCode || "Auto"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>

        <div className="px-6 py-4 border-t border-gray-200 bg-gray-50 flex justify-end gap-2">
          <button
            type="button"
            onClick={handleClose}
            disabled={submitting}
            className="px-4 py-2 rounded-lg bg-gray-200 text-gray-800 text-sm font-medium hover:bg-gray-300 disabled:opacity-50"
          >
            Close
          </button>
          <button
            type="button"
            onClick={handleImport}
            disabled={submitting || parsedRows.length === 0 || errors.length > 0}
            className="px-4 py-2 rounded-lg bg-custom-blue text-white text-sm font-medium hover:opacity-95 disabled:opacity-50"
          >
            {submitting
              ? "Importing..."
              : `Import ${parsedRows.length || ""} Student${parsedRows.length === 1 ? "" : "s"}`.trim()}
          </button>
        </div>
      </div>
    </div>
  );
}

BulkImportStudentsModal.propTypes = {
  isOpen: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  onImported: PropTypes.func.isRequired,
};

export default BulkImportStudentsModal;
