import { Navigate, Route, Routes } from "react-router-dom";
import SignUp from "../src/pages/signup.tsx";
import SignIn from "../src/pages/login.tsx";
import {Home} from "../src/pages/home.tsx";
import {Steps} from "../src/components/steps.tsx";
import AuthenticationPage from "../src/pages/AuthenticationPage.tsx";



export default function App() {
  return (
      <Routes>
        <Route path="/" element={<Navigate to="/signup" replace />} />
          <Route element={<AuthenticationPage />}>
              <Route index element={<Navigate to="/signup" replace />} />
              <Route path="/login" element={<SignIn />} />
              <Route path="/signup" element={<SignUp />} />
          </Route>
          <Route path="*" element={<Navigate to="/signup" replace />} />
        <Route path="/home" element={<Home/>} />
        <Route path="/home#how-it-works" element={<Steps/>} />
      </Routes>
  );
}