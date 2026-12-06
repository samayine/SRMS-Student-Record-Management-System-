import { useState } from "react";
import GradeTable from "../Components/GradeTable";
import RankDisplay from "../Components/RankDisplay";

function GradeResult() {
  const [selectedSemester, setSelectedSemester] = useState(1);

  const handleSemesterChange = (event) => {
    setSelectedSemester(event.target.value);
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-semibold">Grade Result</h2>
        <div className="flex items-center">
          <label htmlFor="parent-semester" className="mr-2 text-lg font-medium">
            Semester
          </label>
          <select
            id="parent-semester"
            value={selectedSemester}
            onChange={handleSemesterChange}
            className="border rounded px-3 py-1 bg-white"
          >
            <option value="1">1</option>
            <option value="2">2</option>
          </select>
        </div>
      </div>

      <GradeTable semester={selectedSemester} />
      <RankDisplay semester={selectedSemester} />
    </div>
  );
}

export default GradeResult;
