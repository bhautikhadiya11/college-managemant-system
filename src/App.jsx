import { lazy, Suspense } from "react";
import ScrollToTop from "./components/ScrollToTop.js";
import { Routes, Route, useLocation } from "react-router-dom";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import PageLoader from "./components/PageLoader";

const Gallery = lazy(() => import("./pages/Gallery"));
const About = lazy(() => import("./pages/About"));
const SignIn = lazy(() => import("./pages/SignIn"));
const ContactPage = lazy(() => import("./pages/ContactPage"));
const DashBoard = lazy(() => import("./pages/DashBoard"));
const ForgotPassword = lazy(() => import("./pages/ForgotPassword"));
const ResetPassword = lazy(() => import("./pages/ResetPassword"));
const VerifyOTP = lazy(() => import("./pages/VerifyOTP"));
const ChangePassword = lazy(() => import("./components/ChangePassword"));

const BBA = lazy(() => import("./components/Departments/management/BBA"));
const MBA = lazy(() => import("./components/Departments/management/MBA"));
const BCOM = lazy(() => import("./components/Departments/commerce/B.com"));
const MCOM = lazy(() => import("./components/Departments/commerce/M.com"));
const BCA = lazy(() => import("./components/Departments/computerapplication/BCA"));
const MCA = lazy(() => import("./components/Departments/computerapplication/MCA"));
const Placement = lazy(() => import("./pages/Placement"));
const Sports = lazy(() => import("./pages/Sports"));

const StudentLayout = lazy(() => import("./pages/student/StudentLayout.jsx"));
const StudentHome = lazy(() => import("./pages/student/StudentHome.jsx"));
const StudentAttendance = lazy(() => import("./pages/student/StudentAttendance.jsx"));
const StudentSyllabus = lazy(() => import("./pages/student/StudentSyllabus.jsx"));
const Notifications = lazy(() => import("./pages/student/Notifications.jsx"));
const StudentGallery = lazy(() => import("./pages/student/StudentGallery.jsx"));
const StudentAssignment = lazy(() => import("./pages/student/StudentAssignment.jsx"));
const Fees = lazy(() => import("./pages/student/Fees.jsx"));

const ProfessorLayout = lazy(() => import("./pages/professor/ProfessorLayout.jsx"));
const ProfessorHome = lazy(() => import("./pages/professor/ProfessorHome.jsx"));
const Attendance = lazy(() => import("./pages/professor/Attendance.jsx"));
const Syllabus = lazy(() => import("./pages/professor/Syllabus.jsx"));
const Assignment = lazy(() => import("./pages/professor/Assignment.jsx"));

function App() {
  const location = useLocation();

  const hideLayout =
    location.pathname === "/signin" ||
    location.pathname === "/forgot-password" ||
    location.pathname === "/reset-password" ||
    location.pathname === "/verify-otp" ||
    location.pathname.startsWith("/student") ||
    location.pathname.startsWith("/professor");

  return (
    <div className="flex flex-col min-h-screen">
      {!hideLayout && <Navbar />}

      <main className="grow bg-gray-50">
        <Suspense fallback={<PageLoader text="Loading..." />}>
          <Routes>
            <Route path="/" element={<DashBoard />} />
            <Route path="/gallery" element={<Gallery />} />
            <Route path="/about" element={<About />} />
            <Route path="/contact" element={<ContactPage />} />
            <Route path="/signin" element={<SignIn />} />

            <Route path="/Student-corner/sports" element={<Sports />} />
            <Route path="/Student-corner/placement" element={<Placement />} />

            {/* Auth Flow */}
            <Route path="/forgot-password" element={<ForgotPassword />} />
            <Route path="/reset-password" element={<ResetPassword />} />
            <Route path="/verify-otp" element={<VerifyOTP />} />
            <Route path="/Departments/management/bba" element={<BBA />} />
            <Route path="/Departments/management/mba" element={<MBA />} />
            <Route path="/Departments/commerce/bcom" element={<BCOM />} />
            <Route path="/Departments/commerce/mcom" element={<MCOM />} />
            <Route path="/Departments/computer-application/bca" element={<BCA />} />
            <Route path="/Departments/computer-application/mca" element={<MCA />} />

            {/* ================= STUDENT DASHBOARD ================= */}
            <Route path="/student" element={<StudentLayout />}>
              <Route index element={<StudentHome />} />
              <Route path="attendance" element={<StudentAttendance />} />
              <Route path="change-password" element={<ChangePassword />} />
              <Route path="syllabus" element={<StudentSyllabus />} />
              <Route path="notifications" element={<Notifications />} />
              <Route path="gallery" element={<StudentGallery />} />
              <Route path="assignments" element={<StudentAssignment />} />
              <Route path="fees" element={<Fees />} />
            </Route>

            {/* ================= PROFESSOR DASHBOARD ================= */}
            <Route path="/professor" element={<ProfessorLayout />}>
              <Route index element={<ProfessorHome />} />
              <Route path="attendance" element={<Attendance />} />
              <Route path="syllabus" element={<Syllabus />} />
              <Route path="assignments" element={<Assignment />} />
              <Route path="change-password" element={<ChangePassword />} />
            </Route>
          </Routes>
        </Suspense>

        <ScrollToTop />
      </main>

      {!hideLayout && <Footer />}
    </div>
  );
}

export default App;
