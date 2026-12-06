import { Routes, Route } from "react-router-dom";
import Dashboard from "./Pages/Dashboard";
import GradeResult from "./Pages/GradeResult";
// import Report from "./Pages/Report";
import Exams from "./Pages/ExamSchedule";
import Performance from "./Pages/Performance";
import About from "./Pages/About";

import Sidebar from "./Components/Sidebar";
import NoPage from "./Pages/NoPage";
import PageLayout from "./Components/PageLayout";
import PaymentStatus from "./Pages/PaymentStatus";

function ParentDashboard() {
  const userName = "Abebe";

  return (
    <div className="flex min-h-screen bg-gray-100">
      <Sidebar />
      <div className="flex-1 ml-64 overflow-y-auto">
        <Routes>
          <Route
            path="/"
            element={
              <PageLayout userName={userName} pageTitle="Dashboard">
                <Dashboard />
              </PageLayout>
            }
          />
          <Route
            path="/grade"
            element={
              <PageLayout userName={userName} pageTitle="Grade Result">
                <GradeResult />
              </PageLayout>
            }
          />
          <Route
            path="/exams"
            element={
              <PageLayout userName={userName} pageTitle="Exams Schedule">
                <Exams />
              </PageLayout>
            }
          />
          <Route
            path="/performance"
            element={
              <PageLayout userName={userName} pageTitle="Performance">
                <Performance />
              </PageLayout>
            }
          />
          <Route
            path="/about"
            element={
              <PageLayout userName={userName} pageTitle="About">
                <About />
              </PageLayout>
            }
          />
          <Route
            path="/paymentstatus"
            element={
              <PageLayout userName={userName} pageTitle="Payment Status">
                <PaymentStatus />
              </PageLayout>
            }
          />
          <Route
            path="*"
            element={
              <PageLayout userName={userName} pageTitle="Page Not Found">
                <NoPage />
              </PageLayout>
            }
          />
        </Routes>
      </div>
    </div>
  );
}

export default ParentDashboard;
