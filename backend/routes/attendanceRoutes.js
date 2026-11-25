
const express = require("express");
const router = express.Router();

const protect = require("../middleware/auth");

const {
    markAttendance,
    getAttendance
} = require("../controllers/attendanceController");

// Require admin login for all attendance routes
router.use(protect);

// Mark or update attendance
router.post("/", markAttendance);

// View attendance records
router.get("/", getAttendance);

module.exports = router;
