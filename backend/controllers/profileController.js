const mongoose = require("mongoose");
const Student = require("../models/Student");
const Attendance = require("../models/Attendance");

// Get one student's profile and attendance history
const getStudentProfile = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid student ID"
            });
        }

        const student = await Student.findById(id).select("-__v");

        if (!student) {
            return res.status(404).json({
                success: false,
                message: "Student not found"
            });
        }

        const attendance = await Attendance.find({
            student: id
        })
            .select("date status")
            .sort({ date: -1 });

        const present = attendance.filter(
            (record) => record.status === "Present"
        ).length;

        const absent = attendance.filter(
            (record) => record.status === "Absent"
        ).length;

        const total = present + absent;

        const percentage = total > 0
            ? Number(((present / total) * 100).toFixed(2))
            : 0;

        return res.status(200).json({
            success: true,
            data: {
                student,
                attendance,
                summary: {
                    present,
                    absent,
                    total,
                    percentage
                }
            }
        });

    } catch (error) {
        console.error("Student profile error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to retrieve student profile"
        });
    }
};

module.exports = { getStudentProfile };