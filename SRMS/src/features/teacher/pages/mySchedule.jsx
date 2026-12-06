import { useState } from 'react';
import teacherAvatar from '../../../assets/teacher.png';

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
    <div className="flex flex-col min-h-screen bg-gray-50">
      <header className="flex justify-between items-center text-black p-6">
        <h1 className="text-3xl font-semibold">My Weekly Schedule</h1>
        <div className="flex items-center space-x-4">
          <span>Mr. Jackson</span>
          <img src={teacherAvatar} alt="Teacher" className="rounded-full w-10 h-10 object-cover" />
        </div>
      </header>

      <div className="flex-1 container mx-auto p-6">
        <div className="bg-white shadow-md rounded-lg p-6 overflow-x-auto">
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

        <div className="flex items-center justify-between mt-6">
          <div>
            {savedNotice && (
              <span className="text-sm font-medium text-teal-700 bg-teal-50 px-3 py-2 rounded">
                {savedNotice}
              </span>
            )}
          </div>
          <button
            type="button"
            className="bg-teal-600 text-white px-6 py-3 rounded-lg shadow-md hover:bg-teal-700 transition duration-300"
            onClick={handleSave}
          >
            Save Schedule
          </button>
        </div>
      </div>
    </div>
  );
};

export default MySchedule;
