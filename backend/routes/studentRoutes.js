
const express = require("express");
const router = express.Router();
const {
    getStudentProfile
} = require("../controllers/profileController");

const protect = require("../middleware/auth");
const upload = require("../middleware/upload");
const { uploadStudentPhoto } = require("../controllers/photoController");

const {
    getStudents,
    createStudent,
    getStudent,
    updateStudent,
    deleteStudent
} = require("../controllers/studentController");

// All student routes require Admin login
router.use(protect);

router.post("/:id/photo", upload.single("photo"), uploadStudentPhoto);

router.get("/", getStudents);
router.post("/", createStudent);
router.get("/:id/profile", getStudentProfile);
router.get("/:id", getStudent);
router.put("/:id", updateStudent);
router.delete("/:id", deleteStudent);

module.exports = router;
