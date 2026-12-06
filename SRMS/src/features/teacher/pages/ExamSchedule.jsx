import { useState } from 'react';
import { FaSearch } from 'react-icons/fa';

const ExamSchedule = () => {
  const allExams = {
    "Class 1": [
      { subject: 'Mathematics', date: '2024-09-25', time: '10:00 AM - 12:00 PM', location: 'Room 101', examiner: 'Mr. Smith' },
      { subject: 'Physics', date: '2024-09-26', time: '01:00 PM - 03:00 PM', location: 'Room 102', examiner: 'Ms. Johnson' },
    ],
    "Class 2": [
      { subject: 'Chemistry', date: '2024-09-27', time: '09:00 AM - 11:00 AM', location: 'Room 103', examiner: 'Mr. Brown' },
      { subject: 'Biology', date: '2024-09-28', time: '02:00 PM - 04:00 PM', location: 'Room 104', examiner: 'Ms. Davis' },
    ],
  };

  const [selectedClass, setSelectedClass] = useState('Class 1');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredExams = allExams[selectedClass].filter((exam) => {
    const query = searchQuery.trim().toLowerCase();
    return (
      !query ||
      exam.subject.toLowerCase().includes(query) ||
      exam.location.toLowerCase().includes(query) ||
      exam.examiner.toLowerCase().includes(query)
    );
  });

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <label htmlFor="classSelect" className="text-sm font-semibold text-gray-700">
            Class:
          </label>
          <select
            id="classSelect"
            className="border border-gray-300 rounded-lg px-3 py-2 bg-white text-sm"
            value={selectedClass}
            onChange={(e) => setSelectedClass(e.target.value)}
          >
            {Object.keys(allExams).map((className) => (
              <option key={className} value={className}>{className}</option>
            ))}
          </select>
        </div>

        <div className="relative w-full sm:w-72">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search exam, room, or examiner..."
            className="border border-gray-300 rounded-lg py-2 pl-9 pr-3 w-full text-sm bg-white"
          />
          <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm" />
        </div>
      </div>

      <div className="bg-white shadow-sm border border-gray-200 rounded-xl p-4 overflow-x-auto">
        <table className="min-w-full text-left text-sm">
          <thead>
            <tr className="border-b bg-gray-50">
              <th className="p-3 text-gray-700 font-semibold">#</th>
              <th className="p-3 text-gray-700 font-semibold">Subject</th>
              <th className="p-3 text-gray-700 font-semibold">Date</th>
              <th className="p-3 text-gray-700 font-semibold">Time</th>
              <th className="p-3 text-gray-700 font-semibold">Location</th>
              <th className="p-3 text-gray-700 font-semibold">Examiner</th>
            </tr>
          </thead>
          <tbody>
            {filteredExams.length === 0 ? (
              <tr>
                <td colSpan="6" className="p-4 text-center text-gray-500">
                  No exams match your search filter.
                </td>
              </tr>
            ) : (
              filteredExams.map((exam, index) => (
                <tr key={`${exam.subject}-${exam.date}`} className="border-b hover:bg-gray-50">
                  <td className="p-3">{index + 1}</td>
                  <td className="p-3 font-medium text-gray-900">{exam.subject}</td>
                  <td className="p-3">{exam.date}</td>
                  <td className="p-3">{exam.time}</td>
                  <td className="p-3">{exam.location}</td>
                  <td className="p-3">{exam.examiner}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default ExamSchedule;
