
import { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import {
  GraduationCap,
  CalendarCheck,
  ArrowLeft,
  CheckCircle,
  XCircle,
  RefreshCw,
  LogOut
} from "lucide-react";

const API_URL = "http://localhost:5000/api";

function getTodayDate() {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function Attendance() {
  const navigate = useNavigate();

  const [students, setStudents] = useState([]);
  const [attendance, setAttendance] = useState([]);
  const [date, setDate] = useState(getTodayDate());
  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const token = localStorage.getItem("adminToken");

  const getHeaders = () => ({
    Authorization: `Bearer ${token}`
  });

  // Load students and attendance records
  const loadData = async () => {
    if (!token) {
      navigate("/login");
      return;
    }

    try {
      setLoading(true);
      setError("");

      const [studentResponse, attendanceResponse] =
        await Promise.all([
          axios.get(`${API_URL}/students`, {
            headers: getHeaders()
          }),

          axios.get(`${API_URL}/attendance`, {
            headers: getHeaders(),
            params: { date }
          })
        ]);

      setStudents(studentResponse.data.data || []);
      setAttendance(attendanceResponse.data.data || []);

    } catch (err) {
      if (err.response?.status === 401) {
        localStorage.removeItem("adminToken");
        localStorage.removeItem("adminUser");
        navigate("/login");
        return;
      }

      setError(
        err.response?.data?.message ||
        "Unable to load attendance records."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!token) {
      navigate("/login");
      return;
    }

    loadData();
  }, [date]);

  // Get attendance status for a student
  const getStatus = (studentId) => {
    const record = attendance.find(
      (item) => item.student?._id === studentId
    );

    return record ? record.status : "Not Marked";
  };

  // Mark or update attendance
  const markAttendance = async (studentId, status) => {
    try {
      setSavingId(studentId);
      setError("");
      setSuccess("");

      await axios.post(
        `${API_URL}/attendance`,
        {
          studentId,
          date,
          status
        },
        {
          headers: getHeaders()
        }
      );

      setSuccess("Attendance saved successfully!");

      await loadData();

    } catch (err) {
      if (err.response?.status === 401) {
        localStorage.removeItem("adminToken");
        localStorage.removeItem("adminUser");
        navigate("/login");
        return;
      }

      setError(
        err.response?.data?.message ||
        "Unable to save attendance."
      );
    } finally {
      setSavingId(null);
    }
  };

  // Logout
  const logout = () => {
    localStorage.removeItem("adminToken");
    localStorage.removeItem("adminUser");
    navigate("/login");
  };

  // Attendance summary
  const presentCount = students.filter(
    (student) => getStatus(student._id) === "Present"
  ).length;

  const absentCount = students.filter(
    (student) => getStatus(student._id) === "Absent"
  ).length;

  const notMarkedCount =
    students.length - presentCount - absentCount;

  return (
    <div className="dashboard-page">

      {/* Navigation */}
      <header className="navbar">

        <div className="logo">
          <GraduationCap size={30} />
          Student Management
        </div>

        <div className="navbar-actions">

          <button
            type="button"
            onClick={() => navigate("/dashboard")}
          >
            <ArrowLeft size={17} />
            Dashboard
          </button>

          <button
            type="button"
            onClick={logout}
          >
            <LogOut size={17} />
            Logout
          </button>

        </div>

      </header>

      <main className="dashboard-container">

        {/* Page Heading */}
        <section className="dashboard-heading">

          <div>
            <p className="eyebrow">ADMINISTRATION</p>

            <h1>Attendance Management</h1>

            <p>
              Mark and manage daily student attendance.
            </p>
          </div>

          <div className="total-card">
            <CalendarCheck size={28} />

            <div>
              <h2>{students.length}</h2>
              <p>Total Students</p>
            </div>
          </div>

        </section>

        {/* Date Selection */}
        <section className="student-form-card">

          <h2>Select Attendance Date</h2>

          <div className="filter-row">

            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
            />

            <button
              type="button"
              onClick={loadData}
              disabled={loading}
            >
              <RefreshCw size={17} />
              Refresh
            </button>

          </div>

        </section>

        {/* Attendance Summary */}
        <section className="attendance-summary">

          <div className="total-card">
            <CheckCircle size={25} />
            <div>
              <h2>{presentCount}</h2>
              <p>Present</p>
            </div>
          </div>

          <div className="total-card">
            <XCircle size={25} />
            <div>
              <h2>{absentCount}</h2>
              <p>Absent</p>
            </div>
          </div>

          <div className="total-card">
            <CalendarCheck size={25} />
            <div>
              <h2>{notMarkedCount}</h2>
              <p>Not Marked</p>
            </div>
          </div>

        </section>

        {/* Messages */}
        {error && (
          <p className="error-message">{error}</p>
        )}

        {success && (
          <p className="success-message">{success}</p>
        )}

        {/* Attendance Table */}
        <section className="student-list-card">

          <h2>Student Attendance</h2>

          {loading ? (

            <p>Loading attendance...</p>

          ) : students.length === 0 ? (

            <p className="empty-message">
              No students available. Add students from the dashboard first.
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
                    <th>Attendance</th>
                    <th>Action</th>
                  </tr>
                </thead>

                <tbody>

                  {students.map((student, index) => {

                    const status = getStatus(student._id);

                    return (
                      <tr key={student._id}>

                        <td>{index + 1}</td>

                        <td>{student.name}</td>

                        <td>{student.rollNumber}</td>

                        <td>{student.department}</td>

                        <td>
                          <span
                            className={`status ${
                              status === "Not Marked"
                                ? "inactive"
                                : status.toLowerCase()
                            }`}
                          >
                            {status}
                          </span>
                        </td>

                        <td>

                          <div className="action-buttons">

                            <button
                              type="button"
                              className="edit-button"
                              disabled={savingId === student._id}
                              onClick={() =>
                                markAttendance(student._id, "Present")
                              }
                            >
                              <CheckCircle size={16} />
                              Present
                            </button>

                            <button
                              type="button"
                              className="delete-button"
                              disabled={savingId === student._id}
                              onClick={() =>
                                markAttendance(student._id, "Absent")
                              }
                            >
                              <XCircle size={16} />
                              Absent
                            </button>

                          </div>

                          {savingId === student._id && (
                            <small>Saving...</small>
                          )}

                        </td>

                      </tr>
                    );
                  })}

                </tbody>

              </table>

            </div>

          )}

        </section>

      </main>

    </div>
  );
}

export default Attendance;
