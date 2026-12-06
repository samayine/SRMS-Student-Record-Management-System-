import { useState } from 'react';
import teacherAvatar from '../../../assets/teacher.png';

const PerformancePage = () => {
  const [studentId, setStudentId] = useState('');
  const [description, setDescription] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const wordCount = description.trim() ? description.trim().split(/\s+/).length : 0;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (wordCount > 20) {
      setError('Description cannot exceed 20 words.');
      setSuccess('');
      return;
    }

    setSuccess(`Performance note recorded for student ${studentId}.`);
    setStudentId('');
    setDescription('');
    setError('');
  };

  return (
    <div className="flex min-h-screen">
      <div className="flex-1 bg-gray-100 p-6">
        <header className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold">Performance Page</h1>
          <div className="flex items-center space-x-4">
            <span>Mr. Jackson</span>
            <img
              src={teacherAvatar}
              alt="Teacher avatar"
              className="rounded-full w-10 h-10 object-cover border border-gray-200"
            />
          </div>
        </header>

        <h2 className="text-xl font-bold mb-4">Send Performance Feedback</h2>
        <form onSubmit={handleSubmit} className="bg-white shadow-md rounded-lg p-6">
          <div className="mb-4">
            <label htmlFor="studentId" className="block font-bold mb-1">Student ID:</label>
            <input
              type="text"
              id="studentId"
              value={studentId}
              onChange={(e) => {
                setStudentId(e.target.value);
                setSuccess('');
              }}
              placeholder="e.g. ST/4536/7"
              className="border border-gray-300 rounded-lg p-2 w-full"
              required
            />
          </div>
          <div className="mb-4">
            <label htmlFor="description" className="block font-bold mb-1">Description (max 20 words):</label>
            <textarea
              id="description"
              value={description}
              onChange={(e) => {
                setDescription(e.target.value);
                setError('');
                setSuccess('');
              }}
              className="border border-gray-300 rounded-lg p-2 w-full"
              rows="3"
              required
            />
            <small className={wordCount > 20 ? 'text-red-500' : 'text-gray-500'}>
              {Math.max(0, 20 - wordCount)} words remaining ({wordCount}/20)
            </small>
          </div>
          {error && <p className="text-red-600 text-sm mb-3">{error}</p>}
          {success && (
            <p className="text-green-700 bg-green-50 border border-green-200 rounded p-2 text-sm mb-3">
              {success}
            </p>
          )}
          <button
            type="submit"
            className="bg-teal-600 text-white px-4 py-2 rounded-lg hover:bg-teal-700"
          >
            Send Feedback
          </button>
        </form>
      </div>
    </div>
  );
};

export default PerformancePage;
