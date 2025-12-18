import { useParams, useNavigate } from 'react-router-dom';
import { useContext, useEffect, useState } from 'react';
import { UserContext } from '../../contexts/UserContext';
import * as api from '../services/api';

const CourseGrade = () => {
    const { course_id } = useParams();
    const navigate = useNavigate();
    const { logout } = useContext(UserContext);
    const [attendances, setAttendances] = useState([]);
    const [courseUsers, setCourseUsers] = useState([]);
    const [exams, setExams] = useState([]);
    const [course, setCourse] = useState(null);
    const [lessons, setLessons] = useState([]);
    const [submissions, setSubmissions] = useState({});
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [editingPoint, setEditingPoint] = useState(null); // {userId, lessonId, point}

    useEffect(() => {
        const fetchData = async () => {
            try {
                setLoading(true);
                const [attendanceData, usersData, courseData, examsData, lessonsData] = await Promise.all([
                    api.getCourseAttendances(course_id),
                    api.getCourseUsers(course_id),
                    api.getCourse(course_id),
                    api.getCourseExams(course_id),
                    api.getCourseLessons(course_id)
                ]);
                setAttendances(attendanceData.items || []);
                setCourseUsers(usersData.items || []);
                setCourse(courseData);
                setExams(examsData.items || []);
                setLessons(lessonsData.items || []);

                // Fetch submissions for each lesson
                const submissionsMap = {};
                for (const lesson of lessonsData.items || []) {
                    try {
                        const submissionData = await api.getLessonSubmissions(lesson.id);
                        submissionsMap[lesson.id] = submissionData.items || [];
                    } catch (err) {
                        submissionsMap[lesson.id] = [];
                    }
                }
                setSubmissions(submissionsMap);
            } catch (err) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, [course_id]);

    const handleUpdatePoint = async (lessonId, userId, newPoint) => {
        try {
            const submission = getSubmission(lessonId, userId);
            console.log('Updating point:', { lessonId, userId, newPoint, submission });
            
            if (submission) {
                // Update existing submission
                const result = await api.updateSubmission(submission.id, { grade_point: Number(newPoint) });
                console.log('Update result:', result);
            } else {
                // Create new submission
                const result = await api.createLessonSubmission(lessonId, { 
                    user_id: userId, 
                    grade_point: Number(newPoint),
                    content: 'Grade entry'
                });
                console.log('Create result:', result);
            }
            
            // Refresh submissions
            const submissionData = await api.getLessonSubmissions(lessonId);
            console.log('Refreshed submissions:', submissionData);
            setSubmissions(prev => ({
                ...prev,
                [lessonId]: submissionData.items || []
            }));
            setEditingPoint(null);
        } catch (err) {
            console.error('Error updating point:', err);
            alert('Оноо шинэчлэхэд алдаа гарлаа: ' + err.message);
        }
    };

    const getSubmission = (lessonId, userId) => {
        const lessonSubmissions = submissions[lessonId] || [];
        return lessonSubmissions.find(s => s.user_id === userId);
    };

    // Group lessons by type
    const groupLessonsByType = () => {
        const lectureLessons = [];
        const labLessons = [];
        const seminarLessons = [];
        const otherLessons = [];

        lessons.forEach(lesson => {
            const typeName = lesson.type?.name?.toLowerCase() || '';
            if (typeName.includes('лекц') || typeName.includes('lecture')) {
                lectureLessons.push(lesson);
            } else if (typeName.includes('лаб') || typeName.includes('lab')) {
                labLessons.push(lesson);
            } else if (typeName.includes('семинар') || typeName.includes('seminar') || typeName.includes('дасгал')) {
                seminarLessons.push(lesson);
            } else {
                otherLessons.push(lesson);
            }
        });

        return { lectureLessons, labLessons, seminarLessons, otherLessons };
    };

    const { lectureLessons, labLessons, seminarLessons, otherLessons } = groupLessonsByType();

    // Calculate attendance statistics for each user
    const userStats = courseUsers.map(user => {
        const userAttendances = attendances.filter(a => a.user_id === user.user_id);
        const userExams = exams.filter(e => e.user_id === user.user_id);
        const avgGrade = userExams.length > 0 
            ? userExams.reduce((sum, e) => sum + (e.grade_point || 0), 0) / userExams.length 
            : null;
        
        return {
            ...user,
            attendanceCount: userAttendances.length,
            attendances: userAttendances,
            examCount: userExams.length,
            avgGrade: avgGrade
        };
    });

    return (
        <div className="container mx-auto p-6">
            <div className="flex justify-between items-center mb-4">
                <button 
                    onClick={() => navigate(-1)} 
                    className="px-4 py-2 bg-gray-500 text-white rounded hover:bg-gray-600"
                >
                    ← Буцах
                </button>
                <button 
                    onClick={logout} 
                    className="px-4 py-2 bg-red-500 text-white rounded hover:bg-red-600"
                >
                    Гарах
                </button>
            </div>
            <h1 className="text-2xl font-bold mb-6">Хичээлийн журнал</h1>
            {course && <h2 className="text-xl mb-4">{course.name}</h2>}
            
            {loading && <p>Уншиж байна...</p>}
            {error && <p className="text-red-500">Алдаа: {error}</p>}
            
            {!loading && !error && (
                <div className="bg-white rounded-lg shadow overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                            <tr>
                                <th rowSpan="2" className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase sticky left-0 bg-gray-50 z-10">
                                    №
                                </th>
                                <th rowSpan="2" className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase sticky left-12 bg-gray-50 z-10">
                                    Оюутан
                                </th>
                                <th rowSpan="2" className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                                    Ирц
                                </th>
                                {lectureLessons.length > 0 && (
                                    <th colSpan={lectureLessons.length} className="px-3 py-2 text-center text-xs font-medium text-gray-700 uppercase bg-blue-100">
                                        Лекц ({lectureLessons.length})
                                    </th>
                                )}
                                {labLessons.length > 0 && (
                                    <th colSpan={labLessons.length} className="px-3 py-2 text-center text-xs font-medium text-gray-700 uppercase bg-green-100">
                                        Лаб ({labLessons.length})
                                    </th>
                                )}
                                {seminarLessons.length > 0 && (
                                    <th colSpan={seminarLessons.length} className="px-3 py-2 text-center text-xs font-medium text-gray-700 uppercase bg-purple-100">
                                        Семинар ({seminarLessons.length})
                                    </th>
                                )}
                                {otherLessons.length > 0 && (
                                    <th colSpan={otherLessons.length} className="px-3 py-2 text-center text-xs font-medium text-gray-700 uppercase bg-gray-100">
                                        Бусад ({otherLessons.length})
                                    </th>
                                )}
                                <th rowSpan="2" className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase bg-green-100">
                                    Нийт
                                </th>
                            </tr>
                            <tr>
                                {lectureLessons.map((lesson, idx) => (
                                    <th key={lesson.id} className="px-2 py-2 text-center text-xs font-medium text-gray-700 bg-blue-50">
                                        <div className="flex flex-col">
                                            <span className="font-bold">{idx + 1}</span>
                                            <span className="text-xs text-gray-600">/{lesson.point || 0}/</span>
                                        </div>
                                    </th>
                                ))}
                                {labLessons.map((lesson, idx) => (
                                    <th key={lesson.id} className="px-2 py-2 text-center text-xs font-medium text-gray-700 bg-green-50">
                                        <div className="flex flex-col">
                                            <span className="font-bold">{idx + 1}</span>
                                            <span className="text-xs text-gray-600">/{lesson.point || 0}/</span>
                                        </div>
                                    </th>
                                ))}
                                {seminarLessons.map((lesson, idx) => (
                                    <th key={lesson.id} className="px-2 py-2 text-center text-xs font-medium text-gray-700 bg-purple-50">
                                        <div className="flex flex-col">
                                            <span className="font-bold">{idx + 1}</span>
                                            <span className="text-xs text-gray-600">/{lesson.point || 0}/</span>
                                        </div>
                                    </th>
                                ))}
                                {otherLessons.map((lesson, idx) => (
                                    <th key={lesson.id} className="px-2 py-2 text-center text-xs font-medium text-gray-700 bg-gray-50">
                                        <div className="flex flex-col">
                                            <span className="font-bold">{idx + 1}</span>
                                            <span className="text-xs text-gray-600">/{lesson.point || 0}/</span>
                                        </div>
                                    </th>
                                ))}
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                            {courseUsers.length === 0 ? (
                                <tr>
                                    <td colSpan={lessons.length + 4} className="p-4 text-center text-gray-500">
                                        Одоогоор оюутан байхгүй байна
                                    </td>
                                </tr>
                            ) : (
                                courseUsers.map((user, index) => {
                                    const userAttendances = attendances.filter(a => a.user_id === user.user_id);
                                    const allLessons = [...lectureLessons, ...labLessons, ...seminarLessons, ...otherLessons];
                                    
                                    return (
                                        <tr key={user.user_id} className="hover:bg-gray-50">
                                            <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-900 sticky left-0 bg-white z-10">
                                                {index + 1}
                                            </td>
                                            <td className="px-4 py-4 whitespace-nowrap sticky left-12 bg-white z-10">
                                                <div className="text-sm font-medium text-gray-900">
                                                    {user['{}user'] || `User ${user.user_id}`}
                                                </div>
                                                <div className="text-xs text-gray-500">
                                                    {user['{}role'] || 'N/A'}
                                                </div>
                                            </td>
                                            <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-900">
                                                {userAttendances.length}
                                            </td>
                                            {lectureLessons.map(lesson => {
                                                const submission = getSubmission(lesson.id, user.user_id);
                                                const isEditing = editingPoint?.userId === user.user_id && editingPoint?.lessonId === lesson.id;
                                                
                                                return (
                                                    <td key={lesson.id} className="px-2 py-4 text-center bg-blue-50">
                                                        {isEditing ? (
                                                            <div className="flex items-center justify-center gap-1">
                                                                <input
                                                                    type="number"
                                                                    value={editingPoint.point}
                                                                    onChange={(e) => setEditingPoint({...editingPoint, point: e.target.value})}
                                                                    className="w-14 px-1 py-1 border rounded text-xs"
                                                                    autoFocus
                                                                />
                                                                <button
                                                                    onClick={() => handleUpdatePoint(lesson.id, user.user_id, editingPoint.point)}
                                                                    className="px-1 py-1 bg-green-500 text-white rounded text-xs hover:bg-green-600"
                                                                >
                                                                    ✓
                                                                </button>
                                                                <button
                                                                    onClick={() => setEditingPoint(null)}
                                                                    className="px-1 py-1 bg-gray-500 text-white rounded text-xs hover:bg-gray-600"
                                                                >
                                                                    ✕
                                                                </button>
                                                            </div>
                                                        ) : (
                                                            <span 
                                                                className="cursor-pointer hover:bg-blue-200 px-2 py-1 rounded inline-block min-w-[30px]"
                                                                onClick={() => setEditingPoint({
                                                                    userId: user.user_id,
                                                                    lessonId: lesson.id,
                                                                    point: submission?.grade_point || 0
                                                                })}
                                                                title="Оноо оруулах"
                                                            >
                                                                {submission?.grade_point || '-'}
                                                            </span>
                                                        )}
                                                    </td>
                                                );
                                            })}
                                            {labLessons.map(lesson => {
                                                const submission = getSubmission(lesson.id, user.user_id);
                                                const isEditing = editingPoint?.userId === user.user_id && editingPoint?.lessonId === lesson.id;
                                                
                                                return (
                                                    <td key={lesson.id} className="px-2 py-4 text-center bg-green-50">
                                                        {isEditing ? (
                                                            <div className="flex items-center justify-center gap-1">
                                                                <input
                                                                    type="number"
                                                                    value={editingPoint.point}
                                                                    onChange={(e) => setEditingPoint({...editingPoint, point: e.target.value})}
                                                                    className="w-14 px-1 py-1 border rounded text-xs"
                                                                    autoFocus
                                                                />
                                                                <button
                                                                    onClick={() => handleUpdatePoint(lesson.id, user.user_id, editingPoint.point)}
                                                                    className="px-1 py-1 bg-green-500 text-white rounded text-xs hover:bg-green-600"
                                                                >
                                                                    ✓
                                                                </button>
                                                                <button
                                                                    onClick={() => setEditingPoint(null)}
                                                                    className="px-1 py-1 bg-gray-500 text-white rounded text-xs hover:bg-gray-600"
                                                                >
                                                                    ✕
                                                                </button>
                                                            </div>
                                                        ) : (
                                                            <span 
                                                                className="cursor-pointer hover:bg-green-200 px-2 py-1 rounded inline-block min-w-[30px]"
                                                                onClick={() => setEditingPoint({
                                                                    userId: user.user_id,
                                                                    lessonId: lesson.id,
                                                                    point: submission?.grade_point || 0
                                                                })}
                                                                title="Оноо оруулах"
                                                            >
                                                                {submission?.grade_point || '-'}
                                                            </span>
                                                        )}
                                                    </td>
                                                );
                                            })}
                                            {seminarLessons.map(lesson => {
                                                const submission = getSubmission(lesson.id, user.user_id);
                                                const isEditing = editingPoint?.userId === user.user_id && editingPoint?.lessonId === lesson.id;
                                                
                                                return (
                                                    <td key={lesson.id} className="px-2 py-4 text-center bg-purple-50">
                                                        {isEditing ? (
                                                            <div className="flex items-center justify-center gap-1">
                                                                <input
                                                                    type="number"
                                                                    value={editingPoint.point}
                                                                    onChange={(e) => setEditingPoint({...editingPoint, point: e.target.value})}
                                                                    className="w-14 px-1 py-1 border rounded text-xs"
                                                                    autoFocus
                                                                />
                                                                <button
                                                                    onClick={() => handleUpdatePoint(lesson.id, user.user_id, editingPoint.point)}
                                                                    className="px-1 py-1 bg-green-500 text-white rounded text-xs hover:bg-green-600"
                                                                >
                                                                    ✓
                                                                </button>
                                                                <button
                                                                    onClick={() => setEditingPoint(null)}
                                                                    className="px-1 py-1 bg-gray-500 text-white rounded text-xs hover:bg-gray-600"
                                                                >
                                                                    ✕
                                                                </button>
                                                            </div>
                                                        ) : (
                                                            <span 
                                                                className="cursor-pointer hover:bg-purple-200 px-2 py-1 rounded inline-block min-w-[30px]"
                                                                onClick={() => setEditingPoint({
                                                                    userId: user.user_id,
                                                                    lessonId: lesson.id,
                                                                    point: submission?.grade_point || 0
                                                                })}
                                                                title="Оноо оруулах"
                                                            >
                                                                {submission?.grade_point || '-'}
                                                            </span>
                                                        )}
                                                    </td>
                                                );
                                            })}
                                            {otherLessons.map(lesson => {
                                                const submission = getSubmission(lesson.id, user.user_id);
                                                const isEditing = editingPoint?.userId === user.user_id && editingPoint?.lessonId === lesson.id;
                                                
                                                return (
                                                    <td key={lesson.id} className="px-2 py-4 text-center">
                                                        {isEditing ? (
                                                            <div className="flex items-center justify-center gap-1">
                                                                <input
                                                                    type="number"
                                                                    value={editingPoint.point}
                                                                    onChange={(e) => setEditingPoint({...editingPoint, point: e.target.value})}
                                                                    className="w-14 px-1 py-1 border rounded text-xs"
                                                                    autoFocus
                                                                />
                                                                <button
                                                                    onClick={() => handleUpdatePoint(lesson.id, user.user_id, editingPoint.point)}
                                                                    className="px-1 py-1 bg-green-500 text-white rounded text-xs hover:bg-green-600"
                                                                >
                                                                    ✓
                                                                </button>
                                                                <button
                                                                    onClick={() => setEditingPoint(null)}
                                                                    className="px-1 py-1 bg-gray-500 text-white rounded text-xs hover:bg-gray-600"
                                                                >
                                                                    ✕
                                                                </button>
                                                            </div>
                                                        ) : (
                                                            <span 
                                                                className="cursor-pointer hover:bg-gray-200 px-2 py-1 rounded inline-block min-w-[30px]"
                                                                onClick={() => setEditingPoint({
                                                                    userId: user.user_id,
                                                                    lessonId: lesson.id,
                                                                    point: submission?.grade_point || 0
                                                                })}
                                                                title="Оноо оруулах"
                                                            >
                                                                {submission?.grade_point || '-'}
                                                            </span>
                                                        )}
                                                    </td>
                                                );
                                            })}
                                            <td className="px-4 py-4 text-center bg-green-50">
                                                <span className="font-bold text-green-700">
                                                    {allLessons.reduce((total, lesson) => {
                                                        const submission = getSubmission(lesson.id, user.user_id);
                                                        return total + (submission?.grade_point || 0);
                                                    }, 0)}
                                                </span>
                                            </td>
                                        </tr>
                                    );
                                })
                            )}
                        </tbody>
                    </table>
                    
                    {/* Lesson Legend */}
                    <div className="p-4 bg-gray-50 border-t">
                        <h4 className="text-sm font-semibold mb-3">Хичээлүүд:</h4>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                            {lectureLessons.length > 0 && (
                                <div>
                                    <h5 className="font-semibold text-blue-700 text-xs mb-2">Лекц</h5>
                                    <div className="space-y-1">
                                        {lectureLessons.map((lesson, idx) => (
                                            <div key={lesson.id} className="flex items-center gap-2 text-xs">
                                                <span className="font-bold text-blue-600">{idx + 1}.</span>
                                                <span className="text-gray-700">{lesson.name}</span>
                                                <span className="text-gray-500">({lesson.point || 0})</span>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}
                            {labLessons.length > 0 && (
                                <div>
                                    <h5 className="font-semibold text-green-700 text-xs mb-2">Лаб</h5>
                                    <div className="space-y-1">
                                        {labLessons.map((lesson, idx) => (
                                            <div key={lesson.id} className="flex items-center gap-2 text-xs">
                                                <span className="font-bold text-green-600">{idx + 1}.</span>
                                                <span className="text-gray-700">{lesson.name}</span>
                                                <span className="text-gray-500">({lesson.point || 0})</span>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}
                            {seminarLessons.length > 0 && (
                                <div>
                                    <h5 className="font-semibold text-purple-700 text-xs mb-2">Семинар</h5>
                                    <div className="space-y-1">
                                        {seminarLessons.map((lesson, idx) => (
                                            <div key={lesson.id} className="flex items-center gap-2 text-xs">
                                                <span className="font-bold text-purple-600">{idx + 1}.</span>
                                                <span className="text-gray-700">{lesson.name}</span>
                                                <span className="text-gray-500">({lesson.point || 0})</span>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}
                            {otherLessons.length > 0 && (
                                <div>
                                    <h5 className="font-semibold text-gray-700 text-xs mb-2">Бусад</h5>
                                    <div className="space-y-1">
                                        {otherLessons.map((lesson, idx) => (
                                            <div key={lesson.id} className="flex items-center gap-2 text-xs">
                                                <span className="font-bold text-gray-600">{idx + 1}.</span>
                                                <span className="text-gray-700">{lesson.name}</span>
                                                <span className="text-gray-500">({lesson.point || 0})</span>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default CourseGrade;
