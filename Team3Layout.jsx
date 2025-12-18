import React from 'react';
import { Routes, Route, Link, useLocation } from 'react-router-dom';
import CourseGrade from './pages/CourseGrade';
import MyGrades from './pages/MyGrades';

// *** FIX 1: Corrected typo and added extension to resolve import ***
import GradeDetails from './pages/gradesdetail.jsx'; 

import CourseAttendances from './pages/CourseAttendances'; 
import LessonAttendance from './pages/LessonAttendance';
import LessonAttendanceRequests from './pages/LessonAttendanceRequests';
import LessonTypeAttendance from './pages/LessonTypeAttendance';
import Dashboard from './pages/Dashboard';

const Team3Layout = () => {
    const location = useLocation();
    
    // Show navigation only if not on dashboard
    const showNav = location.pathname !== '/team3' && location.pathname !== '/team3/';
    
    return (
        <div className="min-h-screen bg-gray-50">
            {showNav && (
                <nav className="bg-white shadow-sm mb-6">
                    <div className="container mx-auto px-6 py-4">
                        <div className="flex gap-4 flex-wrap items-center">
                            <Link 
                                to="/team3" 
                                className="px-4 py-2 bg-gray-500 text-white rounded hover:bg-gray-600"
                            >
                                ← Буцах
                            </Link>
                        </div>
                    </div>
                </nav>
            )}
            
            <Routes>
                {/* Default index page - Dashboard */}
                <Route index element={<Dashboard />} />
                
                {/* Main grades list page */}
                <Route path="grade" element={<MyGrades />} />
                
                {/* DYNAMIC ROUTE: The course code is accessed via :course_id */}
                <Route path="grade/:course_id" element={<GradeDetails />} />
                
                {/* Ирц бүртгэлийн хуудсууд */}
                <Route path="course/:course_id/attendances" element={<CourseAttendances />} />
                <Route path="course/:course_id/attendances/:lesson_id" element={<LessonAttendance />} />
                <Route path="course/:course_id/attendances/:lesson_id/requests" element={<LessonAttendanceRequests />} />
                
                {/* Төрлөөр ирц бүртгэх хуудас */}
                <Route path="course/:course_id/attendances-by-type" element={<LessonTypeAttendance />} />
            </Routes>
        </div>
    );
};

export default Team3Layout;