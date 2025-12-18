import React, { useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faBook,
  faChalkboardTeacher,
  faTasks,
  faStar,
  faPrint,
} from "@fortawesome/free-solid-svg-icons";

import { useNavigate } from "react-router-dom";

const localDashboardCSS = `
/* ---------------------------------
SECTION 1: DASHBOARD LAYOUT & STATS
--------------------------------- */
.page-title {
font-size: 1.5rem;
font-weight: bold;
margin: 0;
color: #2c3e50;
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
border-left: 5px solid #3498db;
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
color: #3498db;
font-size: 16px;
}
.stat-value {
font-size: 32px;
font-weight: bold;
color: #2c3e50;
}

/* ---------------------------------
SECTION 2: TABLE & CARD STYLES (SHARED)
These styles are also duplicated in gradesdetail.js for robustness.
--------------------------------- */
.chart-card {
background: white;
border-radius: 15px;
box-shadow: 0 4px 10px rgba(0,0,0,0.1);
overflow: hidden;
margin-bottom: 30px;
border: 1px solid #eee;
}
.season-header {
background: #34495e;
padding: 12px 18px;
font-size: 16px;
font-weight: bold;
color: white;
border-bottom: 1px solid #eee;
}
/* Table and Row Styling */
table {
width: 100%;
border-collapse: collapse;
background: white;
}
th, td {
border: 1px solid #eee;
padding: 0.75rem;
text-align: center;
}
th {
background: #34495e;
color: white;
font-weight: 600;
}
.even-row {
background-color: #f9f9f9;
}
.odd-row {
background-color: white;
}
.course-link {
cursor: pointer;
color: #2c3e50;
text-decoration: none;
font-weight: 600;
}
.grade-letter {
font-weight: bold;
color: #3498db;
background-color: #ecf0f1;
padding: 2px 6px;
border-radius: 4px;
display: inline-block;
min-width: 30px;
font-size: 12px;
}
.status-badge {
display: inline-block;
padding: 4px 8px;
border-radius: 12px;
font-size: 11px;
font-weight: 600;
text-transform: uppercase;
border: 1px solid;
}
.status-ok {
background-color: #d4edda;
color: #155724;
border-color: #c3e6cb;
}
.status-late {
background-color: #fcf8e3;
color: #8a6d3b;
border-color: #faebcc;
}
.page-header-container {
display: flex;
align-items: center;
margin-bottom: 1.5rem;
padding-bottom: 0.5rem;
border-bottom: 2px solid #eee;
padding-top: 10px;
gap: 15px;
}
.page-subtitle {
font-size: 1rem;
margin-bottom: 0;
color: #555;
}


/* ---------------------------------
SECTION 3: DASHBOARD-SPECIFIC
--------------------------------- */
.gpa-summary {
display: flex;
justify-content: flex-end;
padding: 0;
margin-right: 0;

background: #ecf0f1;
border-top: 1px solid #eee;
font-size: 14px;
font-weight: 500;
width: 100%;
}

.gpa-summary-credit {
background-color: #ecf0f1;
height: 100%;
box-sizing: border-box;
padding: 10px 10px;
display: flex;
justify-content: flex-start;
gap: 5px;
align-items: center;
flex-grow: 0;
flex-shrink: 0;
border-right: 1px solid #eee;
}

.gpa-summary-gpa {
background-color: #ecf0f1;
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

/* Print section */
.print-section {
background: white;
padding: 15px 20px;
border-radius: 15px;
box-shadow: 0 4px 5px rgba(0,0,0,0.1);
margin-top: 30px;
border: 1px solid #eee;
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
background-color: #eee;
border: 1px solid #ccc;
border-radius: 50%;
}
.checkmark.checked {
background-color: #3498db;
border: 1px solid #2980b9;
}
.btn.print-btn {
display: inline-flex;
align-items: center;
gap: 8px;
background-color: #2ecc71;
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

const semester1Grades = [
  {
    code: "S.MHM101",
    name: "Монголын түүх",
    credits: 3,
    midterm: 70,
    final: 30,
    total: 100,
    letter: "A",
    quality: 4.0,
    teacherCode: "K.SS62",
    teacherName: "Ц.БЯМБА-ОЧИР",
  },
  {
    code: "S.MTM131",
    name: "Математик I",
    credits: 3,
    midterm: 59,
    final: 27,
    total: 86,
    letter: "B",
    quality: 3.0,
    teacherCode: "K.TM45",
    teacherName: "Б.ГАНБОЛД",
  },
  {
    code: "S.MPE101",
    name: "Биеийн тамир",
    credits: 2,
    midterm: 70,
    final: 30,
    total: 100,
    letter: "A",
    quality: 4.0,
    teacherCode: "K.PE12",
    teacherName: "Д.МӨНХБАТ",
  },
  {
    code: "S.MCS101",
    name: "Мэргэжлийн удиртгал",
    credits: 3,
    midterm: 65,
    final: 30,
    total: 95,
    letter: "A",
    quality: 4.0,
    teacherCode: "K.CS88",
    teacherName: "С.ЭНХТУЯА",
  },
  {
    code: "S.MNM101",
    name: "Программчлалын үндэс",
    credits: 4,
    midterm: 70,
    final: 28,
    total: 98,
    letter: "A",
    quality: 4.0,
    teacherCode: "K.NM34",
    teacherName: "Г.БОЛОРМАА",
  },
  {
    code: "S.MHM102",
    name: "Хэл ярианы соёл",
    credits: 3,
    midterm: 68,
    final: 30,
    total: 98,
    letter: "A",
    quality: 4.0,
    teacherCode: "K.HM77",
    teacherName: "О.САРАНТУЯА",
  },
  {
    code: "S.MHM103",
    name: "Хүний хөгжил",
    credits: 3,
    midterm: 70,
    final: 30,
    total: 100,
    letter: "A",
    quality: 4.0,
    teacherCode: "K.HM91",
    teacherName: "Н.ӨЛЗИЙБАЯР",
  },
  {
    code: "S.ENG101",
    name: "Англи хэл I",
    credits: 3,
    midterm: 55,
    final: 25,
    total: 80,
    letter: "B-",
    quality: 2.7,
    teacherCode: "K.EN40",
    teacherName: "Ж.НОМИН",
  },
];

const semester2Grades = [
  {
    code: "S.MTM201",
    name: "Математик II (Дифференциал)",
    credits: 3,
    midterm: 62,
    final: 28,
    total: 90,
    letter: "A-",
    quality: 3.7,
    teacherCode: "K.TM45",
    teacherName: "Б.ГАНБОЛД",
  },
  {
    code: "S.MNM202",
    name: "Өгөгдлийн бүтэц",
    credits: 4,
    midterm: 50,
    final: 25,
    total: 75,
    letter: "C+",
    quality: 2.3,
    teacherCode: "K.NM34",
    teacherName: "Г.БОЛОРМАА",
  },
  {
    code: "S.ENG202",
    name: "Англи хэл II",
    credits: 3,
    midterm: 60,
    final: 20,
    total: 80,
    letter: "B-",
    quality: 2.7,
    teacherCode: "K.EN40",
    teacherName: "Ж.НОМИН",
  },
  {
    code: "S.MPE201",
    name: "Спорт",
    credits: 2,
    midterm: 70,
    final: 30,
    total: 100,
    letter: "A",
    quality: 4.0,
    teacherCode: "K.PE12",
    teacherName: "Д.МӨНХБАТ",
  },
];

export const allGrades = [...semester1Grades, ...semester2Grades];

const GradeCell = ({ children, isSecondColumn }) => {
  return (
    <td style={{ textAlign: isSecondColumn ? "left" : "center" }}>
      {children}
    </td>
  );
};

const GradeRow = ({ grade, index, onCourseSelect }) => {
  const isEven = index % 2 === 1;

  const handleDetailClick = () => {
    onCourseSelect(grade.code);
  };

  return (
    <tr className={isEven ? "even-row" : "odd-row"}>
      <GradeCell>
        {}
        <div onClick={handleDetailClick} className="course-link">
          {grade.code}
        </div>
      </GradeCell>

      <GradeCell isSecondColumn={true}>
        {}
        <div onClick={handleDetailClick} className="course-link">
          {grade.name}
        </div>
      </GradeCell>

      <GradeCell>{grade.credits} кр</GradeCell>
      <GradeCell>{grade.midterm}</GradeCell>
      <GradeCell>{grade.final}</GradeCell>
      <GradeCell>{grade.total}</GradeCell>
      <GradeCell>
        <span className="grade-letter">{grade.letter}</span>
      </GradeCell>
      <GradeCell>{grade.quality.toFixed(2)}</GradeCell>
      <GradeCell>{grade.teacherCode}</GradeCell>
      <GradeCell>{grade.teacherName}</GradeCell>
    </tr>
  );
};

const GradesCard = ({ title, grades, totalCredits, gpa, onCourseSelect }) => (
  <div className="chart-card">
    <div className="season-header">{title}</div>
    <div className="table-wrapper">
      <table>
        <thead>
          <tr>
            <th style={{ width: "8%" }}>Хич. Код</th>
            <th style={{ width: "30%", textAlign: "left" }}>Хичээлийн нэр</th>
            <th style={{ width: "7%" }}>Кредит</th>
            <th style={{ width: "7%" }}>Б.Оноо</th>
            <th style={{ width: "7%" }}>Шал. Оноо</th>
            <th style={{ width: "7%" }}>У. Оноо</th>
            <th style={{ width: "7%" }}>Үс. Үнэлгээ</th>
            <th style={{ width: "7%" }}>Чан. Оноо</th>
            <th style={{ width: "10%" }}>Багш. код</th>
            <th style={{ width: "10%" }}>Багшийн нэр</th>
          </tr>
        </thead>
        <tbody>
          {grades.map((grade, index) => (
            <GradeRow
              key={index}
              grade={grade}
              index={index}
              onCourseSelect={onCourseSelect}
            />
          ))}
        </tbody>
      </table>
    </div>

    {}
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

const StudentDashboard = () => {
  const [printType, setPrintType] = useState("list");

  const navigate = useNavigate();

  const handlePrint = () => {
    console.log(
      `Print requested: ${
        printType === "list" ? "Жагсаалтаар" : "Хичээлийн жил, улирлаар"
      }`
    );
  };

  const handleCourseSelect = (code) => {
    navigate(`/grade/${code}`);
  };

  return (
    <>
      {}
      <style>{localDashboardCSS}</style>

      {}
      <div>
        <h2 className="page-title">Тавтай морилно уу!</h2>

        {}
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-header">
              <FontAwesomeIcon icon={faBook} className="stat-header-icon" />
              Нийт үзсэн хичээл
            </div>
            <p className="stat-value">15</p>
          </div>
          <div className="stat-card">
            <div className="stat-header">
              <FontAwesomeIcon
                icon={faChalkboardTeacher}
                className="stat-header-icon"
              />
              Одоо үзэж буй
            </div>
            <p className="stat-value">6</p>
          </div>
          <div className="stat-card">
            <div className="stat-header">
              <FontAwesomeIcon icon={faTasks} className="stat-header-icon" />
              Даалгавар
            </div>
            <p className="stat-value">3</p>
          </div>
          <div className="stat-card">
            <div className="stat-header">
              <FontAwesomeIcon icon={faStar} className="stat-header-icon" />
              Нийт Голч Дүн
            </div>
            <p className="stat-value">3.69</p>
          </div>
        </div>

        <GradesCard
          title="2023–2024 оны хичээлийн жил: I Улирал"
          grades={semester1Grades}
          totalCredits={24}
          gpa={3.86}
          onCourseSelect={handleCourseSelect}
        />

        <GradesCard
          title="2023–2024 оны хичээлийн жил: II Улирал"
          grades={semester2Grades}
          totalCredits={12}
          gpa={3.38}
          onCourseSelect={handleCourseSelect}
        />

        {}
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
      </div>
    </>
  );
};

export default StudentDashboard;
