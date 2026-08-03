import { BrowserRouter, Route, Routes } from "react-router-dom";
import { AuthProvider } from "@/lib/auth";
import { AppShell } from "@/components/layout/AppShell";
import { ProtectedRoute } from "@/components/layout/ProtectedRoute";
import { Home } from "@/pages/Home";
import { About } from "@/pages/About";
import { Courses } from "@/pages/Courses";
import { CourseDetail } from "@/pages/CourseDetail";
import { Admissions } from "@/pages/Admissions";
import { Contact } from "@/pages/Contact";
import { Register } from "@/pages/Register";
import { PortalLogin } from "@/pages/PortalLogin";
import { Dashboard } from "@/pages/Dashboard";
import { Curriculum } from "@/pages/Curriculum";
import { AttendanceSheet } from "@/pages/AttendanceSheet";
import { YearInfo } from "@/pages/YearInfo";

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route element={<AppShell />}>
            <Route index element={<Home />} />
            <Route path="about" element={<About />} />
            <Route path="courses" element={<Courses />} />
            <Route path="courses/:slug" element={<CourseDetail />} />
            <Route path="admissions" element={<Admissions />} />
            <Route path="contact" element={<Contact />} />
            <Route path="register" element={<Register />} />
            <Route path="portal" element={<PortalLogin />} />
            <Route element={<ProtectedRoute />}>
              <Route path="dashboard" element={<Dashboard />} />
              <Route path="course-details" element={<Curriculum />} />
              <Route path="attendance-sheet" element={<AttendanceSheet />} />
              <Route path="year-info" element={<YearInfo />} />
            </Route>
          </Route>
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}
