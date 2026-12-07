import { beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import GradeResultsView from "./GradeResultsView";
import ReportCardView from "./ReportCardView";
import * as apiClient from "../../services/apiClient";

vi.mock("../../services/apiClient", () => ({
  apiRequest: vi.fn(),
}));

const MOCK_REPORT_CARD = {
  student: {
    id: "stu-1",
    studentCode: "ST/4536/7",
    fullName: "Abebe Kebede Tadesse",
    dob: "2011-04-12",
    email: "abebe.kebede@srms-academy.edu",
    classLabel: "Grade 7B",
  },
  subjects: [
    {
      subject: "Maths",
      semester1: { test1: 16, assignment: 8, test2: 14, final: 42, total: 80 },
      semester2: { test1: 15, assignment: 7, test2: 16, final: 38, total: 76 },
      average: 78,
      letterGrade: "C",
    },
  ],
  summary: {
    semester1Average: 80,
    semester2Average: 76,
    semester1Rank: "2/2",
    semester2Rank: "1/2",
    overallAverage: 78,
    gpa: 3.0,
    letterGrade: "C",
    overallRank: "1/2",
    generatedAt: "2026-12-07T08:00:00.000Z",
  },
  remarks: [
    {
      id: "note-1",
      note: "Strong participation in class.",
      teacherName: "Jackson Tesfaye",
      subject: "Physics",
      createdAt: "2026-12-01T10:00:00.000Z",
    },
  ],
};

describe("GradeResultsView & ReportCardView", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("GradeResultsView renders grades, switches semesters, and links to Report Card", async () => {
    apiClient.apiRequest.mockImplementation(async (path) => {
      if (path === "/student/grades?semester=1") {
        return {
          semester: 1,
          grades: [
            {
              subject: "Maths",
              test1: 16,
              assignment: 8,
              test2: 14,
              final: 42,
              total: 80,
            },
          ],
          average: 80,
          rank: "2/2",
        };
      }
      if (path === "/student/grades?semester=2") {
        return {
          semester: 2,
          grades: [
            {
              subject: "Maths",
              test1: 15,
              assignment: 7,
              test2: 16,
              final: 38,
              total: 76,
            },
          ],
          average: 76,
          rank: "1/2",
        };
      }
      if (path === "/student/report-card") {
        return MOCK_REPORT_CARD;
      }
      throw new Error(`Unexpected path: ${path}`);
    });

    render(
      <MemoryRouter>
        <GradeResultsView endpointBase="/student" />
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByText("Average: 80.00%")).toBeInTheDocument();
    });
    expect(screen.getByRole("link", { name: /Report Card/i })).toHaveAttribute(
      "href",
      "/student/report-card"
    );

    const user = userEvent.setup();
    await user.selectOptions(
      screen.getByRole("combobox", { name: "Semester" }),
      "2"
    );

    await waitFor(() => {
      expect(screen.getByText("Average: 76.00%")).toBeInTheDocument();
    });
    expect(screen.getByText("Rank: 1/2")).toBeInTheDocument();
  });

  it("ReportCardView renders transcript details, remarks, and triggers print", async () => {
    apiClient.apiRequest.mockResolvedValue(MOCK_REPORT_CARD);
    const printSpy = vi.spyOn(window, "print").mockImplementation(() => {});

    render(
      <MemoryRouter>
        <ReportCardView endpointBase="/parent" />
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByText("Abebe Kebede Tadesse")).toBeInTheDocument();
    });
    expect(screen.getByText("ST/4536/7")).toBeInTheDocument();
    expect(screen.getByText("Strong participation in class.")).toBeInTheDocument();

    const user = userEvent.setup();
    await user.click(
      screen.getByRole("button", { name: /Print \/ Save as PDF/i })
    );
    expect(printSpy).toHaveBeenCalledTimes(1);
    printSpy.mockRestore();
  });
});
