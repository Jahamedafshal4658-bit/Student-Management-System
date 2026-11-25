const bcrypt = require("bcryptjs");
const User = require("../models/User");
const jwt = require("jsonwebtoken");

const Attendance = require("../models/Attendance");
const Student = require("../models/Student");

// Mark or update attendance
const markAttendance = async (req, res) => {
    try {
        const { studentId, date, status } = req.body;

        if (!studentId || !date || !status) {
            return res.status(400).json({
                success: false,
                message: "Student ID, date and status are required"
            });
        }

        if (!["Present", "Absent"].includes(status)) {
            return res.status(400).json({
                success: false,
                message: "Status must be Present or Absent"
            });
        }

        const student = await Student.findById(studentId);

        if (!student) {
            return res.status(404).json({
                success: false,
                message: "Student not found"
            });
        }

        const attendanceDate = new Date(date);

        if (Number.isNaN(attendanceDate.getTime())) {
            return res.status(400).json({
                success: false,
                message: "Invalid attendance date"
            });
        }

        // Normalize date to UTC midnight
        attendanceDate.setUTCHours(0, 0, 0, 0);

        const attendance = await Attendance.findOneAndUpdate(
            {
                student: studentId,
                date: attendanceDate
            },
            {
                $set: {
                    status,
                    markedBy: req.user.id
                }
            },
            {
                new: true,
                upsert: true,
                runValidators: true,
                setDefaultsOnInsert: true
            }
        );

        res.status(200).json({
            success: true,
            message: "Attendance saved successfully",
            data: attendance
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// Get attendance records
const getAttendance = async (req, res) => {
    try {
        const { date, studentId } = req.query;
        const filter = {};

        if (date) {
            const attendanceDate = new Date(date);

            if (Number.isNaN(attendanceDate.getTime())) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid attendance date"
                });
            }

            attendanceDate.setUTCHours(0, 0, 0, 0);
            const nextDay = new Date(attendanceDate);
            nextDay.setUTCDate(nextDay.getUTCDate() + 1);

            filter.date = {
                $gte: attendanceDate,
                $lt: nextDay
            };
        }

        if (studentId) {
            filter.student = studentId;
        }

        const records = await Attendance.find(filter)
            .populate("student", "name rollNumber department")
            .sort({ date: -1 });

        res.status(200).json({
            success: true,
            count: records.length,
            data: records
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

module.exports = {
    markAttendance,
    getAttendance
};
