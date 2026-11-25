
const express = require("express");
const router = express.Router();

const protect = require("../middleware/auth");
const {
    getAttendanceReport
} = require("../controllers/reportController");

router.use(protect);

router.get("/", getAttendanceReport);

module.exports = router;
