import { useState } from "react";
import { Routes, Route, Navigate } from "react-router-dom";

import Header from "./Components/Header";
import Sidebar from "./Components/Sidebar";
import Dashboard from "./Pages/Dashboard";
import ManageStudents from "./Pages/ManageStudents";
import ManageTeachers from "./Pages/ManageTeachers";
import PaymentStatus from "./Pages/PaymentStatus";
import ExamSchedule from "./Pages/ExamSchedule";
import Period from "./Pages/Period";
import "./Styles/input.css";

const AdminDashboard = () => {
  const [teachers, setTeachers] = useState([]);
  const [students, setStudents] = useState([]);

  return (
    <div className="min-h-screen bg-gray-100">
      <Sidebar />
      <div className="md:ml-64 ml-48 flex flex-col min-h-screen">
        <Header />
        <main className="p-6 flex-1">
          <Routes>
            <Route
              path="/"
              element={
                <Dashboard
                  studentCount={students.length}
                  teacherCount={teachers.length}
                />
              }
            />
            <Route
              path="/managestudents"
              element={
                <ManageStudents
                  students={students}
                  setStudents={setStudents}
                />
              }
            />
            <Route
              path="/manageteachers"
              element={
                <ManageTeachers
                  teachers={teachers}
                  setTeachers={setTeachers}
                />
              }
            />
            <Route path="/paymentstatus" element={<PaymentStatus />} />
            <Route path="/examschedule" element={<ExamSchedule />} />
            <Route path="/period" element={<Period />} />
            <Route path="*" element={<Navigate to="/admin" replace />} />
          </Routes>
        </main>
      </div>
    </div>
  );
};

export default AdminDashboard;
