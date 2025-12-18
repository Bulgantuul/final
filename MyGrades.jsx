import { useNavigate } from 'react-router-dom';
import { useContext, useEffect, useState, useMemo, useCallback } from 'react';
import { UserContext } from '../../contexts/UserContext';
// Assuming the utility and API functions are available at these paths
import { fetchData } from '../../utils/fetchData'; 
import * as api from '../services/api'; 
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
    faBook,
    faChalkboardTeacher,
    faTasks,
    faStar,
    faPrint,
} from "@fortawesome/free-solid-svg-icons";

// =================================================================
// 1. CONSTANTS AND CSS STYLES
// =================================================================

// --- CSS Variables for Better Maintenance (No change) ---
const colors = {
    primary: '#3498db',
    secondary: '#2c3e50',
    headerBg: '#34495e',
    backgroundLight: '#f9f9f9',
    backgroundGpa: '#ecf0f1',
    border: '#eee',
    success: '#2ecc71',
    successText: '#155724',
    warning: '#fcf8e3',
    warningText: '#8a6d3b',
    danger: '#e99a9a',
    dangerText: '#a94442',
};

// --- Custom CSS: (No change - kept outside for component clarity) ---
const localDashboardCSS = `
/* CSS VARS */
:root {
    --primary-color: ${colors.primary};
    --secondary-color: ${colors.secondary};
    --header-bg: ${colors.headerBg};
    --border-color: ${colors.border};
    --gpa-bg: ${colors.backgroundGpa};
    --success-bg: #d4edda;
    --success-text: ${colors.successText};
    --success-border: #c3e6cb;
}

/* ---------------------------------
SECTION 1: DASHBOARD LAYOUT & STATS
--------------------------------- */
.page-title {
    font-size: 1.5rem;
    font-weight: bold;
    margin: 0;
    color: var(--secondary-color);
    margin-bottom: 20px;
}
.stats-grid {
    display: flex;
    flex-wrap: wrap;
    gap: 20px;
    margin-bottom: 40px;
    justify-content: space-between;
}
.stat-card {
    background: white;
    padding: 20px;
    border-radius: 10px;
    box-shadow: 0 4px 8px rgba(0,0,0,0.1);
    border-left: 5px solid var(--primary-color);
    flex-grow: 1;
    min-width: 200px;
    text-align: center;
}
.stat-header {
    font-size: 14px;
    color: #666;
    margin-bottom: 10px;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    font-weight: 500;
}
.stat-header-icon {
    color: var(--primary-color);
    font-size: 16px;
}
.stat-value {
    font-size: 32px;
    font-weight: bold;
    color: var(--secondary-color);
}

/* ---------------------------------
SECTION 2: TABLE & CARD STYLES (SHARED)
--------------------------------- */
.chart-card {
    background: white;
    border-radius: 15px;
    box-shadow: 0 4px 10px rgba(0,0,0,0.1);
    overflow-x: auto; /* Added for responsiveness */
    margin-bottom: 30px;
    border: 1px solid var(--border-color);
}
.season-header {
    background: var(--header-bg);
    padding: 12px 18px;
    font-size: 16px;
    font-weight: bold;
    color: white;
    border-bottom: 1px solid var(--border-color);
}
/* Table and Row Styling */
table {
    width: 100%;
    min-width: 900px; /* Ensures columns don't compress too much */
    border-collapse: collapse;
    background: white;
}
th, td {
    border: 1px solid var(--border-color);
    padding: 0.75rem;
    text-align: center;
}
th {
    background: var(--header-bg);
    color: white;
    font-weight: 600;
}
.even-row {
    background-color: ${colors.backgroundLight};
}
.odd-row {
    background-color: white;
}
.course-link {
    cursor: pointer;
    color: var(--secondary-color);
    text-decoration: none;
    font-weight: 600;
    transition: color 0.1s;
}
.course-link:hover {
    color: var(--primary-color);
}
.grade-letter {
    font-weight: bold;
    color: var(--primary-color);
    background-color: var(--gpa-bg);
    padding: 2px 6px;
    border-radius: 4px;
    display: inline-block;
    min-width: 30px;
    font-size: 12px;
}
.status-badge { /* Not used in this component, but kept for context */
    display: inline-block;
    padding: 4px 8px;
    border-radius: 12px;
    font-size: 11px;
    font-weight: 600;
    text-transform: uppercase;
    border: 1px solid;
}
.status-ok { /* Not used in this component, but kept for context */
    background-color: var(--success-bg);
    color: var(--success-text);
    border-color: var(--success-border);
}

/* ---------------------------------
SECTION 3: DASHBOARD-SPECIFIC
--------------------------------- */
.gpa-summary {
    display: flex;
    justify-content: flex-end;
    padding: 0;
    margin-right: 0;
    background: var(--gpa-bg);
    border-top: 1px solid var(--border-color);
    font-size: 14px;
    font-weight: 500;
    width: 100%;
}

.gpa-summary-credit, .gpa-summary-gpa {
    background-color: var(--gpa-bg);
    height: 100%;
    box-sizing: border-box;
    padding: 10px 10px;
    display: flex;
    justify-content: flex-start;
    gap: 5px;
    align-items: center;
    flex-grow: 0;
    flex-shrink: 0;
}

.gpa-summary-credit {
    border-right: 1px solid var(--border-color);
}

/* Print section */
.print-section {
    background: white;
    padding: 15px 20px;
    border-radius: 15px;
    box-shadow: 0 4px 5px rgba(0,0,0,0.1);
    margin-top: 30px;
    border: 1px solid var(--border-color);
    max-width: 600px;
    width: 100%;
    margin-right: auto;
    margin-left: 0;
}
.print-title {
    font-size: 16px;
    font-weight: bold;
    margin-bottom: 10px;
}
.print-options {
    display: flex;
    gap: 20px;
    margin-bottom: 15px;
    align-items: center;
}
.radio-label {
    display: block;
    position: relative;
    padding-left: 25px;
    cursor: pointer;
    font-size: 14px;
    user-select: none;
}
.radio-input {
    position: absolute;
    opacity: 0;
    cursor: pointer;
}
.checkmark {
    position: absolute;
    top: 2px;
    left: 0;
    height: 16px;
    width: 16px;
    background-color: var(--border-color);
    border: 1px solid #ccc;
    border-radius: 50%;
}
.checkmark.checked {
    background-color: var(--primary-color);
    border: 1px solid #2980b9;
}
.btn.print-btn {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    background-color: ${colors.success};
    color: white;
    padding: 8px 15px;
    border-radius: 6px;
    font-weight: 600;
    cursor: pointer;
    transition: background-color 0.2s;
    border: none;
}
.btn.print-btn:hover {
    background-color: #27ae60;
}
`;

// =================================================================
// 2. UTILITY FUNCTIONS (Grade Calculation)
// =================================================================

/**
 * Converts a percentage average grade to a simplified letter equivalent for display.
 * @param {number | null} avgGrade 
 * @returns {string}
 */
const getLetterFromGrade = (avgGrade) => {
    if (avgGrade === null) return '-';
    if (avgGrade >= 90) return 'A';
    if (avgGrade >= 85) return 'A-';
    if (avgGrade >= 80) return 'B+';
    if (avgGrade >= 75) return 'B';
    if (avgGrade >= 70) return 'B-';
    if (avgGrade >= 65) return 'C+';
    if (avgGrade >= 60) return 'C';
    if (avgGrade >= 55) return 'C-';
    if (avgGrade >= 50) return 'D';
    return 'F';
};

/**
 * Converts a percentage average grade to a simplified 4.0 scale Quality Point value.
 * @param {number | null} avgGrade 
 * @returns {number | string}
 */
const getQualityPoint = (avgGrade) => {
    if (avgGrade === null) return '-';
    // Use the original simplified calculation: avgGrade / 25
    const qp = avgGrade / 25; 
    return qp.toFixed(2); 
};


// =================================================================
// 3. SUB-COMPONENTS
// =================================================================

const GradeCell = ({ children, isSecondColumn }) => {
    // Aligns Course Name left
    return (
        <td style={{ textAlign: isSecondColumn ? "left" : "center" }}>
            {children}
        </td>
    );
};

// Simplified GradeRow to display attendance and average grade
const GradeRow = ({ course, data, index, onCourseSelect }) => {
    const isEven = index % 2 === 1;
    
    // Ensure data exists before accessing its properties
    if (!data) return null;

    // Calculate metrics
    const totalLessons = data.totalLessons || 0;
    const myAttendances = data.myAttendances || 0;
    const avgGrade = data.avgGrade !== null ? data.avgGrade : null;
    
    const percentage = totalLessons > 0 ? Math.round((myAttendances / totalLessons) * 100) : 0;
    const letter = getLetterFromGrade(avgGrade);
    const qualityPoint = getQualityPoint(avgGrade);

    const handleDetailClick = () => onCourseSelect(course.id);

    // Conditional text color based on attendance percentage 
    // NOTE: Tailwind classes are used here: text-green-600, text-yellow-600, text-red-600
    const attendanceColorClass = percentage >= 80 ? 'text-green-600' : percentage >= 50 ? 'text-yellow-600' : 'text-red-600';

    return (
        <tr className={isEven ? "even-row" : "odd-row"}>
            {/* Column 1: Index */}
            <GradeCell>{index + 1}</GradeCell>

            {/* Column 2: Course Name (aligned left) */}
            <GradeCell isSecondColumn={true}>
                <div onClick={handleDetailClick} className="course-link">
                    {course.name}
                </div>
            </GradeCell>

            {/* Column 3: Credits */}
            <GradeCell>{course.credits || 3} кр</GradeCell>

            {/* Column 4: Attendance (My/Total) */}
            <GradeCell>{myAttendances} / {totalLessons}</GradeCell>

            {/* Column 5: Attendance % */}
            <GradeCell>
                <span className={`font-semibold ${attendanceColorClass}`}>
                    {percentage}%
                </span>
            </GradeCell>

            {/* Column 6: Total/Avg Grade % */}
            <GradeCell>
                {avgGrade !== null ? avgGrade.toFixed(1) : <span className="text-gray-400">-</span>} %
            </GradeCell>

            {/* Column 7: Letter Grade */}
            <GradeCell>
                <span className="grade-letter">{letter}</span>
            </GradeCell>

            {/* Column 8: Quality Point */}
            <GradeCell>{qualityPoint}</GradeCell>

            {/* Column 9-10: Teacher Info */}
            <GradeCell>{course.teacherCode || 'N/A'}</GradeCell>
            <GradeCell>{course.teacherName || 'N/A'}</GradeCell>
        </tr>
    );
};

// GradesCard component adapted to use your fetched data structure
const GradesCard = ({ title, courses, courseData, onCourseSelect }) => {
    // Memoize the summary calculation for performance
    const { totalCredits, gpa, relevantCourses } = useMemo(() => {
        // Filter courses to only include those that have corresponding data fetched
        const filteredCourses = courses.filter(course => courseData[course.id]);
        
        let calculatedTotalCredits = 0;
        let qualityPointsSum = 0;
        
        filteredCourses.forEach((course) => {
            const data = courseData[course.id];
            const credits = course.credits || 3;

            // 1. Calculate Total Credits (only for courses with data)
            calculatedTotalCredits += credits;
            
            // 2. Calculate Sum of Quality Points
            if (data && data.avgGrade !== null) {
                // Use the Qp * Credits formula
                const courseQP = (data.avgGrade / 25) * credits; 
                qualityPointsSum += courseQP;
            }
            // NOTE: Courses with a null avgGrade (no exams/grades) do NOT contribute to qualityPointsSum
        });

        // 3. Calculate GPA
        const calculatedGpa = calculatedTotalCredits > 0 ? qualityPointsSum / calculatedTotalCredits : 0;
        
        return { 
            totalCredits: calculatedTotalCredits, 
            gpa: calculatedGpa, 
            relevantCourses: filteredCourses 
        };
    }, [courses, courseData]);

    return (
        <div className="chart-card">
            <div className="season-header">{title}</div>
            <div className="table-wrapper">
                <table>
                    <thead>
                        <tr>
                            <th style={{ width: "5%" }}>№</th>
                            <th style={{ width: "20%", textAlign: "left" }}>Хичээлийн нэр</th>
                            <th style={{ width: "7%" }}>Кредит</th>
                            <th style={{ width: "10%" }}>Ирц (Х/Нийт)</th>
                            <th style={{ width: "10%" }}>Ирц %</th>
                            <th style={{ width: "10%" }}>Дүн %</th>
                            <th style={{ width: "8%" }}>Үс. Үнэлгээ</th>
                            <th style={{ width: "10%" }}>Чан. Оноо</th>
                            <th style={{ width: "10%" }}>Багш. код</th>
                            <th style={{ width: "10%" }}>Багшийн нэр</th>
                        </tr>
                    </thead>
                    <tbody>
                        {relevantCourses.length === 0 ? (
                            <tr>
                                <td colSpan="10" style={{ textAlign: 'center', padding: '15px', color: '#777' }}>
                                    Одоогоор энэ улирлын хичээл байхгүй байна
                                </td>
                            </tr>
                        ) : (
                            relevantCourses.map((course, index) => (
                                <GradeRow
                                    key={course.id}
                                    course={course}
                                    // Pass the data object, which is guaranteed to exist by the filter above
                                    data={courseData[course.id]}
                                    index={index}
                                    onCourseSelect={onCourseSelect}
                                />
                            ))
                        )}
                    </tbody>
                </table>
            </div>

            {/* GPA Summary */}
            <div className="gpa-summary">
                <div className="gpa-summary-credit">
                    <span>Нийт кредит:</span>
                    <strong>{totalCredits} кр</strong>
                </div>

                <div className="gpa-summary-gpa">
                    <span>Үн. Голч:</span>
                    <strong>{gpa.toFixed(2)}</strong>
                </div>
            </div>
        </div>
    );
};

// =================================================================
// 4. MAIN COMPONENT
// =================================================================

const MyGrades = () => {
    const navigate = useNavigate();
    const { user } = useContext(UserContext); 
    // State to hold the course objects from the school API
    const [courses, setCourses] = useState([]); 
    // State to hold the attendance and grade data keyed by course.id
    const [courseData, setCourseData] = useState({});
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [printType, setPrintType] = useState("list");

    // Memoize the data fetching function
    const loadData = useCallback(async () => {
        if (!user?.id) {
            setLoading(false);
            return;
        }

        try {
            setLoading(true);
            setError(null);
            
            // 1. Get School ID
            // NOTE: The fetchData URL uses template literals for user.id
            const schoolsUrl = `https://todu.mn/bs/lms/v1/users/${user.id}/schools`;
            const schoolsData = await fetchData(schoolsUrl, 'GET', undefined, true);

            if (schoolsData.items && schoolsData.items.length > 0) {
                const schoolId = schoolsData.items[0].id;
                
                // 2. Get Courses for School
                const coursesUrl = `https://todu.mn/bs/lms/v1/schools/${schoolId}/courses`;
                const coursesData = await fetchData(coursesUrl, 'GET', undefined, true);
                const courseItems = coursesData.items || [];
                setCourses(courseItems);

                // 3. Fetch Attendances and Exams for each course concurrently
                const dataMap = {};
                
                const coursePromises = courseItems.map(async (course) => {
                    // Default/Fallback data structure
                    dataMap[course.id] = {
                        totalLessons: 0,
                        myAttendances: 0,
                        examCount: 0,
                        avgGrade: null,
                        credits: course.credits || 3,
                        teacherCode: course.teacherCode || 'N/A', 
                        teacherName: course.teacherName || 'N/A',
                    };
                    
                    try {
                        // Concurrent fetching of attendance and exams
                        const [attendanceData, examsData] = await Promise.all([
                            fetchData(`https://todu.mn/bs/lms/v1/courses/${course.id}/attendances`, 'GET', undefined, true),
                            // Assuming api.getCourseExams exists and returns { items: [...] }
                            api.getCourseExams(course.id) 
                        ]);

                        // Filter attendances and exams by the current user's ID
                        const myAttendances = (attendanceData.items || []).filter(a => a.user_id === user.id);
                        const myExams = (examsData.items || []).filter(e => e.user_id === user.id);
                        
                        // Calculate average grade from exams
                        const avgGrade = myExams.length > 0
                            ? myExams.reduce((sum, e) => sum + (e.grade_point || 0), 0) / myExams.length
                            : null;

                        // Update the map with actual fetched data
                        dataMap[course.id] = {
                            ...dataMap[course.id], // Keep defaults (like credits/teacher)
                            totalLessons: (attendanceData.items || []).length, // Total lessons for the course
                            myAttendances: myAttendances.length, // Total lessons attended by user
                            examCount: myExams.length,
                            avgGrade: avgGrade,
                        };
                    } catch (err) {
                        console.error(`Error fetching data for course ${course.id}:`, err);
                        // The default dataMap entry will be used for this course.
                    }
                });

                await Promise.all(coursePromises);
                setCourseData(dataMap);
            }
        } catch (err) {
            console.error("Global data fetch error:", err);
            setError(err.message || "Мэдээлэл татаж авахад алдаа гарлаа. (Global Error)");
        } finally {
            setLoading(false);
        }
    }, [user]); // Dependency on user object

    useEffect(() => {
        loadData();
    }, [loadData]);


    // Combines course list with data for simple iteration and stats calculation (for stat cards)
    const allCourses = useMemo(() => {
        return courses.map(course => ({
            ...course,
            // Merge the course object with its fetched data. Use a safe fallback structure.
            ...(courseData[course.id] || { 
                totalLessons: 0, myAttendances: 0, avgGrade: null, credits: course.credits || 3, 
                teacherCode: course.teacherCode || 'N/A', teacherName: course.teacherName || 'N/A'
            }), 
        })); 
    }, [courses, courseData]);

    // Calculate aggregated statistics (Avg Attendance %, Avg Grade %)
    const { totalCourses, currentCourses, avgAttendance, avgGrade } = useMemo(() => {
        
        // Filter courses that have a credit value (i.e., relevant courses)
        const coursesWithData = allCourses.filter(c => (c.credits || 3) > 0);
        // Only consider courses that actually have a grade point for the average grade calculation
        const coursesWithGrades = coursesWithData.filter(c => c.avgGrade !== null);

        // --- Attendance Calculations ---
        const totalAttendedLessons = coursesWithData.reduce((sum, c) => sum + (c.myAttendances || 0), 0);
        const totalPossibleLessons = coursesWithData.reduce((sum, c) => sum + (c.totalLessons || 0), 0);

        const calculatedAvgAttendance = totalPossibleLessons > 0 
            ? ((totalAttendedLessons / totalPossibleLessons) * 100).toFixed(1)
            : '0.0';

        // --- Average Grade Calculation (Average of Course Averages) ---
        const calculatedAvgGrade = coursesWithGrades.length > 0 
            ? (coursesWithGrades.reduce((sum, c) => sum + (c.avgGrade || 0), 0) / coursesWithGrades.length).toFixed(2)
            : '0.00';

        return {
            totalCourses: coursesWithData.length,
            currentCourses: coursesWithData.length, // Assuming all fetched are current
            avgAttendance: calculatedAvgAttendance,
            avgGrade: calculatedAvgGrade,
        };
    }, [allCourses]);

    const handleCourseSelect = useCallback((courseId) => {
        navigate(`/team3/grade/${courseId}`);
    }, [navigate]);

    const handlePrint = useCallback(() => {
        console.log(
            `Print requested: ${
                printType === "list" ? "Жагсаалтаар" : "Хичээлийн жил, улирлаар"
            }`
        );
        // Add actual print logic here (e.g., window.print() with a print-specific stylesheet)
    }, [printType]);

    // --- Render Dashboard Structure ---
    return (
        <div className="container mx-auto p-6">
            <style>{localDashboardCSS}</style> {/* Apply the dashboard CSS */}

            <h2 className="page-title">Миний дүн</h2>

            {loading && <p>Уншиж байна...</p>}
            {error && <p className="text-red-500">Алдаа: {error}</p>}

            {!loading && !error && (
                <>
                    {/* Stats Grid */}
                    <div className="stats-grid">
                        <div className="stat-card">
                            <div className="stat-header">
                                <FontAwesomeIcon icon={faBook} className="stat-header-icon" />
                                Нийт үзсэн хичээл
                            </div>
                            <p className="stat-value">{totalCourses}</p>
                        </div>
                        <div className="stat-card">
                            <div className="stat-header">
                                <FontAwesomeIcon
                                    icon={faChalkboardTeacher}
                                    className="stat-header-icon"
                                />
                                Одоо үзэж буй
                            </div>
                            <p className="stat-value">{currentCourses}</p>
                        </div>
                        <div className="stat-card">
                            <div className="stat-header">
                                <FontAwesomeIcon icon={faTasks} className="stat-header-icon" />
                                Дундаж Ирц %
                            </div>
                            <p className="stat-value">{avgAttendance}%</p>
                        </div>
                        <div className="stat-card">
                            <div className="stat-header">
                                <FontAwesomeIcon icon={faStar} className="stat-header-icon" />
                                Нийт Голч Дүн (Avg)
                            </div>
                            <p className="stat-value">{avgGrade}</p>
                        </div>
                    </div>

                    {/* Grades Card - Displays the main table */}
                    <GradesCard
                        title="Бүх хичээлүүдийн дүн"
                        courses={courses} 
                        courseData={courseData} 
                        onCourseSelect={handleCourseSelect}
                    />

                    {/* Print Section */}
                    <div className="print-section">
                        <div className="print-title">Дүнгийн хуудас хэвлэх</div>
                        <form className="print-options" onSubmit={(e) => e.preventDefault()}>
                            <label className="radio-label">
                                Жагсаалтаар
                                <input
                                    type="radio"
                                    name="print_type"
                                    value="list"
                                    checked={printType === "list"}
                                    onChange={(e) => setPrintType(e.target.value)}
                                    className="radio-input"
                                />
                                <span
                                    className={`checkmark ${printType === "list" ? "checked" : ""}`}
                                ></span>
                            </label>
                            <label className="radio-label">
                                Хичээлийн жил, улирлаар
                                <input
                                    type="radio"
                                    name="print_type"
                                    value="season"
                                    checked={printType === "season"}
                                    onChange={(e) => setPrintType(e.target.value)}
                                    className="radio-input"
                                />
                                <span
                                    className={`checkmark ${
                                        printType === "season" ? "checked" : ""
                                        }`}
                                ></span>
                            </label>
                        </form>
                        <div className="print-action">
                            <button className="btn print-btn" onClick={handlePrint}>
                                <FontAwesomeIcon icon={faPrint} /> Хэвлэх
                            </button>
                        </div>
                    </div>
                </>
            )}
        </div>
    );
};

export default MyGrades;