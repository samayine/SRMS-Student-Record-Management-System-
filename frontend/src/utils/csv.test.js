import { afterEach, describe, expect, it, vi } from "vitest";
import { downloadCsv, parseStudentCsv } from "./csv";

describe("csv utility", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("parses valid student CSV rows and normalizes header aliases", () => {
    const csv = [
      "First Name,Middle Name,Last Name,Date of Birth,Email Address,Class,Student ID",
      "Hanna,Tesfaye,Bekele,2011-06-15,hanna@srms-academy.edu,Grade 7B,ST/7701/7",
      'Dawit,"Mekonnen, Jr.",Alemu,2010-11-02,dawit@srms-academy.edu,Grade 8A,',
    ].join("\n");

    const result = parseStudentCsv(csv);
    expect(result.errors).toEqual([]);
    expect(result.rows).toEqual([
      {
        firstName: "Hanna",
        middleName: "Tesfaye",
        lastName: "Bekele",
        dob: "2011-06-15",
        email: "hanna@srms-academy.edu",
        studentClass: "Grade 7B",
        studentCode: "ST/7701/7",
      },
      {
        firstName: "Dawit",
        middleName: "Mekonnen, Jr.",
        lastName: "Alemu",
        dob: "2010-11-02",
        email: "dawit@srms-academy.edu",
        studentClass: "Grade 8A",
      },
    ]);
  });

  it("reports missing required columns and invalid row fields", () => {
    const missingCols = parseStudentCsv("firstName,email\nAbebe,a@b.com");
    expect(missingCols.rows).toEqual([]);
    expect(missingCols.errors[0].message).toMatch(/Missing required CSV column/);

    const badRows = parseStudentCsv(
      [
        "firstName,lastName,dob,email,studentClass",
        ",Kebede,12-04-2011,invalid-email,",
      ].join("\n")
    );
    expect(badRows.rows).toEqual([]);
    expect(badRows.errors).toHaveLength(1);
    expect(badRows.errors[0].message).toMatch(/firstName is required/);
    expect(badRows.errors[0].message).toMatch(/dob must be YYYY-MM-DD/);
    expect(badRows.errors[0].message).toMatch(/valid email is required/);
  });

  it("sanitizes formula-like cells and quotes commas on downloadCsv", async () => {
    let capturedBlob = null;
    const origCreate = URL.createObjectURL;
    const origRevoke = URL.revokeObjectURL;
    URL.createObjectURL = vi.fn((blob) => {
      capturedBlob = blob;
      return "blob:mock";
    });
    URL.revokeObjectURL = vi.fn();
    const clickSpy = vi
      .spyOn(HTMLAnchorElement.prototype, "click")
      .mockImplementation(() => {});

    try {
      downloadCsv({
        filename: "roster.csv",
        headers: ["Name", "Formula", "Notes"],
        rows: [["Abebe", "=CMD()", 'Reads, "well"']],
      });

      expect(clickSpy).toHaveBeenCalledTimes(1);
      expect(URL.createObjectURL).toHaveBeenCalledTimes(1);
      expect(URL.revokeObjectURL).toHaveBeenCalledWith("blob:mock");
      const text = await new Promise((resolve) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result));
        reader.readAsText(capturedBlob);
      });
      expect(text).toContain("Name,Formula,Notes");
      expect(text).toContain("Abebe,'=CMD(),\"Reads, \"\"well\"\"\"");
    } finally {
      URL.createObjectURL = origCreate;
      URL.revokeObjectURL = origRevoke;
    }
  });
});
