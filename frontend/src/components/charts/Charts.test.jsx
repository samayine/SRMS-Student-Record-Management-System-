import { describe, expect, it } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import BarChart from "./BarChart";
import ChartCard from "./ChartCard";
import DonutChart from "./DonutChart";

describe("Chart components", () => {
  it("ChartCard renders header, badge, and empty fallback when isEmpty is true", () => {
    render(
      <ChartCard
        title="Fee Breakdown"
        subtitle="Status summary"
        badge="550 Birr"
        isEmpty
        emptyMessage="No payments recorded."
      />
    );

    expect(screen.getByText("Fee Breakdown")).toBeInTheDocument();
    expect(screen.getByText("550 Birr")).toBeInTheDocument();
    expect(screen.getByText("No payments recorded.")).toBeInTheDocument();
  });

  it("BarChart renders multi-series legend, bars, and hover tooltip", () => {
    render(
      <BarChart
        data={[
          { label: "Maths", sem1: 80, sem2: 92 },
          { label: "Physics", sem1: 87, sem2: 95 },
        ]}
        series={[
          { key: "sem1", label: "Semester 1", color: "#2C387E" },
          { key: "sem2", label: "Semester 2", color: "#0D9488" },
        ]}
        maxValue={100}
        unit="%"
        ariaLabel="Subject comparison"
      />
    );

    expect(screen.getByRole("img", { name: "Subject comparison" })).toBeInTheDocument();
    expect(screen.getByText("Semester 1")).toBeInTheDocument();
    expect(screen.getByText("Semester 2")).toBeInTheDocument();

    const targetBar = screen.getByRole("listitem", {
      name: "Maths Semester 2: 92%",
    });
    fireEvent.mouseEnter(targetBar);
    expect(screen.getByText("Semester 2: 92%")).toBeInTheDocument();
  });

  it("DonutChart renders center summary and legend percentages", () => {
    render(
      <DonutChart
        segments={[
          {
            label: "Paid",
            value: 300,
            displayValue: "300 Birr",
            detail: "2 records",
            color: "#10B981",
          },
          {
            label: "Unpaid",
            value: 100,
            displayValue: "100 Birr",
            detail: "1 record",
            color: "#EF4444",
          },
        ]}
        centerValue="400 Br"
        centerLabel="Total Billed"
        ariaLabel="Payment donut"
      />
    );

    expect(screen.getByText("400 Br")).toBeInTheDocument();
    expect(screen.getByText("75%")).toBeInTheDocument();
    expect(screen.getByText("25%")).toBeInTheDocument();
  });
});
