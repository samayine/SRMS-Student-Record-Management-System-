import { Link } from "react-router-dom";

export default function NoPage() {
  return (
    <div className="bg-white p-8 rounded-lg shadow-md text-center max-w-md mx-auto mt-10">
      <h2 className="text-2xl font-bold text-gray-800 mb-2">404 — Page Not Found</h2>
      <p className="text-gray-600 mb-6">
        The student portal page you requested does not exist.
      </p>
      <Link
        to="/student"
        className="inline-block bg-custom-blue text-white px-4 py-2 rounded-lg hover:bg-blue-700"
      >
        Return to Dashboard
      </Link>
    </div>
  );
}
