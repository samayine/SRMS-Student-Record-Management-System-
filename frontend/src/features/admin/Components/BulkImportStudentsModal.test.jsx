import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import BulkImportStudentsModal from "./BulkImportStudentsModal";
import * as apiClient from "../../../services/apiClient";

vi.mock("../../../services/apiClient", () => ({
  apiRequest: vi.fn(),
}));

describe("BulkImportStudentsModal", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("parses uploaded CSV, previews rows, and submits bulk import", async () => {
    apiClient.apiRequest.mockResolvedValue({ importedCount: 1, students: [] });
    const onImported = vi.fn().mockResolvedValue(undefined);
    const onClose = vi.fn();

    render(
      <BulkImportStudentsModal isOpen onClose={onClose} onImported={onImported} />
    );

    const fileInput = document.querySelector('input[type="file"]');
    const csvContent = [
      "firstName,middleName,lastName,dob,email,studentClass",
      "Hanna,Tesfaye,Bekele,2011-06-15,hanna@srms-academy.edu,Grade 7B",
    ].join("\n");
    const file = new File([csvContent], "students.csv", { type: "text/csv" });

    fireEvent.change(fileInput, { target: { files: [file] } });

    await waitFor(() => {
      expect(screen.getByText("Hanna Tesfaye Bekele")).toBeInTheDocument();
    });

    const user = userEvent.setup();
    await user.click(screen.getByRole("button", { name: /Import 1 Student/i }));

    await waitFor(() => {
      expect(apiClient.apiRequest).toHaveBeenCalledWith("/admin/students/bulk", {
        method: "POST",
        body: {
          students: [
            {
              firstName: "Hanna",
              middleName: "Tesfaye",
              lastName: "Bekele",
              dob: "2011-06-15",
              email: "hanna@srms-academy.edu",
              studentClass: "Grade 7B",
            },
          ],
        },
      });
    });

    expect(onImported).toHaveBeenCalledTimes(1);
    expect(
      screen.getByText(/Successfully imported 1 student/i)
    ).toBeInTheDocument();
  });

  it("displays row-level API conflict details on bulk failure", async () => {
    const err = new Error("Conflict");
    err.details = [{ row: 1, message: 'Email "abebe@srms.edu" is already registered.' }];
    apiClient.apiRequest.mockRejectedValue(err);

    render(
      <BulkImportStudentsModal
        isOpen
        onClose={vi.fn()}
        onImported={vi.fn()}
      />
    );

    const fileInput = document.querySelector('input[type="file"]');
    const csvContent = [
      "firstName,lastName,dob,email,studentClass",
      "Abebe,Tadesse,2011-04-12,abebe@srms.edu,Grade 7B",
    ].join("\n");
    const file = new File([csvContent], "conflict.csv", { type: "text/csv" });

    fireEvent.change(fileInput, { target: { files: [file] } });

    await waitFor(() => {
      expect(screen.getByText("Abebe Tadesse")).toBeInTheDocument();
    });

    const user = userEvent.setup();
    await user.click(screen.getByRole("button", { name: /Import 1 Student/i }));

    await waitFor(() => {
      expect(
        screen.getByText(/Row 1: Email "abebe@srms.edu" is already registered\./i)
      ).toBeInTheDocument();
    });
  });
});
