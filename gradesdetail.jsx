import React from "react";
import { useParams } from "react-router-dom";

// --------------------------------------------------------
// Mock Data (Unchanged - for testing purposes)
// --------------------------------------------------------
const allGrades = [
    { code: "CS201", name: "Програмчлалын Үндэс", total: 85, final: 25, letter: "B+" },
    { code: "MA101", name: "Математик Анализ I", total: 92, final: 28, letter: "A" },
    { code: "125", name: "Тестийн Хичээл 125", total: 77, final: 22, letter: "C+" },
];

const assignmentData = [
    { name: "Даалгавар 1: Hello World", deadline: "2023.10.05", status: "Хүлээлгэж өгсөн", points: "5 / 5", type: "ok" },
    { name: "Даалгавар 2: Өгөгдлийн төрөл", deadline: "2023.10.20", status: "Хүлээлгэж өгсөн", points: "10 / 10", type: "ok" },
    { name: "Даалгавар 3: Функц ба Рекурси", deadline: "2023.12.05", status: "Хугацаа хоцорсон", points: "8 / 10", type: "late" },
    { name: "Лабораторийн Ажил 4", deadline: "2023.12.05", status: "Хүлээлгэж өгөөгүй", points: "0 / 10", type: "missing" },
    { name: "Дунд Шалгалт", deadline: "2023.11.10", status: "Үнэлэгдсэн", points: "35 / 35", type: "graded" },
];

const calculateAssignmentTotal = (assignments) => {
    let earned = 0;
    let max = 0;
    assignments.forEach((assignment) => {
        const parts = assignment.points.split(" / ").map((p) => parseInt(p.trim()));
        if (parts.length === 2 && !isNaN(parts[0]) && !isNaN(parts[1])) {
            earned += parts[0];
            max += parts[1];
        }
    });
    return { earned, max };
};

const assignmentTotals = calculateAssignmentTotal(assignmentData);

// --------------------------------------------------------
// Helper Components & Status Mapping
// --------------------------------------------------------

// Map status type to Tailwind CSS classes
const getStatusClasses = (type) => {
    switch (type) {
        case 'ok': return 'bg-green-100 text-green-800 border-green-300';
        case 'late': return 'bg-yellow-100 text-yellow-800 border-yellow-300';
        case 'missing': return 'bg-red-100 text-red-800 border-red-300';
        case 'graded': return 'bg-blue-100 text-blue-800 border-blue-300';
        default: return 'bg-gray-100 text-gray-800 border-gray-300';
    }
};

const AssignmentRow = ({ assignment }) => {
    return (
        <tr className="border-b border-gray-200 hover:bg-gray-50 transition-colors">
            {/* Assignment Name */}
            <td className="p-3 text-left w-2/5 font-medium text-gray-700">
                {assignment.name}
            </td>
            {/* Deadline */}
            <td className="p-3 text-left w-1/5 text-gray-500">
                {assignment.deadline}
            </td>
            {/* Status Badge */}
            <td className="p-3 text-left w-1/5">
                <span className={`inline-block px-3 py-1 text-xs font-semibold rounded-full border ${getStatusClasses(assignment.type)}`}>
                    {assignment.status}
                </span>
            </td>
            {/* Points */}
            <td className="p-3 text-center w-1/5 font-bold text-gray-800">
                {assignment.points}
            </td>
        </tr>
    );
};

// --------------------------------------------------------
// Main Component
// --------------------------------------------------------

const StudentAssignmentDetail = () => {
    // Read the course_id from the URL
    const { course_id } = useParams();
    const courseCode = course_id; 

    // Find the relevant course data
    const courseDetail = allGrades.find((grade) => grade.code === courseCode);

    if (!courseDetail) {
        return (
            <div className="container mx-auto px-6 py-12">
                <div className="p-8 bg-red-50 border border-red-200 rounded-xl text-center text-red-700">
                    <h2 className="text-xl font-semibold mb-2">
                        Уучлаарай, "{courseCode}" хичээлийн дэлгэрэнгүй мэдээлэл олдсонгүй.
                    </h2>
                    <p className="text-sm">Хичээлийн код: {courseCode} (URL-аас уншсан)</p>
                </div>
            </div>
        );
    }

    const { name: courseName, letter: finalGrade, total, final } = courseDetail;
    const totalScore = `${total} / 100`;
    const finalExamScore = `${final} / 30`;

    return (
        <div className="container mx-auto px-6 py-4">
            {/* Page Header */}
            <header className="mb-8">
                <h1 className="text-3xl font-extrabold text-gray-800 mb-1">
                    {courseName} ({courseCode})
                </h1>
                <p className="text-gray-500 text-lg">
                    Хичээлийн явц, дүнгийн дэлгэрэнгүй мэдээлэл
                </p>
            </header>

            {/* 1. Summary Card */}
            <section className="bg-white p-6 rounded-xl shadow-lg mb-8 border border-gray-100">
                <h2 className="text-xl font-semibold text-gray-800 mb-4 pb-2 border-b border-gray-200">
                    Хичээлийн Эцсийн Үр Дүнгийн Хураангуй
                </h2>
                <div className="flex justify-around items-start space-x-6 text-center">
                    {/* Letter Grade */}
                    <div className="flex-1 p-4 bg-blue-50 rounded-lg">
                        <div className="text-5xl font-bold text-blue-600 mb-1">
                            {finalGrade}
                        </div>
                        <div className="text-sm font-medium uppercase text-blue-800 tracking-wider">
                            Эцсийн Үсгэн Дүн
                        </div>
                    </div>
                    {/* Total Score */}
                    <div className="flex-1 p-4 bg-green-50 rounded-lg">
                        <div className="text-5xl font-bold text-green-600 mb-1">
                            {totalScore}
                        </div>
                        <div className="text-sm font-medium uppercase text-green-800 tracking-wider">
                            Нийт Оноо
                        </div>
                    </div>
                </div>
            </section>

            {/* 2. Assignments Table */}
            <section className="bg-white rounded-xl shadow-lg mb-8 overflow-hidden border border-gray-100">
                <div className="bg-gray-700 text-white p-4 font-semibold text-lg">
                    Бие даалт ба Явцын үнэлгээ
                </div>
                
                <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-100">
                        <tr>
                            <th className="px-4 py-3 text-left text-xs font-medium text-gray-600 uppercase tracking-wider w-2/5">
                                Даалгаврын нэр
                            </th>
                            <th className="px-4 py-3 text-left text-xs font-medium text-gray-600 uppercase tracking-wider w-1/5">
                                Хугацаа
                            </th>
                            <th className="px-4 py-3 text-left text-xs font-medium text-gray-600 uppercase tracking-wider w-1/5">
                                Төлөв
                            </th>
                            <th className="px-4 py-3 text-center text-xs font-medium text-gray-600 uppercase tracking-wider w-1/5">
                                Оноо / (Бол.)
                            </th>
                        </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                        {assignmentData.map((item, index) => (
                            <AssignmentRow key={index} assignment={item} />
                        ))}
                    </tbody>
                    <tfoot className="bg-gray-700">
                        <tr>
                            <td colSpan="4" className="p-0">
                                <div className="flex justify-end items-center p-4 text-white font-bold text-lg space-x-4">
                                    <span>Нийт хуримтлуулсан Б.Оноо:</span>
                                    <span className="min-w-[100px] text-right">
                                        {assignmentTotals.earned} / {assignmentTotals.max}
                                    </span>
                                </div>
                            </td>
                        </tr>
                    </tfoot>
                </table>
            </section>

            {/* 3. Final Exam Score Card */}
            <section className="bg-white rounded-xl shadow-lg mb-8 overflow-hidden border border-gray-100">
                <div className="bg-gray-700 text-white p-4 font-semibold text-lg">
                    Эцсийн Шалгалтын Дүн
                </div>
                <div className="p-4">
                    <div className="flex justify-between items-center p-4 bg-gray-100 rounded-lg text-lg">
                        <span className="font-medium text-gray-700">Эцсийн Шалгалтын Оноо:</span>
                        <span className="font-bold text-red-600 text-2xl">
                            {finalExamScore}
                        </span>
                    </div>
                </div>
            </section>
        </div>
    );
};
export default StudentAssignmentDetail;