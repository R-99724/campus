import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Home from "@/pages/Home";
import Xuexitong from "@/pages/Xuexitong";
import Review from "@/pages/Review";
import CodeAssistant from "@/pages/CodeAssistant";
import UserProfile from "@/pages/UserProfile";
import SignIn from "@/pages/SignIn";
import SignUp from "@/pages/SignUp";

export default function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/xuexitong" element={<Xuexitong />} />
        <Route path="/review" element={<Review />} />
        <Route path="/code-assistant" element={<CodeAssistant />} />
        <Route path="/user/profile" element={<UserProfile />} />
        <Route path="/sign-in" element={<SignIn />} />
        <Route path="/sign-up" element={<SignUp />} />
        {/* 保持兼容旧路由 */}
        <Route path="/login" element={<SignIn />} />
        <Route path="/register" element={<SignUp />} />
      </Routes>
    </Router>
  );
}
