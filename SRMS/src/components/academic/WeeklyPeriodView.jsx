import {
  PERIOD_TIME_SLOTS,
  WEEKLY_PERIOD_SCHEDULE,
} from "../../data/mockAcademicData";

/**
 * Shared weekly class timetable for Student and Parent portals.
 */
function WeeklyPeriodView() {
  return (
    <div className="bg-white shadow-sm border border-gray-200 rounded-xl p-6 overflow-x-auto">
      <h2 className="text-xl font-semibold text-gray-900 mb-4">
        Weekly Class Schedule
      </h2>
      <table className="min-w-full border border-gray-200 text-sm">
        <thead className="bg-gray-50">
          <tr>
            <th className="border border-gray-200 px-3 py-2.5 text-left font-semibold text-gray-700">
              Day
            </th>
            {PERIOD_TIME_SLOTS.map((slot) => (
              <th
                key={slot}
                className="border border-gray-200 px-3 py-2.5 text-center font-semibold text-gray-700 whitespace-nowrap"
              >
                {slot}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {Object.entries(WEEKLY_PERIOD_SCHEDULE).map(([day, periods]) => (
            <tr key={day} className="hover:bg-gray-50">
              <td className="border border-gray-200 px-3 py-2.5 font-medium text-gray-900">
                {day}
              </td>
              {periods.map((period, idx) => {
                const isBreak = period.toLowerCase().includes("break");
                return (
                  <td
                    key={`${day}-${idx}`}
                    className={`border border-gray-200 px-3 py-2.5 text-center whitespace-nowrap ${
                      isBreak ? "bg-blue-50 text-custom-blue font-medium" : "text-gray-700"
                    }`}
                  >
                    {period || "-"}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default WeeklyPeriodView;
