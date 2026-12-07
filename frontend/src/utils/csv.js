const FORMULA_PREFIX_RE = /^[=+\-@\t\r]/;

function sanitizeCsvCell(value) {
  if (value === null || value === undefined) return "";
  const str = String(value);
  const safe = FORMULA_PREFIX_RE.test(str) ? `'${str}` : str;
  if (/[",\n\r]/.test(safe)) {
    return `"${safe.replace(/"/g, '""')}"`;
  }
  return safe;
}

/**
 * Serializes headers and rows into an RFC 4180 CSV file and triggers a browser download.
 */
export function downloadCsv({ filename, headers, rows }) {
  const lines = [
    headers.map(sanitizeCsvCell).join(","),
    ...rows.map((row) => row.map(sanitizeCsvCell).join(",")),
  ];
  const csvContent = `\uFEFF${lines.join("\r\n")}`;
  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.setAttribute("download", filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

const HEADER_ALIASES = {
  firstname: "firstName",
  middlename: "middleName",
  lastname: "lastName",
  dob: "dob",
  dateofbirth: "dob",
  birthdate: "dob",
  email: "email",
  emailaddress: "email",
  studentclass: "studentClass",
  class: "studentClass",
  grade: "studentClass",
  classlabel: "studentClass",
  studentcode: "studentCode",
  studentid: "studentCode",
  id: "studentCode",
};

const REQUIRED_FIELDS = ["firstName", "lastName", "dob", "email", "studentClass"];
const DOB_RE = /^\d{4}-\d{2}-\d{2}$/;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function splitCsvLines(text) {
  const clean = text.replace(/^\uFEFF/, "");
  const rows = [];
  let currentRow = [];
  let currentField = "";
  let inQuotes = false;

  for (let i = 0; i < clean.length; i++) {
    const ch = clean[i];
    const next = clean[i + 1];

    if (inQuotes) {
      if (ch === '"' && next === '"') {
        currentField += '"';
        i++;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        currentField += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ",") {
      currentRow.push(currentField.trim());
      currentField = "";
    } else if (ch === "\r" || ch === "\n") {
      if (ch === "\r" && next === "\n") {
        i++;
      }
      currentRow.push(currentField.trim());
      if (currentRow.some((cell) => cell !== "")) {
        rows.push(currentRow);
      }
      currentRow = [];
      currentField = "";
    } else {
      currentField += ch;
    }
  }

  if (currentField !== "" || currentRow.length > 0) {
    currentRow.push(currentField.trim());
    if (currentRow.some((cell) => cell !== "")) {
      rows.push(currentRow);
    }
  }

  return rows;
}

/**
 * Parses a student roster CSV string and validates required columns & row values.
 */
export function parseStudentCsv(text) {
  const matrix = splitCsvLines(text);
  if (matrix.length < 2) {
    return {
      rows: [],
      errors: [
        {
          row: 1,
          message: "CSV must include a header row and at least one student row.",
        },
      ],
    };
  }

  const rawHeaders = matrix[0];
  const mappedHeaders = rawHeaders.map((header) => {
    const key = header.trim().toLowerCase().replace(/[\s_-]+/g, "");
    return HEADER_ALIASES[key] || null;
  });

  const missingHeaders = REQUIRED_FIELDS.filter(
    (field) => !mappedHeaders.includes(field)
  );
  if (missingHeaders.length > 0) {
    return {
      rows: [],
      errors: [
        {
          row: 1,
          message: `Missing required CSV column(s): ${missingHeaders.join(", ")}.`,
        },
      ],
    };
  }

  const parsedRows = [];
  const errors = [];

  for (let i = 1; i < matrix.length; i++) {
    const cells = matrix[i];
    const rowNumber = i + 1;
    const record = {
      firstName: "",
      middleName: "",
      lastName: "",
      dob: "",
      email: "",
      studentClass: "",
      studentCode: "",
    };

    mappedHeaders.forEach((field, colIdx) => {
      if (field && cells[colIdx] !== undefined) {
        record[field] = cells[colIdx].trim();
      }
    });

    const rowErrors = [];
    if (!record.firstName) rowErrors.push("firstName is required");
    if (!record.lastName) rowErrors.push("lastName is required");
    if (!DOB_RE.test(record.dob)) rowErrors.push("dob must be YYYY-MM-DD");
    if (!EMAIL_RE.test(record.email)) rowErrors.push("valid email is required");
    if (!record.studentClass) rowErrors.push("studentClass is required");

    if (rowErrors.length > 0) {
      errors.push({
        row: rowNumber,
        message: `CSV line ${rowNumber}: ${rowErrors.join("; ")}.`,
      });
    } else {
      const payload = {
        firstName: record.firstName,
        middleName: record.middleName,
        lastName: record.lastName,
        dob: record.dob,
        email: record.email,
        studentClass: record.studentClass,
      };
      if (record.studentCode) {
        payload.studentCode = record.studentCode;
      }
      parsedRows.push(payload);
    }
  }

  return { rows: parsedRows, errors };
}

export function downloadSampleStudentCsv() {
  downloadCsv({
    filename: "sample-students-import.csv",
    headers: [
      "firstName",
      "middleName",
      "lastName",
      "dob",
      "email",
      "studentClass",
      "studentCode",
    ],
    rows: [
      [
        "Hanna",
        "Tesfaye",
        "Bekele",
        "2011-06-15",
        "hanna.tesfaye@srms-academy.edu",
        "Grade 7B",
        "",
      ],
      [
        "Dawit",
        "Mekonnen",
        "Alemu",
        "2010-11-02",
        "dawit.mekonnen@srms-academy.edu",
        "Grade 8A",
        "ST/7812/8",
      ],
    ],
  });
}
