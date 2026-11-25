
import { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import {
  GraduationCap,
  ArrowLeft,
  FileSpreadsheet,
  Users,
  CheckCircle,
  XCircle,
  Download,
  RefreshCw,
  LogOut
} from "lucide-react";

const API_URL = "http://localhost:5000/api";

function Reports() {
  const navigate = useNavigate();

  const [reports, setReports] = useState([]);
  const [summary, setSummary] = useState({
    totalStudents: 0,
    totalRecords: 0,
    present: 0,
    absent: 0
  });

  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const token = localStorage.getItem("adminToken");

  const headers = {
    Authorization: `Bearer ${token}`
  };

  const loadReports = async () => {
    if (!token) {
      navigate("/login");
      return;
    }

    try {
      setLoading(true);
      setError("");

      const params = {};

      if (startDate) params.startDate = startDate;
      if (endDate) params.endDate = endDate;

      const response = await axios.get(
        `${API_URL}/reports`,
        {
          headers,
          params
        }
      );

      setReports(response.data.data || []);
      setSummary(response.data.summary || {});

    } catch (err) {
      if (err.response?.status === 401) {
        localStorage.removeItem("adminToken");
        localStorage.removeItem("adminUser");
        navigate("/login");
        return;
      }

      setError(
        err.response?.data?.message ||
        "Unable to load reports."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadReports();
  }, []);

  const exportCSV = () => {
    if (reports.length === 0) {
      setError("No report data available to export.");
      return;
    }

    const rows = [
      [
        "Student Name",
        "Roll Number",
        "Department",
        "Present",
        "Absent",
        "Total",
        "Attendance Percentage"
      ],
      ...reports.map((student) => [
        student.name,
        student.rollNumber,
        student.department,
        student.present,
        student.absent,
        student.total,
        `${student.percentage}%`
      ])
    ];

    const csv = rows
      .map((row) =>
        row.map((value) =>
          `"${String(value ?? "").replace(/"/g, '""')}"`
        ).join(",")
      )
      .join("\n");

    const blob = new Blob(
      ["\uFEFF" + csv],
      { type: "text/csv;charset=utf-8;" }
    );

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "student-attendance-report.csv";
    link.click();

    URL.revokeObjectURL(url);
  };

  const logout = () => {
    localStorage.removeItem("adminToken");
    localStorage.removeItem("adminUser");
    navigate("/login");
  };

  return (
    <div className="dashboard-page">

      <header className="navbar">
        <div className="logo">
          <GraduationCap size={30} />
          Student Management
        </div>

        <div className="navbar-actions">
          <button onClick={() => navigate("/dashboard")}>
            <ArrowLeft size={17} />
            Dashboard
          </button>

          <button onClick={logout}>
            <LogOut size={17} />
            Logout
          </button>
        </div>
      </header>

      <main className="dashboard-container">

        <section className="dashboard-heading">
          <div>
            <p className="eyebrow">ADMINISTRATION</p>
            <h1>Attendance Reports</h1>
            <p>View student attendance performance and statistics.</p>
          </div>

          <button
            type="button"
            onClick={exportCSV}
            disabled={reports.length === 0}
          >
            <Download size={18} />
            Export CSV
          </button>
        </section>

        {/* Summary cards */}
        <section className="attendance-summary">

          <div className="total-card">
            <Users size={26} />
            <div>
              <h2>{summary.totalStudents || 0}</h2>
              <p>Total Students</p>
            </div>
          </div>

          <div className="total-card">
            <FileSpreadsheet size={26} />
            <div>
              <h2>{summary.totalRecords || 0}</h2>
              <p>Attendance Records</p>
            </div>
          </div>

          <div className="total-card">
            <CheckCircle size={26} />
            <div>
              <h2>{summary.present || 0}</h2>
              <p>Present</p>
            </div>
          </div>

          <div className="total-card">
            <XCircle size={26} />
            <div>
              <h2>{summary.absent || 0}</h2>
              <p>Absent</p>
            </div>
          </div>

        </section>

        {/* Date filters */}
        <section className="student-form-card">

          <h2>Filter Reports</h2>

          <div className="filter-row">

            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              aria-label="Start date"
            />

            <input
              type="date"
              value={endDate}
              min={startDate || undefined}
              onChange={(e) => setEndDate(e.target.value)}
              aria-label="End date"
            />

            <button
              type="button"
              onClick={loadReports}
              disabled={loading}
            >
              <RefreshCw size={17} />
              Apply Filter
            </button>

            <button
              type="button"
              className="cancel-button"
              onClick={() => {
                setStartDate("");
                setEndDate("");
                setTimeout(loadReports, 0);
              }}
            >
              Clear
            </button>

          </div>

        </section>

        {error && (
          <p className="error-message">{error}</p>
        )}

        {/* Student report table */}
        <section className="student-list-card">

          <h2>Student-wise Attendance Report</h2>

          {loading ? (
            <p>Loading reports...</p>
          ) : reports.length === 0 ? (
            <p className="empty-message">
              No students or attendance records found.
            </p>
          ) : (

            <div className="table-wrapper">

              <table>
                <thead>
                  <tr>
                    <th>S.No</th>
                    <th>Student Name</th>
                    <th>Roll Number</th>
                    <th>Department</th>
                    <th>Present</th>
                    <th>Absent</th>
                    <th>Total</th>
                    <th>Percentage</th>
                  </tr>
                </thead>

                <tbody>
                  {reports.map((student, index) => (
                    <tr key={student.studentId}>
                      <td>{index + 1}</td>
                      <td>{student.name}</td>
                      <td>{student.rollNumber}</td>
                      <td>{student.department}</td>
                      <td>{student.present}</td>
                      <td>{student.absent}</td>
                      <td>{student.total}</td>
                      <td>
                        <span className={`status ${
                          student.percentage >= 75
                            ? "active"
                            : "inactive"
                        }`}>
                          {student.percentage}%
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

            </div>
          )}

        </section>

      </main>
    </div>
  );
}

export default Reports;
