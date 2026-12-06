import { useState } from "react";
import { Routes, Route } from "react-router-dom";
import {
  FaHome,
  FaClipboard,
  FaCalendarAlt,
  FaClock,
  FaChartBar,
  FaInfoCircle,
} from "react-icons/fa";
import DashboardLayout from "../../components/layout/DashboardLayout";
import SchoolAboutView from "../../components/academic/SchoolAboutView";
import NotFoundView from "../../components/academic/NotFoundView";
import { useAuth } from "../../context/authHelpers";
import teacherAvatar from "../../assets/teacher.png";
import Dashboard from "./pages/TeacherDashboard";
import InputGrade from "./pages/InputGrade";
import ExamSchedule from "./pages/ExamSchedule";
import MySchedule from "./pages/mySchedule";
import PerformancePage from "./pages/PerformancePage";

const TEACHER_NAV_ITEMS = [
  { to: "/teacher/dashboard", label: "Dashboard", icon: FaHome, end: true },
  { to: "/teacher/dashboard/inputgrade", label: "Input Grade", icon: FaClipboard },
  { to: "/teacher/dashboard/examschedule", label: "Exam Schedule", icon: FaCalendarAlt },
  { to: "/teacher/dashboard/myschedule", label: "My Schedule", icon: FaClock },
  { to: "/teacher/dashboard/performance", label: "Performance", icon: FaChartBar },
  { to: "/teacher/dashboard/aboutus", label: "About Us", icon: FaInfoCircle },
];

const TeacherDashboard = () => {
  const { user, updatePassword } = useAuth();
  const [profilePicture, setProfilePicture] = useState(teacherAvatar);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newPassword, setNewPassword] = useState("");
  const [statusMessage, setStatusMessage] = useState("");
  const [modalError, setModalError] = useState("");
  const [saving, setSaving] = useState(false);

  const handleProfilePictureChange = (e) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setProfilePicture(reader.result);
      };
      reader.readAsDataURL(selectedFile);
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    setModalError("");
    setSaving(true);
    try {
      await updatePassword(newPassword);
      setNewPassword("");
      setStatusMessage("Password updated successfully.");
      setIsModalOpen(false);
    } catch (err) {
      setModalError(err.message || "Failed to update password.");
    } finally {
      setSaving(false);
    }
  };

  const displayName = user?.fullName || "Teacher";

  return (
    <DashboardLayout
      roleLabel="Teacher"
      userName={displayName}
      avatarSrc={profilePicture}
      navItems={TEACHER_NAV_ITEMS}
      accent="teal"
      onProfileClick={() => {
        setModalError("");
        setIsModalOpen(true);
      }}
    >
      {statusMessage && (
        <div className="mb-4 rounded-lg bg-teal-50 border border-teal-200 px-4 py-2 text-sm text-teal-800 flex items-center justify-between">
          <span>{statusMessage}</span>
          <button
            type="button"
            onClick={() => setStatusMessage("")}
            className="text-xs underline"
          >
            Dismiss
          </button>
        </div>
      )}

      <Routes>
        <Route
          path="/"
          element={<Dashboard onEditProfile={() => setIsModalOpen(true)} />}
        />
        <Route path="/inputgrade" element={<InputGrade />} />
        <Route path="/examschedule" element={<ExamSchedule />} />
        <Route path="/myschedule" element={<MySchedule />} />
        <Route path="/performance" element={<PerformancePage />} />
        <Route path="/aboutus" element={<SchoolAboutView />} />
        <Route
          path="*"
          element={
            <NotFoundView
              homePath="/teacher/dashboard"
              portalName="teacher portal"
            />
          }
        />
      </Routes>

      {isModalOpen && (
        <div className="fixed inset-0 bg-black/50 flex justify-center items-center z-50 p-4">
          <div className="bg-white p-6 rounded-xl shadow-lg w-full max-w-sm">
            <h2 className="text-lg font-bold text-gray-900 mb-4">
              Update Profile
            </h2>
            <div className="flex flex-col items-center mb-4">
              <div className="w-24 h-24 rounded-full overflow-hidden mb-3 border border-gray-200">
                <img
                  src={profilePicture}
                  alt="Teacher profile"
                  className="w-full h-full object-cover"
                />
              </div>
              <input
                type="file"
                accept="image/*"
                onChange={handleProfilePictureChange}
                className="text-xs text-gray-600"
              />
            </div>
            {modalError && (
              <p className="text-xs text-red-600 mb-2">{modalError}</p>
            )}
            <form onSubmit={handlePasswordChange} className="space-y-3">
              <input
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="New Password (min 6 chars)"
                minLength={6}
                className="border border-gray-300 rounded-lg p-2.5 w-full text-sm"
                required
              />
              <div className="flex gap-2">
                <button
                  type="submit"
                  disabled={saving}
                  className="flex-1 bg-teal-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-teal-700 disabled:opacity-60"
                >
                  {saving ? "Saving..." : "Update"}
                </button>
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="flex-1 bg-gray-200 text-gray-800 px-4 py-2 rounded-lg text-sm font-medium hover:bg-gray-300"
                >
                  Close
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
};

export default TeacherDashboard;
