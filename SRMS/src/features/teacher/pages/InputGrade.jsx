import { useState } from 'react';
import { FaSearch } from 'react-icons/fa';
import teacherAvatar from '../../../assets/teacher.png';

const MAX_SCORES = {
  test1: 20,
  assignment: 10,
  test2: 20,
  final: 50,
};

const computeTotal = (student) =>
  student.test1 + student.assignment + student.test2 + student.final;

const INITIAL_STUDENTS = [
  { id: 1, name: 'Abreham Melese', idNumber: 'ST/0202/5', classGrade: '5', section: 'A', semester: '1', test1: 18, assignment: 9, test2: 17, final: 44 },
  { id: 2, name: 'Amare Melaku', idNumber: 'ST/0203/5', classGrade: '5', section: 'A', semester: '1', test1: 19, assignment: 10, test2: 18, final: 46 },
  { id: 3, name: 'Bereket Tesema', idNumber: 'ST/0204/5', classGrade: '5', section: 'B', semester: '1', test1: 12, assignment: 7, test2: 14, final: 35 },
  { id: 4, name: 'Dawit Alemu', idNumber: 'ST/0205/6', classGrade: '6', section: 'A', semester: '1', test1: 16, assignment: 8, test2: 15, final: 41 },
  { id: 5, name: 'Eyob Kebede', idNumber: 'ST/0206/5', classGrade: '5', section: 'A', semester: '2', test1: 14, assignment: 8, test2: 15, final: 39 },
].map((student) => ({ ...student, total: computeTotal(student) }));

const InputGrade = () => {
  const [students, setStudents] = useState(INITIAL_STUDENTS);
  const [selectedClass, setSelectedClass] = useState('');
  const [selectedSection, setSelectedSection] = useState('');
  const [selectedSemester, setSelectedSemester] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [notification, setNotification] = useState('');

  const handleGradeChange = (e, id, field) => {
    const raw = parseInt(e.target.value, 10);
    const value = Number.isNaN(raw) ? 0 : Math.max(0, raw);
    setNotification('');
    setStudents((prev) =>
      prev.map((student) => {
        if (student.id !== id) return student;
        const updated = { ...student, [field]: value };
        return { ...updated, total: computeTotal(updated) };
      })
    );
  };

  const hasComponentError = (student) =>
    Object.entries(MAX_SCORES).some(([key, max]) => student[key] > max);

  const handleSubmit = () => {
    const hasError = students.some(
      (student) => student.total > 100 || hasComponentError(student)
    );
    if (hasError) {
      setNotification(
        'Error: Assessment scores must stay within limits (20 / 10 / 20 / 50) and total cannot exceed 100.'
      );
    } else {
      setNotification('Grades successfully submitted!');
    }
  };

  const filteredStudents = students.filter((student) => {
    const matchesClass = !selectedClass || student.classGrade === selectedClass;
    const matchesSection = !selectedSection || student.section === selectedSection;
    const matchesSemester = !selectedSemester || student.semester === selectedSemester;
    const query = searchTerm.trim().toLowerCase();
    const matchesSearch =
      !query ||
      student.name.toLowerCase().includes(query) ||
      student.idNumber.toLowerCase().includes(query);
    return matchesClass && matchesSection && matchesSemester && matchesSearch;
  });

  return (
    <div className="flex min-h-screen">
      <div className="flex-1 bg-gray-100 p-6">
        <header className="flex items-center justify-between mb-6">
          <h1 className="text-xl font-bold text-custom-blue">Input Grade</h1>
          <div className="flex items-center space-x-4">
            <span>Mr. Jackson</span>
            <img
              src={teacherAvatar}
              alt="Teacher"
              className="rounded-full w-10 h-10 object-cover"
            />
          </div>
        </header>

        <div className="bg-light-blue flex flex-wrap gap-4 mb-4 p-6 rounded-lg items-center justify-between">
          <div className="flex flex-wrap gap-3">
            <select
              value={selectedClass}
              onChange={(e) => setSelectedClass(e.target.value)}
              className="border border-gray-300 rounded-lg p-2"
            >
              <option value="">All Classes</option>
              {[...Array(12)].map((_, index) => (
                <option key={index} value={String(index + 1)}>
                  Grade {index + 1}
                </option>
              ))}
            </select>
            <select
              value={selectedSection}
              onChange={(e) => setSelectedSection(e.target.value)}
              className="border border-gray-300 rounded-lg p-2"
            >
              <option value="">All Sections</option>
              <option value="A">Section A</option>
              <option value="B">Section B</option>
            </select>
            <select
              value={selectedSemester}
              onChange={(e) => setSelectedSemester(e.target.value)}
              className="border border-gray-300 rounded-lg p-2"
            >
              <option value="">All Semesters</option>
              <option value="1">Semester 1</option>
              <option value="2">Semester 2</option>
            </select>
          </div>

          <div className="relative flex items-center">
            <input
              type="text"
              placeholder="Search student or ID..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="border border-gray-300 rounded-lg p-2 w-72 pr-9"
            />
            <FaSearch className="absolute right-3 text-gray-500" />
          </div>
        </div>

        <div className="bg-white rounded-lg shadow overflow-x-auto mb-4">
          <table className="min-w-full table-auto">
            <thead className="bg-light-blue">
              <tr>
                <th className="px-4 py-2 text-left">#</th>
                <th className="px-4 py-2 text-left">Name</th>
                <th className="px-4 py-2 text-left">Test 1 (20)</th>
                <th className="px-4 py-2 text-left">Assignment (10)</th>
                <th className="px-4 py-2 text-left">Test 2 (20)</th>
                <th className="px-4 py-2 text-left">Final (50)</th>
                <th className="px-4 py-2 text-left">Total</th>
              </tr>
            </thead>
            <tbody>
              {filteredStudents.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-6 text-center text-gray-500">
                    No matching students found.
                  </td>
                </tr>
              ) : (
                filteredStudents.map((student, index) => (
                  <tr key={student.id} className={index % 2 === 0 ? 'bg-gray-50' : ''}>
                    <td className="border px-4 py-2">{student.id}</td>
                    <td className="border px-4 py-2">
                      {student.name}
                      <br />
                      <span className="text-gray-500 text-sm">{student.idNumber}</span>
                    </td>
                    {(['test1', 'assignment', 'test2', 'final']).map((field) => {
                      const exceeds = student[field] > MAX_SCORES[field];
                      return (
                        <td key={field} className="border px-4 py-2">
                          <input
                            type="number"
                            min={0}
                            max={MAX_SCORES[field]}
                            value={student[field]}
                            onChange={(e) => handleGradeChange(e, student.id, field)}
                            className={`w-full p-1 rounded border ${
                              exceeds ? 'border-red-500 bg-red-50' : 'border-gray-200'
                            }`}
                          />
                        </td>
                      );
                    })}
                    <td className="border px-4 py-2">
                      {student.total}/100
                      {(student.total > 100 || hasComponentError(student)) && (
                        <span className="text-red-600 font-semibold text-xs block">
                          Check limits
                        </span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className="flex justify-end">
          <button
            type="button"
            className="bg-teal-600 hover:bg-teal-700 text-white px-4 py-2 rounded-lg"
            onClick={handleSubmit}
          >
            Post Grades
          </button>
        </div>

        {notification && (
          <div
            className={`mt-4 p-3 text-center rounded ${
              notification.startsWith('Error')
                ? 'bg-red-100 text-red-700'
                : 'bg-green-100 text-green-700'
            }`}
          >
            {notification}
          </div>
        )}
      </div>
    </div>
  );
};

export default InputGrade;
