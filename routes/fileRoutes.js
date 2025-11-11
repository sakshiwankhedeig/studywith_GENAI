const express = require("express");
const multer = require("multer");
const {
  uploadFile,
  getFiles,
  getFileById,
  getFileSummary,
  getFileQuiz,
} = require("../controllers/fileController");
const { protect, authorize } = require("../middleware/auth");

const router = express.Router();

// Use memory storage for Vercel/serverless compatibility
const storage = multer.memoryStorage();

const upload = multer({
  storage: storage,
  limits: {
    fileSize: 50 * 1024 * 1024, // 50MB limit
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = /pdf|docx|ppt/;
    const ext = allowedTypes.test(file.originalname.split(".").pop().toLowerCase());
    if (ext) {
      return cb(null, true);
    } else {
      cb(new Error("Only PDF, DOCX, and PPT files are allowed"));
    }
  },
});

router.get("/", protect, getFiles);
router.get("/:id", protect, getFileById);
router.get("/:id/summary", protect, getFileSummary);
router.get("/:id/quiz", protect, getFileQuiz);

router.post("/", protect, authorize("Teacher"), upload.single("file"), uploadFile);

module.exports = router;
