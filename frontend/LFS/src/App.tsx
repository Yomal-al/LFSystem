import { Navigate, Route, Routes } from "react-router-dom";
import SignUp from "../src/pages/signup.tsx";
import SignIn from "../src/pages/login.tsx";
import {Home} from "../src/pages/home.tsx";
import {Steps} from "../src/components/steps.tsx";
import AuthenticationPage from "../src/pages/AuthenticationPage.tsx";
import UserDashboard from "../src/pages/UserDashboard.tsx";
import AdminDashboard from "../src/pages/AdminDashboard.tsx";



export default function App() {
  return (
      <Routes>
        <Route path="/" element={<Navigate to="/signup" replace />} />
          <Route element={<AuthenticationPage />}>
              <Route index element={<Navigate to="/home" replace />} />
              <Route path="/login" element={<SignIn />} />
              <Route path="/signup" element={<SignUp />} />
          </Route>
          <Route path="*" element={<Navigate to="/home" replace />} />
        <Route path="/home" element={<AdminDashboard/>} />
        <Route path="/home#how-it-works" element={<Steps/>} />
      </Routes>
  );
}