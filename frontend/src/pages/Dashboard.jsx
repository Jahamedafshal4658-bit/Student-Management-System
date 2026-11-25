
import { useEffect, useMemo, useState } from "react";
import axios from "axios";
import {
  GraduationCap,
  Users,
  LogOut,
  Plus,
  Pencil,
  Trash2,
  Search,
  X,
  CalendarCheck,
  FileSpreadsheet,
  Eye
} from "lucide-react";

const API_URL = "http://localhost:5000/api/students";

const emptyForm = {
  name: "",
  rollNumber: "",
  email: "",
  department: "CSE",
  year: "4",
  status: "Active"
};

function Dashboard() {
  const [students, setStudents] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [search, setSearch] = useState("");
  const [departmentFilter, setDepartmentFilter] = useState("All");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const token = localStorage.getItem("adminToken");

  const getHeaders = () => ({
    Authorization: `Bearer ${token}`
  });

  // Load student records
  const loadStudents = async () => {
    try {
      const response = await axios.get(API_URL, {
        headers: getHeaders()
      });

      setStudents(response.data.data || []);
      setError("");
    } catch (err) {
      if (err.response?.status === 401) {
        localStorage.removeItem("adminToken");
        localStorage.removeItem("adminUser");
        window.location.href = "/login";
        return;
      }

      setError(
        err.response?.data?.message ||
        "Unable to load student records."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!token) {
      window.location.href = "/login";
      return;
    }

    loadStudents();
  }, []);

  // Handle form changes
  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  };

  // Add or update student
  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    const studentData = {
      ...form,
      year: Number(form.year)
    };

    try {
      if (editingId) {
        await axios.put(
          `${API_URL}/${editingId}`,
          studentData,
          { headers: getHeaders() }
        );

        setSuccess("Student updated successfully!");
      } else {
        await axios.post(
          API_URL,
          studentData,
          { headers: getHeaders() }
        );

        setSuccess("Student added successfully!");
      }

      setForm(emptyForm);
      setEditingId(null);

      await loadStudents();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to save student."
      );
    }
  };

  // Edit student
  const handleEdit = (student) => {
    setForm({
      name: student.name,
      rollNumber: student.rollNumber,
      email: student.email,
      department: student.department,
      year: String(student.year),
      status: student.status
    });

    setEditingId(student._id);
    setSuccess("");
    setError("");

    window.scrollTo({
      top: 0,
      behavior: "smooth"
    });
  };

  // Delete student
  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this student?")) {
      return;
    }

    try {
      await axios.delete(`${API_URL}/${id}`, {
        headers: getHeaders()
      });

      setSuccess("Student deleted successfully!");
      await loadStudents();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to delete student."
      );
    }
  };

  // Search and department filter
  const filteredStudents = useMemo(() => {
    return students.filter((student) => {
      const searchText = search.toLowerCase();

      const matchesSearch =
        student.name.toLowerCase().includes(searchText) ||
        student.rollNumber.toLowerCase().includes(searchText) ||
        student.email.toLowerCase().includes(searchText);

      const matchesDepartment =
        departmentFilter === "All" ||
        student.department === departmentFilter;

      return matchesSearch && matchesDepartment;
    });
  }, [students, search, departmentFilter]);

  // Logout
  const logout = () => {
    localStorage.removeItem("adminToken");
    localStorage.removeItem("adminUser");

    window.location.href = "/login";
  };

  // Cancel editing
  const cancelEdit = () => {
    setForm(emptyForm);
    setEditingId(null);
    setError("");
    setSuccess("");
  };

  return (
    <div className="dashboard-page">

      {/* Navigation Bar */}
      <header className="navbar">

        <div className="logo">
          <GraduationCap size={30} />
          Student Management
        </div>

        <div className="navbar-actions">

          <button
            type="button"
            onClick={() => {
              window.location.href = "/attendance";
            }}
          >
            <CalendarCheck size={17} />
            Attendance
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

        {/* Dashboard Heading */}
        <section className="dashboard-heading">

          <div>
            <p className="eyebrow">ADMINISTRATION</p>

            <h1>Student Dashboard</h1>

            <p>
              Manage all your student records in one place.
            </p>
          </div>

          <div className="total-card">

            <Users size={28} />

            <div>
              <h2>{students.length}</h2>
              <p>Total Students</p>
            </div>

          </div>

        </section>

        {/* Add Student Form */}
        <section className="student-form-card">

          <h2>
            {editingId ? "Update Student" : "Add New Student"}
          </h2>

          <form onSubmit={handleSubmit}>

            <div className="form-grid">

              <input
                name="name"
                placeholder="Student Name"
                value={form.name}
                onChange={handleChange}
                required
              />

              <input
                name="rollNumber"
                placeholder="Roll Number"
                value={form.rollNumber}
                onChange={handleChange}
                required
              />

              <input
                name="email"
                type="email"
                placeholder="Email Address"
                value={form.email}
                onChange={handleChange}
                required
              />

              <select
                name="department"
                value={form.department}
                onChange={handleChange}
              >
                <option value="CSE">CSE</option>
                <option value="IT">IT</option>
                <option value="ECE">ECE</option>
                <option value="EEE">EEE</option>
                <option value="MECH">MECH</option>
                <option value="CIVIL">CIVIL</option>
              </select>

              <select
                name="year"
                value={form.year}
                onChange={handleChange}
              >
                <option value="1">Year 1</option>
                <option value="2">Year 2</option>
                <option value="3">Year 3</option>
                <option value="4">Year 4</option>
                <option value="5">Year 5</option>
              </select>

              <select
                name="status"
                value={form.status}
                onChange={handleChange}
              >
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
              </select>

            </div>

            {error && (
              <p className="error-message">{error}</p>
            )}

            {success && (
              <p className="success-message">{success}</p>
            )}

            <div className="form-actions">

              <button type="submit">
                <Plus size={18} />
                {editingId ? "Update Student" : "Add Student"}
              </button>

              {editingId && (
                <button
                  type="button"
                  className="cancel-button"
                  onClick={cancelEdit}
                >
                  <X size={18} />
                  Cancel
                </button>
              )}

            </div>

          </form>

        </section>

        {/* Student Records */}
        <section className="student-list-card">

          <h2>Student Records</h2>

          <div className="filter-row">

            <div className="search-box">

              <Search size={19} />

              <input
                placeholder="Search name, roll number or email..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />

            </div>

            <select
              value={departmentFilter}
              onChange={(e) => setDepartmentFilter(e.target.value)}
            >
              <option value="All">All Departments</option>
              <option value="CSE">CSE</option>
              <option value="IT">IT</option>
              <option value="ECE">ECE</option>
              <option value="EEE">EEE</option>
              <option value="MECH">MECH</option>
              <option value="CIVIL">CIVIL</option>
            </select>

          </div>

          {loading ? (

            <p>Loading students...</p>

          ) : filteredStudents.length === 0 ? (

            <p className="empty-message">
              No students found.
            </p>

          ) : (

            <div className="table-wrapper">

              <table>

                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Roll Number</th>
                    <th>Email</th>
                    <th>Department</th>
                    <th>Year</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>

                <tbody>

                  {filteredStudents.map((student) => (

                    <tr key={student._id}>

                      <td>
  <div className="student-name-cell">
    {student.profilePhoto ? (
      <img
        src={`http://localhost:5000${student.profilePhoto}`}
        alt={student.name}
        className="student-table-photo"
      />
    ) : (
      <div className="student-photo-placeholder">
        {student.name.charAt(0).toUpperCase()}
      </div>
    )}

    <span>{student.name}</span>
  </div>
</td>
                      <td>{student.rollNumber}</td>
                      <td>{student.email}</td>
                      <td>{student.department}</td>
                      <td>{student.year}</td>

                      <td>
                        <span
                          className={`status ${student.status.toLowerCase()}`}
                        >
                          {student.status}
                        </span>
                      </td>

                      <td>

                        <div className="action-buttons">

                          <button
                            className="edit-button"
                            onClick={() => handleEdit(student)}
                            title="Edit student"
                          >
                            <Pencil size={16} />
                          </button>

                          <button
                            className="delete-button"
                            onClick={() => handleDelete(student._id)}
                            title="Delete student"
                          >
                            <Trash2 size={16} />
                          </button>
                          <button
  type="button"
  onClick={() => {
    window.location.href = "/reports";
  }}
>
  <FileSpreadsheet size={17} />
  Reports
</button>

<button
  type="button"
  className="edit-button"
  onClick={() =>
    window.location.href = `/students/${student._id}/profile`
  }
>
  <Eye size={16} />
  View Profile
</button>
                        </div>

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

export default Dashboard;
