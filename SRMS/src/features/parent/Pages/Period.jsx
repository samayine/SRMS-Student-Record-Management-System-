const PeriodTable = () => {
  const schedule = {
    Monday: ["Math", "", "", "Physics", "", "", ""],
    Tuesday: ["English", "", "", "English", "", "", ""],
    Wednesday: ["Sport", "", "English", "", "", "", ""],
    Thursday: ["", "", "", "Amharic", "", "English", ""],
    Friday: ["Amharic", "Chemistry", "", "", "", "Biology", ""],
  };

  const timeSlots = [
    "9:00 - 10:00",
    "10:00 - 11:00",
    "11:00 - 12:00",
    "12:00 - 1:00",
    "1:00 - 2:00",
    "2:00 - 3:00",
    "3:00 - 4:00",
  ];

  return (
    <div className="bg-white shadow-md rounded-lg p-6 overflow-x-auto">
      <h2 className="text-xl font-semibold mb-4">Weekly Schedule</h2>
      <table className="min-w-full bg-white border rounded-lg">
        <thead>
          <tr className="bg-gray-100">
            <th className="border p-2">Day</th>
            {timeSlots.map((slot) => (
              <th key={slot} className="border p-2">
                {slot}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {Object.keys(schedule).map((day) => (
            <tr key={day}>
              <td className="border p-2 font-medium">{day}</td>
              {schedule[day].map((period, idx) => (
                <td key={idx} className="border p-2 text-center">
                  {period || "-"}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default PeriodTable;