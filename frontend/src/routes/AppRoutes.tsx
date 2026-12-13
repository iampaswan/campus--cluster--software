import PublicRoute from "./PublicRoutes";
import ProtectedRoute from "./ProtectedRoutes";

import { Routes, Route, Navigate } from "react-router-dom";
import MainLayout from "../layouts/main.layout/MainLayout";
import Dashboard from "../pages/dashboard.pages/Dashboard";
import LandingPage from "../components/authentication/landingPage";
import AuthPage from "../components/authentication/authPage";
import OAuthSuccess from "../components/pages/Oauth";
import Users from "../pages/auth.pages/users.page";


import ExploreCourses from "../pages/course.pages/ExploreCourses";
import CourseMainPage from "../pages/course.pages/CourseMainPage";
import CreateCourseForm from "../pages/course.pages/CreateCourseForm";
import MyCourseDetails from "../pages/course.pages/MyCourseDetails";

import MyCampus from "../pages/campus.pages/MyCampus";
import ExploreCampuses from "../pages/campus.pages/ExploreCampus";
import ManageMyCampus from "../pages/campus.pages/MyCampusManagement/ManageMyCampus";

import SettingsMainPage from "../pages/settings/SettingsMainPage";

export default function AppRoutes() {
  return (
    <Routes>

      < Route path="/" element={<LandingPage />} />

      <Route element={<PublicRoute />}>
        <Route path="/login" element={<AuthPage />} />
        <Route path="/register" element={<AuthPage />} />
      </Route>

      <Route element={<ProtectedRoute />}>
        <Route element={<MainLayout />}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/users" element={<Users />} />

          <Route path="/explore-course" element={<ExploreCourses />} />
          <Route path="/my-courses" element={<CourseMainPage />} />
          <Route path="/courses/create" element={<CreateCourseForm />} />
          <Route path="/my-course/:id" element={<MyCourseDetails />} />

          <Route path="/explore-campus" element={<ExploreCampuses />} />
          <Route path="/my-campus" element={<MyCampus />} />
          <Route path="/campus-management" element={<ManageMyCampus />} />

          <Route path="/settings" element={<SettingsMainPage />} />

        </Route>
      </Route>

      <Route path="/oauth-success" element={<OAuthSuccess />} />
      <Route path="*" element={<Navigate to="/login" />} />

    </Routes>
  );
}
