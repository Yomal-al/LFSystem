import { Navigate, Route, Routes } from "react-router-dom";
import SignUp from "../pages/signup.tsx";
import SignIn from "../pages/login.tsx";


export default function App() {
  return (
      <Routes>
        <Route path="/" element={<Navigate to="/signup" replace />} />
        <Route path="/signup" element={<SignUp />} />
        <Route path="/login" element={<SignIn />} />
        <Route path="*" element={<Navigate to="/signup" replace />} />
      </Routes>
  );
}