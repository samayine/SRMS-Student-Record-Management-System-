import { useState } from 'react';

const MORNING_SLOTS = [
  '8:00 - 8:45',
  '8:45 - 9:30',
  '9:30 - 10:15',
  '10:30 - 11:15',
  '11:15 - 12:00',
];

const AFTERNOON_SLOTS = [
  '1:00 - 1:45',
  '1:45 - 2:30',
  '2:30 - 3:00',
];

const ALL_SLOTS = [...MORNING_SLOTS, ...AFTERNOON_SLOTS];

const createEmptyDay = () =>
  Object.fromEntries(ALL_SLOTS.map((slot) => [slot, '']));

const MySchedule = () => {
  const [schedule, setSchedule] = useState({
    Monday: createEmptyDay(),
    Tuesday: createEmptyDay(),
    Wednesday: createEmptyDay(),
    Thursday: createEmptyDay(),
    Friday: createEmptyDay(),
  });
  const [savedNotice, setSavedNotice] = useState('');

  const handleSubjectChange = (day, time, value) => {
    setSavedNotice('');
    setSchedule((prev) => ({
      ...prev,
      [day]: { ...prev[day], [time]: value },
    }));
  };

  const handleSave = () => {
    setSavedNotice('Weekly schedule saved.');
  };

  const renderSlotRow = (timeSlot) => (
    <tr key={timeSlot} className="border-b">
      <td className="p-3 text-center font-semibold text-gray-700">{timeSlot}</td>
      {Object.keys(schedule).map((day) => (
        <td key={day} className="p-3 text-center">
          <input
            type="text"
            value={schedule[day][timeSlot]}
            onChange={(e) => handleSubjectChange(day, timeSlot, e.target.value)}
            className="border border-gray-300 rounded-lg p-2 w-full focus:outline-none focus:ring-2 focus:ring-teal-500"
            placeholder="Subject"
          />
        </td>
      ))}
    </tr>
  );

  return (
    <div className="space-y-4">
      <div className="bg-white shadow-sm border border-gray-200 rounded-xl p-4 sm:p-6 overflow-x-auto">
        <table className="min-w-full table-fixed border-collapse">
          <thead className="bg-teal-600 text-white">
            <tr>
              <th className="p-3 text-center font-bold">Time</th>
              <th className="p-3 text-center font-bold">Monday</th>
              <th className="p-3 text-center font-bold">Tuesday</th>
              <th className="p-3 text-center font-bold">Wednesday</th>
              <th className="p-3 text-center font-bold">Thursday</th>
              <th className="p-3 text-center font-bold">Friday</th>
            </tr>
          </thead>
          <tbody>
            {MORNING_SLOTS.map(renderSlotRow)}
            <tr className="bg-gray-100">
              <td className="p-3 text-center font-semibold text-gray-600">
                10:15 - 10:30
              </td>
              <td colSpan={5} className="p-3 text-center font-medium text-gray-600">
                Morning Break
              </td>
            </tr>
            {AFTERNOON_SLOTS.map(renderSlotRow)}
          </tbody>
        </table>
      </div>

      <div className="flex items-center justify-between">
        <div>
          {savedNotice && (
            <span className="text-sm font-medium text-teal-700 bg-teal-50 px-3 py-2 rounded">
              {savedNotice}
            </span>
          )}
        </div>
        <button
          type="button"
          className="bg-teal-600 text-white px-6 py-2.5 rounded-lg shadow-sm hover:bg-teal-700 transition duration-200"
          onClick={handleSave}
        >
          Save Schedule
        </button>
      </div>
    </div>
  );
};

export default MySchedule;
