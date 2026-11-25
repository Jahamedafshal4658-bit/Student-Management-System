
/* ==================================================
   EDUMANAGE - STUDENT MANAGEMENT SYSTEM
   Complete JavaScript Application
   Version: 2.0
================================================== */

document.addEventListener("DOMContentLoaded", function () {

    /* ==============================================
       1. LOGIN SYSTEM
    ============================================== */

    const loginForm = document.getElementById("loginForm");

    if (loginForm) {
        loginForm.addEventListener("submit", function (e) {
            e.preventDefault();

            const username = document.getElementById("username").value.trim();
            const password = document.getElementById("password").value;

            const savedUsername =
                localStorage.getItem("adminUsername") || "admin";

            const savedPassword =
                localStorage.getItem("adminPassword") || "1234";

            if (username === savedUsername && password === savedPassword) {
                localStorage.setItem("isLoggedIn", "true");
                window.location.href = "dashboard.html";
            } else {
                alert("Invalid Username or Password");
            }
        });
    }

    /* ==============================================
       2. DASHBOARD PROTECTION
    ============================================== */

    const isDashboard =
        window.location.pathname.endsWith("dashboard.html");

    if (!isDashboard) return;

    if (localStorage.getItem("isLoggedIn") !== "true") {
        window.location.href = "login.html";
        return;
    }

    /* ==============================================
       3. LOGOUT
    ============================================== */

    const logoutBtn = document.getElementById("logoutBtn");

    if (logoutBtn) {
        logoutBtn.style.cursor = "pointer";

        logoutBtn.addEventListener("click", function () {
            if (confirm("Are you sure you want to logout?")) {
                localStorage.removeItem("isLoggedIn");
                window.location.href = "login.html";
            }
        });
    }

    /* ==============================================
       4. HTML ELEMENTS
    ============================================== */

    const mainContent = document.querySelector(".main-content");
    const pageTitle = document.querySelector(".topbar h1");

    const sidebarItems = document.querySelectorAll(".sidebar ul li");

    const cards = document.querySelector(".cards");
    const studentFormSection = document.querySelector(".student-form");
    const searchSection = document.querySelector(".search-box");
    const tableSection = document.querySelector(".table-section");

    const studentForm = document.getElementById("studentForm");
    const studentTable = document.getElementById("studentTable");
    const searchInput = document.getElementById("searchInput");

    const totalStudentsElement =
        document.getElementById("totalStudents");

    /* ==============================================
       5. STUDENT DATA
    ============================================== */

    let students = [];

    try {
        students = JSON.parse(localStorage.getItem("students")) || [];

        if (!Array.isArray(students)) {
            students = [];
        }
    } catch (error) {
        students = [];
    }

    function saveStudents() {
        localStorage.setItem("students", JSON.stringify(students));
    }

    /* ==============================================
       6. HELPER FUNCTION
    ============================================== */

    function escapeHTML(value) {
        return String(value ?? "").replace(/[&<>"']/g, function (char) {
            return {
                "&": "&amp;",
                "<": "&lt;",
                ">": "&gt;",
                '"': "&quot;",
                "'": "&#039;"
            }[char];
        });
    }

    function showNotification(message) {
        const toast = document.getElementById("toast");

        if (toast) {
            toast.textContent = message;
            toast.classList.add("show");

            setTimeout(function () {
                toast.classList.remove("show");
            }, 2500);
        } else {
            alert(message);
        }
    }

    /* ==============================================
       7. DASHBOARD STATISTICS
    ============================================== */

    function updateDashboard() {
        const total = students.length;

        const active = students.filter(function (student) {
            return student.status !== "Inactive";
        }).length;

        const departments = new Set(
            students.map(function (student) {
                return String(student.department || "").toLowerCase();
            })
        );

        if (totalStudentsElement) {
            totalStudentsElement.textContent = total;
        }

        const cardValues = document.querySelectorAll(".cards .card h2");

        if (cardValues[1]) {
            cardValues[1].textContent = active;
        }

        if (cardValues[2]) {
            cardValues[2].textContent = departments.size;
        }

        updateReports();
        updateSettingsCount();
    }

    /* ==============================================
       8. RENDER STUDENT LIST
    ============================================== */

    function renderStudents(keyword = "") {
        if (!studentTable) return;

        studentTable.innerHTML = "";

        const filteredStudents = students.filter(function (student) {

            const searchText = [
                student.name,
                student.roll,
                student.email,
                student.department
            ].join(" ").toLowerCase();

            return searchText.includes(keyword.toLowerCase());
        });

        if (filteredStudents.length === 0) {
            studentTable.innerHTML = `
                <tr>
                    <td colspan="5" style="text-align:center;padding:20px;">
                        No students found.
                    </td>
                </tr>
            `;
        }

        filteredStudents.forEach(function (student) {

            const index = students.indexOf(student);

            const row = document.createElement("tr");

            row.innerHTML = `
                <td>${escapeHTML(student.name)}</td>
                <td>${escapeHTML(student.roll)}</td>
                <td>${escapeHTML(student.email)}</td>
                <td>${escapeHTML(student.department)}</td>
                <td>
                    <button
                        type="button"
                        class="edit-btn"
                        data-index="${index}">
                        Edit
                    </button>

                    <button
                        type="button"
                        class="delete-btn"
                        data-index="${index}">
                        Delete
                    </button>
                </td>
            `;

            studentTable.appendChild(row);
        });

        updateDashboard();
    }

    /* ==============================================
       9. ADD STUDENT
    ============================================== */

    if (studentForm) {

        studentForm.addEventListener("submit", function (e) {

            e.preventDefault();

            const name =
                document.getElementById("name").value.trim();

            const roll =
                document.getElementById("roll").value.trim();

            const email =
                document.getElementById("email").value.trim();

            const department =
                document.getElementById("department").value.trim();

            if (!name || !roll || !email || !department) {
                showNotification("Please fill all fields.");
                return;
            }

            const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

            if (!emailPattern.test(email)) {
                showNotification("Please enter a valid email.");
                return;
            }

            const duplicateRoll = students.some(function (student) {
                return student.roll.toLowerCase() === roll.toLowerCase();
            });

            if (duplicateRoll) {
                showNotification("Roll Number already exists.");
                return;
            }

            const duplicateEmail = students.some(function (student) {
                return student.email.toLowerCase() === email.toLowerCase();
            });

            if (duplicateEmail) {
                showNotification("Email already exists.");
                return;
            }

            students.push({
                id: Date.now(),
                name: name,
                roll: roll,
                email: email,
                department: department,
                status: "Active"
            });

            saveStudents();

            studentForm.reset();

            renderStudents();

            showNotification("Student added successfully!");

            showPage("student-list");
        });
    }

    /* ==============================================
       10. EDIT AND DELETE STUDENT
    ============================================== */

    if (studentTable) {

        studentTable.addEventListener("click", function (e) {

            const index = Number(e.target.dataset.index);

            if (!Number.isInteger(index) || !students[index]) {
                return;
            }

            // DELETE STUDENT

            if (e.target.classList.contains("delete-btn")) {

                const confirmDelete = confirm(
                    "Are you sure you want to delete this student?"
                );

                if (!confirmDelete) return;

                students.splice(index, 1);

                saveStudents();

                renderStudents(searchInput?.value || "");

                showNotification("Student deleted successfully!");
            }

            // EDIT STUDENT

            if (e.target.classList.contains("edit-btn")) {

                const student = students[index];

                const newName = prompt(
                    "Student Name:",
                    student.name
                );

                if (newName === null) return;

                const newRoll = prompt(
                    "Roll Number:",
                    student.roll
                );

                if (newRoll === null) return;

                const newEmail = prompt(
                    "Email Address:",
                    student.email
                );

                if (newEmail === null) return;

                const newDepartment = prompt(
                    "Department:",
                    student.department
                );

                if (newDepartment === null) return;

                const name = newName.trim();
                const roll = newRoll.trim();
                const email = newEmail.trim();
                const department = newDepartment.trim();

                if (!name || !roll || !email || !department) {
                    showNotification("All fields are required.");
                    return;
                }

                const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

                if (!emailPattern.test(email)) {
                    showNotification("Invalid email address.");
                    return;
                }

                const duplicateRoll = students.some(function (s, i) {
                    return i !== index &&
                        s.roll.toLowerCase() === roll.toLowerCase();
                });

                if (duplicateRoll) {
                    showNotification("Roll Number already exists.");
                    return;
                }

                const duplicateEmail = students.some(function (s, i) {
                    return i !== index &&
                        s.email.toLowerCase() === email.toLowerCase();
                });

                if (duplicateEmail) {
                    showNotification("Email already exists.");
                    return;
                }

                students[index] = {
                    ...student,
                    name: name,
                    roll: roll,
                    email: email,
                    department: department
                };

                saveStudents();

                renderStudents(searchInput?.value || "");

                showNotification("Student updated successfully!");
            }
        });
    }

    /* ==============================================
       11. STUDENT SEARCH
    ============================================== */

    if (searchInput) {

        searchInput.addEventListener("input", function () {
            renderStudents(this.value);
        });
    }

    /* ==============================================
       12. REPORTS PAGE
    ============================================== */

    let reportsSection = document.getElementById("reportsSection");

    if (!reportsSection && mainContent) {

        reportsSection = document.createElement("section");

        reportsSection.id = "reportsSection";
        reportsSection.className = "content-section";

        reportsSection.innerHTML = `

            <div class="pro-page-header">

                <div>
                    <h2>Student Reports</h2>
                    <p>Analyze student records and department performance.</p>
                </div>

                <div class="pro-actions">

                    <button type="button"
                        id="refreshReportBtn"
                        class="pro-btn secondary">

                        <i class="fa-solid fa-rotate"></i>
                        Refresh

                    </button>

                    <button type="button"
                        id="printReportBtn"
                        class="pro-btn secondary">

                        <i class="fa-solid fa-print"></i>
                        Print

                    </button>

                    <button type="button"
                        id="exportReportBtn"
                        class="pro-btn primary">

                        <i class="fa-solid fa-download"></i>
                        Export CSV

                    </button>

                </div>

            </div>

            <div class="report-stats">

                <div class="report-card">
                    <div class="report-icon blue">
                        <i class="fa-solid fa-users"></i>
                    </div>
                    <div>
                        <p>Total Students</p>
                        <h2 id="reportTotal">0</h2>
                    </div>
                </div>

                <div class="report-card">
                    <div class="report-icon green">
                        <i class="fa-solid fa-user-check"></i>
                    </div>
                    <div>
                        <p>Active Students</p>
                        <h2 id="reportActive">0</h2>
                    </div>
                </div>

                <div class="report-card">
                    <div class="report-icon orange">
                        <i class="fa-solid fa-user-xmark"></i>
                    </div>
                    <div>
                        <p>Inactive Students</p>
                        <h2 id="reportInactive">0</h2>
                    </div>
                </div>

                <div class="report-card">
                    <div class="report-icon purple">
                        <i class="fa-solid fa-building"></i>
                    </div>
                    <div>
                        <p>Departments</p>
                        <h2 id="reportDepartments">0</h2>
                    </div>
                </div>

            </div>

            <div class="pro-panel">

                <div class="pro-panel-heading">
                    <div>
                        <h3>Department Overview</h3>
                        <p>Student distribution across departments.</p>
                    </div>
                </div>

                <div id="departmentReport"
                    class="department-chart"></div>

            </div>

            <div class="pro-panel">

                <div class="pro-panel-heading">
                    <div>
                        <h3>Student Records</h3>
                        <p>Complete student report.</p>
                    </div>

                    <input
                        type="search"
                        id="reportSearch"
                        class="pro-search"
                        placeholder="Search report...">
                </div>

                <div class="pro-table-wrap">

                    <table class="pro-table">

                        <thead>
                            <tr>
                                <th>Name</th>
                                <th>Roll Number</th>
                                <th>Email</th>
                                <th>Department</th>
                                <th>Status</th>
                            </tr>
                        </thead>

                        <tbody id="reportTableBody"></tbody>

                    </table>

                </div>

            </div>
        `;

        mainContent.appendChild(reportsSection);
    }

    /* ==============================================
       13. UPDATE REPORTS
    ============================================== */

    function updateReports() {

        const total = students.length;

        const active = students.filter(function (student) {
            return student.status !== "Inactive";
        }).length;

        const inactive = total - active;

        const departments = {};

        students.forEach(function (student) {

            const department = student.department || "Other";

            departments[department] =
                (departments[department] || 0) + 1;
        });

        const setText = function (id, value) {
            const element = document.getElementById(id);

            if (element) {
                element.textContent = value;
            }
        };

        setText("reportTotal", total);
        setText("reportActive", active);
        setText("reportInactive", inactive);
        setText("reportDepartments", Object.keys(departments).length);

        const chart = document.getElementById("departmentReport");

        if (chart) {

            if (total === 0) {

                chart.innerHTML = `
                    <p class="empty-report">
                        No student data available. Add students to view reports.
                    </p>
                `;

            } else {

                chart.innerHTML = Object.entries(departments)
                    .map(function ([name, count]) {

                        const percentage = Math.round(
                            (count / total) * 100
                        );

                        return `

                            <div class="department-item">

                                <div class="department-info">

                                    <strong>${escapeHTML(name)}</strong>

                                    <span>
                                        ${count} students (${percentage}%)
                                    </span>

                                </div>

                                <div class="progress-track">

                                    <div
                                        class="progress-fill"
                                        style="width:${percentage}%">
                                    </div>

                                </div>

                            </div>

                        `;
                    }).join("");
            }
        }

        renderReportTable();
    }

    /* ==============================================
       14. REPORT TABLE
    ============================================== */

    function renderReportTable(keyword = "") {

        const body = document.getElementById("reportTableBody");

        if (!body) return;

        const filtered = students.filter(function (student) {

            const content = [
                student.name,
                student.roll,
                student.email,
                student.department
            ].join(" ").toLowerCase();

            return content.includes(keyword.toLowerCase());
        });

        if (filtered.length === 0) {

            body.innerHTML = `
                <tr>
                    <td colspan="5" class="empty-report">
                        No matching records found.
                    </td>
                </tr>
            `;

            return;
        }

        body.innerHTML = filtered.map(function (student) {

            const status =
                student.status === "Inactive" ? "Inactive" : "Active";

            return `

                <tr>

                    <td>${escapeHTML(student.name)}</td>

                    <td>${escapeHTML(student.roll)}</td>

                    <td>${escapeHTML(student.email)}</td>

                    <td>${escapeHTML(student.department)}</td>

                    <td>
                        <span class="status-pill ${status.toLowerCase()}">
                            ${status}
                        </span>
                    </td>

                </tr>

            `;

        }).join("");
    }

    /* ==============================================
       15. REPORT BUTTONS
    ============================================== */

    document.addEventListener("input", function (e) {

        if (e.target.id === "reportSearch") {
            renderReportTable(e.target.value);
        }

    });

    document.addEventListener("click", function (e) {

        if (e.target.closest("#refreshReportBtn")) {

            updateReports();

            showNotification("Reports refreshed successfully.");
        }

        if (e.target.closest("#exportReportBtn")) {
            exportCSV();
        }

        if (e.target.closest("#printReportBtn")) {
            window.print();
        }

    });

    /* ==============================================
       16. EXPORT CSV
    ============================================== */

    function exportCSV() {

        if (students.length === 0) {

            showNotification("No student records to export.");

            return;
        }

        const rows = [

            ["Name", "Roll Number", "Email", "Department", "Status"],

            ...students.map(function (student) {

                return [
                    student.name,
                    student.roll,
                    student.email,
                    student.department,
                    student.status || "Active"
                ];

            })

        ];

        const csv = rows.map(function (row) {

            return row.map(function (value) {

                return '"' +
                    String(value ?? "").replace(/"/g, '""') +
                    '"';

            }).join(",");

        }).join("\r\n");

        const blob = new Blob(
            ["\uFEFF" + csv],
            { type: "text/csv;charset=utf-8;" }
        );

        const url = URL.createObjectURL(blob);

        const link = document.createElement("a");

        link.href = url;
        link.download = "EduManage-Student-Report.csv";

        document.body.appendChild(link);

        link.click();

        link.remove();

        URL.revokeObjectURL(url);

        showNotification("CSV report downloaded successfully!");
    }

    /* ==============================================
       17. SETTINGS PAGE
    ============================================== */

    let settingsSection = document.getElementById("settingsSection");

    if (!settingsSection && mainContent) {

        settingsSection = document.createElement("section");

        settingsSection.id = "settingsSection";
        settingsSection.className = "content-section";

        settingsSection.innerHTML = `

            <div class="pro-page-header">

                <div>
                    <h2>Settings</h2>
                    <p>Manage your account and application preferences.</p>
                </div>

                <span class="settings-label">
                    <i class="fa-solid fa-shield-halved"></i>
                    Admin Control
                </span>

            </div>

            <div class="settings-grid">

                <!-- ADMIN ACCOUNT -->

                <div class="pro-panel settings-panel">

                    <div class="settings-heading">

                        <div class="settings-icon blue">
                            <i class="fa-solid fa-user-shield"></i>
                        </div>

                        <div>
                            <h3>Admin Account</h3>
                            <p>Update administrator login details.</p>
                        </div>

                    </div>

                    <form id="adminSettingsForm">

                        <label for="adminUsername">
                            Admin Username
                        </label>

                        <input
                            type="text"
                            id="adminUsername"
                            minlength="3"
                            required>

                        <label for="adminPassword">
                            New Password
                        </label>

                        <input
                            type="password"
                            id="adminPassword"
                            placeholder="Enter new password"
                            minlength="4"
                            required>

                        <label for="confirmAdminPassword">
                            Confirm Password
                        </label>

                        <input
                            type="password"
                            id="confirmAdminPassword"
                            placeholder="Confirm new password"
                            minlength="4"
                            required>

                        <button
                            type="submit"
                            class="pro-btn primary full-btn">

                            <i class="fa-solid fa-floppy-disk"></i>
                            Save Account

                        </button>

                    </form>

                </div>

                <!-- APPEARANCE -->

                <div class="pro-panel settings-panel">

                    <div class="settings-heading">

                        <div class="settings-icon purple">
                            <i class="fa-solid fa-palette"></i>
                        </div>

                        <div>
                            <h3>Appearance</h3>
                            <p>Customize dashboard appearance.</p>
                        </div>

                    </div>

                    <div class="setting-row">

                        <div>
                            <strong>Dark Mode</strong>
                            <p>Switch between light and dark themes.</p>
                        </div>

                        <label class="switch">

                            <input
                                type="checkbox"
                                id="darkModeSetting">

                            <span class="switch-slider"></span>

                        </label>

                    </div>

                    <div class="setting-row">

                        <div>
                            <strong>Current Theme</strong>
                            <p id="currentThemeText">Light Mode</p>
                        </div>

                        <i class="fa-solid fa-display setting-row-icon"></i>

                    </div>

                </div>

                <!-- DATA MANAGEMENT -->

                <div class="pro-panel settings-panel">

                    <div class="settings-heading">

                        <div class="settings-icon green">
                            <i class="fa-solid fa-database"></i>
                        </div>

                        <div>
                            <h3>Data Management</h3>
                            <p>Manage saved student records.</p>
                        </div>

                    </div>

                    <div class="data-summary">

                        <span>Total saved student records</span>

                        <strong id="settingsStudentCount">0</strong>

                    </div>

                    <button
                        type="button"
                        id="clearStudentsBtn"
                        class="pro-btn danger full-btn">

                        <i class="fa-solid fa-trash"></i>
                        Clear All Student Records

                    </button>

                    <p class="warning-text">
                        Warning: This permanently removes all student records
                        stored in this browser.
                    </p>

                </div>

                <!-- APPLICATION INFORMATION -->

                <div class="pro-panel settings-panel">

                    <div class="settings-heading">

                        <div class="settings-icon orange">
                            <i class="fa-solid fa-circle-info"></i>
                        </div>

                        <div>
                            <h3>Application Information</h3>
                            <p>About this application.</p>
                        </div>

                    </div>

                    <div class="info-row">
                        <span>Application</span>
                        <strong>EduManage</strong>
                    </div>

                    <div class="info-row">
                        <span>Version</span>
                        <strong>2.0.0</strong>
                    </div>

                    <div class="info-row">
                        <span>Storage</span>
                        <strong>Browser Local Storage</strong>
                    </div>

                    <div class="info-row">
                        <span>Access</span>
                        <strong>Administrator</strong>
                    </div>

                    <button
                        type="button"
                        id="resetSettingsBtn"
                        class="pro-btn secondary full-btn">

                        <i class="fa-solid fa-rotate-left"></i>
                        Reset Appearance

                    </button>

                </div>

            </div>
        `;

        mainContent.appendChild(settingsSection);
    }

    /* ==============================================
       18. LOAD SETTINGS
    ============================================== */

    function loadAdminSettings() {

        const usernameInput =
            document.getElementById("adminUsername");

        const passwordInput =
            document.getElementById("adminPassword");

        const confirmInput =
            document.getElementById("confirmAdminPassword");

        if (usernameInput) {
            usernameInput.value =
                localStorage.getItem("adminUsername") || "admin";
        }

        if (passwordInput) passwordInput.value = "";

        if (confirmInput) confirmInput.value = "";

        updateSettingsCount();
    }

    function updateSettingsCount() {

        const count =
            document.getElementById("settingsStudentCount");

        if (count) {
            count.textContent = students.length;
        }
    }

    /* ==============================================
       19. SAVE ADMIN ACCOUNT
    ============================================== */

    const adminSettingsForm =
        document.getElementById("adminSettingsForm");

    if (adminSettingsForm) {

        adminSettingsForm.addEventListener("submit", function (e) {

            e.preventDefault();

            const username =
                document.getElementById("adminUsername").value.trim();

            const password =
                document.getElementById("adminPassword").value;

            const confirmPassword =
                document.getElementById("confirmAdminPassword").value;

            if (username.length < 3) {

                showNotification("Username must have at least 3 characters.");

                return;
            }

            if (password.length < 4) {

                showNotification("Password must have at least 4 characters.");

                return;
            }

            if (password !== confirmPassword) {

                showNotification("Passwords do not match.");

                return;
            }

            localStorage.setItem("adminUsername", username);

            localStorage.setItem("adminPassword", password);

            showNotification(
                "Admin account saved. Use your new credentials next time."
            );

            loadAdminSettings();
        });
    }

    /* ==============================================
       20. DARK MODE / LIGHT MODE
    ============================================== */

    const darkModeSetting =
        document.getElementById("darkModeSetting");

    const currentThemeText =
        document.getElementById("currentThemeText");

    function applyTheme(isDark) {

        document.body.classList.toggle("dark-mode", isDark);

        localStorage.setItem(
            "eduDarkMode",
            isDark ? "true" : "false"
        );

        if (darkModeSetting) {
            darkModeSetting.checked = isDark;
        }

        if (currentThemeText) {
            currentThemeText.textContent =
                isDark ? "Dark Mode" : "Light Mode";
        }
    }

    applyTheme(localStorage.getItem("eduDarkMode") === "true");

    if (darkModeSetting) {

        darkModeSetting.addEventListener("change", function () {

            applyTheme(this.checked);

            showNotification(
                this.checked ? "Dark Mode enabled." : "Light Mode enabled."
            );

        });
    }

    /* ==============================================
       21. CLEAR STUDENT RECORDS
    ============================================== */

    const clearStudentsBtn =
        document.getElementById("clearStudentsBtn");

    if (clearStudentsBtn) {

        clearStudentsBtn.addEventListener("click", function () {

            const firstConfirm = confirm(
                "Are you sure you want to delete ALL student records?"
            );

            if (!firstConfirm) return;

            const secondConfirm = confirm(
                "This action cannot be undone. Confirm deletion?"
            );

            if (!secondConfirm) return;

            students = [];

            saveStudents();

            if (studentForm) {
                studentForm.reset();
            }

            if (searchInput) {
                searchInput.value = "";
            }

            renderStudents();

            updateReports();

            updateSettingsCount();

            showNotification("All student records cleared.");
        });
    }

    /* ==============================================
       22. RESET APPEARANCE
    ============================================== */

    const resetSettingsBtn =
        document.getElementById("resetSettingsBtn");

    if (resetSettingsBtn) {

        resetSettingsBtn.addEventListener("click", function () {

            const confirmation = confirm(
                "Reset appearance settings to Light Mode?"
            );

            if (!confirmation) return;

            applyTheme(false);

            showNotification("Appearance reset successfully.");
        });
    }

    /* ==============================================
       23. PAGE NAVIGATION
    ============================================== */

    function showPage(page) {

        const sections = [
            cards,
            studentFormSection,
            searchSection,
            tableSection,
            reportsSection,
            settingsSection
        ];

        sections.forEach(function (section) {

            if (section) {
                section.style.display = "none";
            }

        });

        const titles = {

            dashboard: "Dashboard",

            "add-student": "Add Student",

            "student-list": "Student List",

            reports: "Reports",

            settings: "Settings"

        };

        if (pageTitle) {
            pageTitle.textContent = titles[page] || "Dashboard";
        }

        if (page === "dashboard") {

            if (cards) cards.style.display = "grid";

            if (tableSection) tableSection.style.display = "block";

            renderStudents();
        }

        if (page === "add-student") {

            if (studentFormSection) {
                studentFormSection.style.display = "block";
            }
        }

        if (page === "student-list") {

            if (searchSection) {
                searchSection.style.display = "block";
            }

            if (tableSection) {
                tableSection.style.display = "block";
            }

            renderStudents();
        }

        if (page === "reports") {

            if (reportsSection) {
                reportsSection.style.display = "block";
            }

            updateReports();
        }

        if (page === "settings") {

            if (settingsSection) {
                settingsSection.style.display = "block";
            }

            loadAdminSettings();
        }

        // Active sidebar menu

        sidebarItems.forEach(function (item) {
            item.classList.remove("active");
        });

        const activeItem = Array.from(sidebarItems).find(function (item) {
            return item.dataset.page === page;
        });

        if (activeItem) {
            activeItem.classList.add("active");
        }
    }

    /* ==============================================
       24. SIDEBAR MENU EVENTS
    ============================================== */

    const menuPages = [
        "dashboard",
        "add-student",
        "student-list",
        "reports",
        "settings"
    ];

    let menuIndex = 0;

    sidebarItems.forEach(function (item) {

        if (item.id === "logoutBtn") return;

        const page = menuPages[menuIndex];

        menuIndex++;

        if (!page) return;

        item.dataset.page = page;

        item.style.cursor = "pointer";

        item.addEventListener("click", function () {

            showPage(page);

        });
    });

    /* ==============================================
       25. INITIALIZE APPLICATION
    ============================================== */

    renderStudents();

    updateDashboard();

    loadAdminSettings();

    showPage("dashboard");

    console.log("EduManage Student Management System loaded successfully.");

});
