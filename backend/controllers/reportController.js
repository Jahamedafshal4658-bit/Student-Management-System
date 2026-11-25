
const Attendance = require("../models/Attendance");
const Student = require("../models/Student");

// Get attendance report
const getAttendanceReport = async (req, res) => {
    try {
        const { startDate, endDate, studentId } = req.query;

        const filter = {};

        if (startDate || endDate) {
            filter.date = {};

            if (startDate) {
                filter.date.$gte = new Date(`${startDate}T00:00:00.000Z`);
            }

            if (endDate) {
                filter.date.$lte = new Date(`${endDate}T23:59:59.999Z`);
            }
        }

        if (studentId) {
            filter.student = studentId;
        }

        const records = await Attendance.find(filter)
            .populate("student", "name rollNumber department")
            .sort({ date: -1 });

        const students = await Student.find(
            studentId ? { _id: studentId } : {}
        );

        const report = students.map((student) => {
            const studentRecords = records.filter(
                (record) =>
                    record.student &&
                    record.student._id.toString() === student._id.toString()
            );

            const present = studentRecords.filter(
                (record) => record.status === "Present"
            ).length;

            const absent = studentRecords.filter(
                (record) => record.status === "Absent"
            ).length;

            const total = present + absent;

            return {
                studentId: student._id,
                name: student.name,
                rollNumber: student.rollNumber,
                department: student.department,
                present,
                absent,
                total,
                percentage: total > 0
                    ? Number(((present / total) * 100).toFixed(2))
                    : 0
            };
        });

        res.status(200).json({
            success: true,
            summary: {
                totalStudents: students.length,
                totalRecords: records.length,
                present: records.filter(
                    (record) => record.status === "Present"
                ).length,
                absent: records.filter(
                    (record) => record.status === "Absent"
                ).length
            },
            data: report
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Unable to generate attendance report",
            error: error.message
        });
    }
};

module.exports = { getAttendanceReport };
