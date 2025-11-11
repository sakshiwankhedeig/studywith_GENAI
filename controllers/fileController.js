const File = require("../models/File");
const { uploadToCloudinary } = require("../utils/cloudinary");
const { generateSummary, generateQuiz } = require("../utils/gemini");

// Upload file (Teacher only)
exports.uploadFile = async (req, res) => {
  try {
    const { title, description, subject } = req.body;

    if (!title || !subject || !req.file) {
      return res.status(400).json({
        success: false,
        message: "Please provide title, subject, and file",
      });
    }

    const allowedTypes = ["pdf", "docx", "ppt"];
    const fileExtension = req.file.originalname.split(".").pop().toLowerCase();

    if (!allowedTypes.includes(fileExtension)) {
      return res.status(400).json({
        success: false,
        message: "Only PDF, DOCX, and PPT files are allowed",
      });
    }
    const cloudinaryResult = await uploadToCloudinary(req.file);

    const file = new File({
      title,
      description: description || "",
      subject,
      fileUrl: cloudinaryResult.url,
      fileType: fileExtension,
      createdBy: req.user.id,
      fileName: cloudinaryResult.fileName,
      publicId: cloudinaryResult.publicId,
    });

    await file.save();
    await file.populate("createdBy", "name email");

    res.status(201).json({
      success: true,
      message: "File uploaded successfully",
      file,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "File upload failed",
      error: error.message,
    });
  }
};

// Get all files (Students see all, Teachers see their own)
exports.getFiles = async (req, res) => {
  try {
    let query = {};

    if (req.user.role === "Teacher") {
      query.createdBy = req.user.id;
    }

    const files = await File.find(query)
      .populate("createdBy", "name email")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: files.length,
      files,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch files",
      error: error.message,
    });
  }
};

exports.getFileById = async (req, res) => {
  try {
    const file = await File.findById(req.params.id).populate("createdBy", "name email");

    if (!file) {
      return res.status(404).json({
        success: false,
        message: "File not found",
      });
    }

    res.status(200).json({
      success: true,
      file,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch file",
      error: error.message,
    });
  }
};

exports.getFileSummary = async (req, res) => {
  try {
    const file = await File.findById(req.params.id);

    if (!file) {
      return res.status(404).json({
        success: false,
        message: "File not found",
      });
    }

    const summary = await generateSummary(file.fileUrl, file.fileType, file.title);

    res.status(200).json({
      success: true,
      fileId: file._id,
      title: file.title,
      summary,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to generate summary",
      error: error.message,
    });
  }
};

exports.getFileQuiz = async (req, res) => {
  try {
    const file = await File.findById(req.params.id);

    if (!file) {
      return res.status(404).json({
        success: false,
        message: "File not found",
      });
    }

    const quiz = await generateQuiz(file.fileUrl, file.fileType, file.title);

    res.status(200).json({
      success: true,
      fileId: file._id,
      title: file.title,
      quiz,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to generate quiz",
      error: error.message,
    });
  }
};
