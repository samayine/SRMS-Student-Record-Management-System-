const PeriodTable = () => {
  const schedule = {
    Monday: [
      "Math",
      "Afan Oromo",
      "Amharic",
      "Break",
      "English",
      "IT",
      "Lunch Break",
      "Civic",
      "Chemistry",
    ],
    Tuesday: [
      "English",
      "Physics",
      "Math",
      "Break",
      "Biology",
      "Chemistry",
      "Lunch Break",
      "Amharic",
      "IT",
    ],
    Wednesday: [
      "Sport",
      "Math",
      "English",
      "Break",
      "Physics",
      "History",
      "Lunch Break",
      "Geography",
      "Biology",
    ],
    Thursday: [
      "Chemistry",
      "Biology",
      "Amharic",
      "Break",
      "English",
      "Math",
      "Lunch Break",
      "IT",
      "Sport",
    ],
    Friday: [
      "Amharic",
      "Chemistry",
      "Physics",
      "Break",
      "Math",
      "Biology",
      "Lunch Break",
      "English",
      "Civic",
    ],
  };

  const timeSlots = [
    "2:30 - 3:15",
    "3:15 - 4:00",
    "4:00 - 4:45",
    "4:45 - 5:15",
    "5:15 - 6:00",
    "6:00 - 6:45",
    "6:45 - 7:45",
    "7:45 - 8:30",
    "8:30 - 9:15",
  ];

  return (
    <div className="bg-white shadow-md rounded-lg p-6 overflow-x-auto">
      <h2 className="text-xl font-semibold mb-4">My Schedule</h2>
      <table className="min-w-full bg-white border rounded-lg">
        <thead className="bg-gray-100">
          <tr>
            <th className="border p-2 text-left">Day</th>
            {timeSlots.map((slot, index) => (
              <th key={index} className="border p-2 text-center text-sm">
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
                <td key={idx} className="border p-2 text-center text-sm">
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
