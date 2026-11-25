
import { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate, useParams } from "react-router-dom";

import {
  GraduationCap,
  ArrowLeft,
  User,
  Mail,
  Phone,
  MapPin,
  Calendar,
  BookOpen,
  CheckCircle,
  XCircle,
  Clock,
  LogOut,
  Edit,
  Save,
  X,
  Upload
} from "lucide-react";


const API_URL = "http://localhost:5000/api";

function StudentProfile() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [student, setStudent] = useState(null);
  const [attendance, setAttendance] = useState([]);
  const [summary, setSummary] = useState({
    present: 0, absent: 0, total: 0, percentage: 0
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [form, setForm] = useState({});

  const [selectedPhoto, setSelectedPhoto] = useState(null);
const [photoPreview, setPhotoPreview] = useState("");
const [photoMessage, setPhotoMessage] = useState("");

  const token = localStorage.getItem("adminToken");

  const authConfig = {
    headers: { Authorization: `Bearer ${token}` }
  };

  const loadProfile = async () => {
    if (!token) {
      navigate("/login");
      return;
    }

    try {
      setLoading(true);
      setError("");

      const response = await axios.get(
        `${API_URL}/students/${id}/profile`,
        authConfig
      );

      const data = response.data.data;

      setStudent(data.student);
      setForm({
        name: data.student.name || "",
        rollNumber: data.student.rollNumber || "",
        email: data.student.email || "",
        phone: data.student.phone || "",
        dateOfBirth: data.student.dateOfBirth
          ? new Date(data.student.dateOfBirth).toISOString().slice(0, 10)
          : "",
        gender: data.student.gender || "",
        address: data.student.address || "",
        department: data.student.department || "",
        year: data.student.year || 1,
        status: data.student.status || "Active",
        profilePhoto: data.student.profilePhoto || ""
      });

      setAttendance(data.attendance || []);

      setSummary({
        present: data.summary.present || 0,
        absent: data.summary.absent || 0,
        total: data.summary.total || 0,
        percentage: data.summary.percentage || 0
      });

    } catch (err) {
      if (err.response?.status === 401) {
        localStorage.removeItem("adminToken");
        localStorage.removeItem("adminUser");
        navigate("/login");
        return;
      }

      setError(
        err.response?.data?.message || "Unable to load student profile."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProfile();
  }, [id]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((previous) => ({ ...previous, [name]: value }));
  };

  const saveProfile = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMessage("");

    try {
      const payload = {
        ...form,
        year: Number(form.year),
        dateOfBirth: form.dateOfBirth || null
      };

      const response = await axios.put(
        `${API_URL}/students/${id}`,
        payload,
        authConfig
      );

      setStudent(response.data.data);
      setEditing(false);
      setMessage("Student profile updated successfully!");
      await loadProfile();

    } catch (err) {
      setMessage(
        err.response?.data?.message || "Unable to update student profile."
      );
    } finally {
      setSaving(false);
    }
  };

  const cancelEdit = () => {
    if (student) {
      setForm({
        name: student.name || "",
        rollNumber: student.rollNumber || "",
        email: student.email || "",
        phone: student.phone || "",
        dateOfBirth: student.dateOfBirth
          ? new Date(student.dateOfBirth).toISOString().slice(0, 10)
          : "",
        gender: student.gender || "",
        address: student.address || "",
        department: student.department || "",
        year: student.year || 1,
        status: student.status || "Active",
        profilePhoto: student.profilePhoto || ""
      });
    }

    setEditing(false);
    setMessage("");
  };

  const handlePhotoChange = (e) => {
  const file = e.target.files[0];

  if (!file) return;

  const allowedTypes = ["image/jpeg", "image/png", "image/webp"];

  if (!allowedTypes.includes(file.type)) {
    setPhotoMessage("Only JPG, PNG and WEBP images are allowed.");
    return;
  }

  if (file.size > 2 * 1024 * 1024) {
    setPhotoMessage("Photo size must be less than 2 MB.");
    return;
  }

  setSelectedPhoto(file);
  setPhotoPreview(URL.createObjectURL(file));
  setPhotoMessage("");
};

const uploadPhoto = async () => {
  if (!selectedPhoto) {
    setPhotoMessage("Please select a photo first.");
    return;
  }

  try {
    const formData = new FormData();
    formData.append("photo", selectedPhoto);

    const response = await axios.post(
      `${API_URL}/students/${id}/photo`,
      formData,
      authConfig
    );

    const updatedStudent = response.data.data;

    setStudent(updatedStudent);
    setForm((previous) => ({
      ...previous,
      profilePhoto: updatedStudent.profilePhoto
    }));

    setSelectedPhoto(null);
    setPhotoPreview("");
    setPhotoMessage("Photo uploaded successfully!");

  } catch (err) {
    setPhotoMessage(
      err.response?.data?.message || "Photo upload failed."
    );
  }
};

  const logout = () => {
    localStorage.removeItem("adminToken");
    localStorage.removeItem("adminUser");
    navigate("/login");
  };

  if (loading) {
    return <div className="dashboard-container">Loading student profile...</div>;
  }

  if (error || !student) {
    return (
      <div className="dashboard-container">
        <p className="error-message">{error || "Student not found."}</p>
        <button onClick={() => navigate("/dashboard")}>Back to Dashboard</button>
      </div>
    );
  }

  const field = (label, name, type = "text", required = false) => (
    <label className="edit-field">
      <span>{label}</span>
      <input
        type={type}
        name={name}
        value={form[name] ?? ""}
        onChange={handleChange}
        required={required}
      />
    </label>
  );

  return (
    <div className="dashboard-page">
      <header className="navbar">
        <div className="logo">
          <GraduationCap size={30} />
          Student Management
        </div>

        <div className="navbar-actions">
          <button onClick={() => navigate("/dashboard")}>
            <ArrowLeft size={17} /> Dashboard
          </button>
          <button onClick={logout}>
            <LogOut size={17} /> Logout
          </button>
        </div>
      </header>

      <main className="dashboard-container">
        <section className="dashboard-heading">
          <div>
            <p className="eyebrow">STUDENT DETAILS</p>
            <h1>Student Profile</h1>
            <p>Personal, academic and attendance information.</p>
          </div>

          <div className="photo-upload-section">
  <div className="profile-avatar">
    {(photoPreview || student.profilePhoto) ? (
      <img
        src={
          photoPreview ||
          (student.profilePhoto.startsWith("http")
            ? student.profilePhoto
            : `http://localhost:5000${student.profilePhoto}`)
        }
        alt={student.name}
      />
    ) : (
      <User size={45} />
    )}
  </div>

  <input
    type="file"
    id="studentPhoto"
    accept="image/png,image/jpeg,image/webp"
    onChange={handlePhotoChange}
    hidden
  />

  <label htmlFor="studentPhoto" className="photo-select-button">
    <Upload size={16} /> Choose Photo
  </label>

  {selectedPhoto && (
    <button
      type="button"
      className="photo-upload-button"
      onClick={uploadPhoto}
    >
      Upload Photo
    </button>
  )}

  {photoMessage && (
    <p className="photo-message">{photoMessage}</p>
  )}
</div>
        </section>

        {message && <p className="profile-message">{message}</p>}

        <section className="student-list-card">
          <div className="profile-section-heading">
            <h2>Personal & Academic Information</h2>

            {!editing && (
              <button
                className="edit-profile-button"
                onClick={() => {
                  setMessage("");
                  setEditing(true);
                }}
              >
                <Edit size={17} /> Edit Profile
              </button>
            )}
          </div>

          {editing ? (
            <form onSubmit={saveProfile}>
              <div className="edit-form-grid">
                {field("Full Name", "name", "text", true)}
                {field("Roll Number", "rollNumber", "text", true)}
                {field("Email Address", "email", "email", true)}
                {field("Phone Number", "phone", "tel")}
                {field("Date of Birth", "dateOfBirth", "date")}

                <label className="edit-field">
                  <span>Gender</span>
                  <select name="gender" value={form.gender} onChange={handleChange}>
                    <option value="">Select Gender</option>
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>
                </label>

                {field("Department", "department", "text", true)}

                <label className="edit-field">
                  <span>Academic Year</span>
                  <select name="year" value={form.year} onChange={handleChange}>
                    {[1, 2, 3, 4, 5].map((year) => (
                      <option key={year} value={year}>Year {year}</option>
                    ))}
                  </select>
                </label>

                <label className="edit-field">
                  <span>Status</span>
                  <select name="status" value={form.status} onChange={handleChange}>
                    <option value="Active">Active</option>
                    <option value="Inactive">Inactive</option>
                  </select>
                </label>

                {field("Profile Photo URL", "profilePhoto")}
                
                <label className="edit-field full-width">
                  <span>Address</span>
                  <textarea
                    name="address"
                    value={form.address}
                    onChange={handleChange}
                    rows="3"
                  />
                </label>
              </div>

              <div className="edit-actions">
                <button type="submit" disabled={saving}>
                  <Save size={17} />
                  {saving ? "Saving..." : "Save Changes"}
                </button>

                <button type="button" onClick={cancelEdit} disabled={saving}>
                  <X size={17} /> Cancel
                </button>
              </div>
            </form>
          ) : (
            <div className="profile-grid">
              <div className="profile-item">
                <User /><div><span>Full Name</span><strong>{student.name}</strong></div>
              </div>
              <div className="profile-item">
                <Mail /><div><span>Email Address</span><strong>{student.email}</strong></div>
              </div>
              <div className="profile-item">
                <Phone /><div><span>Phone Number</span><strong>{student.phone || "Not provided"}</strong></div>
              </div>
              <div className="profile-item">
                <Calendar /><div><span>Date of Birth</span><strong>{student.dateOfBirth ? new Date(student.dateOfBirth).toLocaleDateString() : "Not provided"}</strong></div>
              </div>
              <div className="profile-item">
                <User /><div><span>Gender</span><strong>{student.gender || "Not provided"}</strong></div>
              </div>
              <div className="profile-item">
                <MapPin /><div><span>Address</span><strong>{student.address || "Not provided"}</strong></div>
              </div>
              <div className="profile-item">
                <BookOpen /><div><span>Roll Number</span><strong>{student.rollNumber}</strong></div>
              </div>
              <div className="profile-item">
                <GraduationCap /><div><span>Department</span><strong>{student.department}</strong></div>
              </div>
              <div className="profile-item">
                <BookOpen /><div><span>Academic Year</span><strong>Year {student.year}</strong></div>
              </div>
              <div className="profile-item">
                <CheckCircle /><div><span>Status</span><strong>{student.status}</strong></div>
              </div>
            </div>
          )}
        </section>

        <section className="attendance-summary">
          <div className="total-card">
            <CheckCircle size={26} />
            <div><h2>{summary.present}</h2><p>Present</p></div>
          </div>
          <div className="total-card">
            <XCircle size={26} />
            <div><h2>{summary.absent}</h2><p>Absent</p></div>
          </div>
          <div className="total-card">
            <Clock size={26} />
            <div><h2>{summary.total}</h2><p>Total Records</p></div>
          </div>
          <div className="total-card">
            <GraduationCap size={26} />
            <div><h2>{summary.percentage}%</h2><p>Attendance</p></div>
          </div>
        </section>

        <section className="student-list-card">
          <h2>Attendance History</h2>

          {attendance.length === 0 ? (
            <p className="empty-message">No attendance records available.</p>
          ) : (
            <div className="table-wrapper">
              <table>
                <thead>
                  <tr><th>S.No</th><th>Date</th><th>Status</th></tr>
                </thead>
                <tbody>
                  {attendance.map((record, index) => (
                    <tr key={record._id}>
                      <td>{index + 1}</td>
                      <td>{new Date(record.date).toLocaleDateString()}</td>
                      <td>
                        <span className={`status ${record.status.toLowerCase()}`}>
                          {record.status}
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

export default StudentProfile;
