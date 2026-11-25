
const Student = require("../models/Student");
const fs = require("fs");
const path = require("path");

exports.uploadStudentPhoto = async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({
                success: false,
                message: "Please select a photo."
            });
        }

        const student = await Student.findById(req.params.id);

        if (!student) {
            fs.unlinkSync(req.file.path);

            return res.status(404).json({
                success: false,
                message: "Student not found."
            });
        }

        if (student.profilePhoto?.startsWith("/uploads/")) {
            const oldPath = path.join(
                __dirname,
                "../",
                student.profilePhoto.replace(/^\/+/, "")
            );

            if (fs.existsSync(oldPath)) {
                fs.unlinkSync(oldPath);
            }
        }

        student.profilePhoto = `/uploads/${req.file.filename}`;

        await student.save();

        res.status(200).json({
            success: true,
            message: "Photo uploaded successfully.",
            data: student
        });

    } catch (error) {
        if (req.file && fs.existsSync(req.file.path)) {
            fs.unlinkSync(req.file.path);
        }

        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};
