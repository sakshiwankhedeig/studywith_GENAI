const { GoogleGenerativeAI } = require("@google/generative-ai");
const axios = require("axios");

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

const downloadFileBuffer = async url => {
  try {
    const response = await axios.get(url, { responseType: "arraybuffer" });
    return Buffer.from(response.data);
  } catch (error) {
    console.error("Error downloading file:", error);
    throw new Error("Failed to download file");
  }
};

const getMimeType = fileType => {
  switch (fileType) {
    case "docx":
      return "application/vnd.openxmlformats-officedocument.wordprocessingml.document";
    case "ppt":
      return "application/vnd.openxmlformats-officedocument.presentationml.presentation";
    case "pdf":
    default:
      return "application/pdf";
  }
};

const generateSummary = async (fileUrl, fileType, title) => {
  try {
    const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

    const fileBuffer = await downloadFileBuffer(fileUrl);
    const mimeType = getMimeType(fileType);

    const filePart = {
      inlineData: {
        data: fileBuffer.toString("base64"),
        mimeType: mimeType,
      },
    };

    const prompt = `
    Please provide a comprehensive summary of this document in 3-4 paragraphs.
    Focus on key points, main concepts, and important takeaways.
    `;

    const result = await model.generateContent([filePart, { text: prompt }]);
    return result.response.text();
  } catch (error) {
    console.error("Error generating summary:", error);
    throw new Error("Failed to generate summary");
  }
};

const generateQuiz = async (fileUrl, fileType, title) => {
  try {
    const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

    const fileBuffer = await downloadFileBuffer(fileUrl);
    const mimeType = getMimeType(fileType);

    const filePart = {
      inlineData: {
        data: fileBuffer.toString("base64"),
        mimeType: mimeType,
      },
    };

    const prompt = `
    Create a quiz with 5 multiple-choice questions based on the content of this document.
    Format the response as a JSON array with the following structure:
    [
      {
        "question": "Question text here?",
        "options": ["Option A", "Option B", "Option C", "Option D"],
        "correctAnswer": 0,
        "explanation": "Explanation of why this is correct"
      }
    ]
    Only return valid JSON, no additional text.
    `;

    const result = await model.generateContent([filePart, { text: prompt }]);
    const responseText = result.response.text();

    // Extract and validate JSON
    const jsonMatch = responseText.match(/\[[\s\S]*\]/);
    if (!jsonMatch) throw new Error("Invalid quiz format received");

    const quiz = JSON.parse(jsonMatch[0]);
    return quiz;
  } catch (error) {
    console.error("Error generating quiz:", error);
    throw new Error("Failed to generate quiz");
  }
};

module.exports = {
  generateSummary,
  generateQuiz,
};
