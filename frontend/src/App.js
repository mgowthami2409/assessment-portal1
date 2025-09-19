import React from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
// import Navbar from "./components/Navbar";
import HomePage from "./pages/HomePage";
import BehavioralAssessmentForm from "./pages/BehavioralAssessmentForm";
import InterviewAssessmentForm from "./pages/InterviewAssessmentForm";

export default function App() {
  return (
    <Router>
      {/* <Navbar /> */}
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/behavioral-assessment" element={<BehavioralAssessmentForm />} />
        <Route path="/interview-assessment" element={<InterviewAssessmentForm />} />
      </Routes>
    </Router>
  );
}
