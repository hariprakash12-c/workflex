import "./ResumeAnalysis.css";
import { useState } from "react";
import {
  ArrowLeft,
  FileSearch,
  Upload,
  CheckCircle,
  AlertCircle,
  Sparkles,
  FileText,
  Award,
  Briefcase,
  TrendingUp,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import * as pdfjsLib from "pdfjs-dist";
import * as mammoth from "mammoth";

pdfjsLib.GlobalWorkerOptions.workerSrc = new URL(
  "pdfjs-dist/build/pdf.worker.min.mjs",
  import.meta.url
).toString();

const SKILL_KEYWORDS = [
  "communication",
  "teamwork",
  "leadership",
  "problem solving",
  "time management",
  "customer service",
  "data entry",
  "typing",
  "computer",
  "excel",
  "microsoft word",
  "python",
  "java",
  "javascript",
  "react",
  "html",
  "css",
  "sql",
  "mongodb",
  "node.js",
  "accounting",
  "sales",
  "marketing",
  "cooking",
  "cleaning",
  "driving",
  "warehouse",
  "inventory management",
  "maintenance",
  "electrician",
  "plumbing",
  "welding",
  "machine operation",
  "packing",
  "housekeeping",
];

const containsKeyword = (text, keyword) => {
  const escaped = keyword.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

  return new RegExp(`\\b${escaped}\\b`, "i").test(text);
};

const analyzeText = (text) => {
  const content = text.toLowerCase();
  const words = text.trim().split(/\s+/).filter(Boolean);

  const skills = SKILL_KEYWORDS.filter((skill) =>
    containsKeyword(content, skill)
  );

  const sections = {
    contact: /email|phone|mobile|contact/.test(content),
    education: /education|qualification|degree|college|school/.test(content),
    experience: /experience|employment|work history|internship/.test(content),
    skills: /skills|technical skills|soft skills/.test(content),
    projects: /projects|project experience/.test(content),
    certificates: /certifications|certificates|training/.test(content),
  };

  const suggestions = [];

  if (!sections.contact) {
    suggestions.push(
      "Add your contact details, including your phone number and email address."
    );
  }

  if (!sections.education) {
    suggestions.push(
      "Add your education or training details. Include your highest qualification."
    );
  }

  if (!sections.experience) {
    suggestions.push(
      "Add your work experience, internships or practical work. If you are a fresher, mention that you are looking for your first opportunity."
    );
  }

  if (!sections.skills) {
    suggestions.push(
      "Create a separate Skills section and mention your practical, technical and communication skills."
    );
  }

  if (!sections.projects) {
    suggestions.push(
      "Include projects or practical activities that demonstrate your abilities, if available."
    );
  }

  if (!sections.certificates) {
    suggestions.push(
      "Add relevant certificates, training or completed courses, if available."
    );
  }

  if (skills.length === 0) {
    suggestions.push(
      "Mention specific skills such as computer knowledge, communication, driving, cooking, sales or other abilities relevant to your work."
    );
  } else {
    suggestions.push(
      "Keep your listed skills relevant to the jobs you want to apply for."
    );
  }

  if (words.length < 80) {
    suggestions.push(
      "Your resume appears quite short. Add more details about your skills, education and practical experience."
    );
  }

  if (words.length > 900) {
    suggestions.push(
      "Consider shortening your resume and keeping the most relevant information."
    );
  }

  const sectionCount = Object.values(sections).filter(Boolean).length;

  let score = 0;

  score += (sectionCount / 6) * 60;
  score += Math.min(skills.length / 5, 1) * 25;

  if (words.length >= 80 && words.length <= 900) {
    score += 15;
  } else if (words.length > 40) {
    score += 7;
  }

  return {
    wordCount: words.length,
    skills,
    sections,
    suggestions,
    score: Math.round(score),
  };
};

async function extractResumeText(file) {
  const extension = file.name.split(".").pop().toLowerCase();

  if (extension === "txt") {
    return await file.text();
  }

  const arrayBuffer = await file.arrayBuffer();

  if (extension === "docx") {
    const result = await mammoth.extractRawText({
      arrayBuffer,
    });

    return result.value;
  }

  if (extension === "pdf") {
    const pdf = await pdfjsLib.getDocument({
      data: new Uint8Array(arrayBuffer),
    }).promise;

    let extractedText = "";

    try {
      for (
        let pageNumber = 1;
        pageNumber <= pdf.numPages;
        pageNumber++
      ) {
        const page = await pdf.getPage(pageNumber);
        const content = await page.getTextContent();

        extractedText +=
          content.items
            .map((item) => item.str || "")
            .join(" ") + "\n";
      }
    } finally {
      await pdf.destroy();
    }

    return extractedText;
  }

  throw new Error("Unsupported resume format.");
}

function ResumeAnalysis() {
  const navigate = useNavigate();

  const [resume, setResume] = useState(null);
  const [analysis, setAnalysis] = useState(null);
  const [error, setError] = useState("");
  const [analyzing, setAnalyzing] = useState(false);

  const handleFileChange = (event) => {
    const file = event.target.files?.[0];

    setAnalysis(null);
    setError("");

    if (!file) {
      setResume(null);
      return;
    }

    const extension = file.name.split(".").pop().toLowerCase();

    if (!["pdf", "docx", "txt"].includes(extension)) {
      setError("Please select a PDF, DOCX or TXT resume.");
      setResume(null);
      event.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("Please select a resume smaller than 5 MB.");
      setResume(null);
      event.target.value = "";
      return;
    }

    setResume(file);
  };

  const analyzeResume = async () => {
    if (!resume || analyzing) {
      setError("Please upload your resume first.");
      return;
    }

    try {
      setAnalyzing(true);
      setError("");
      setAnalysis(null);

      const text = await extractResumeText(resume);

      if (!text.trim()) {
        throw new Error(
          "No readable text found. Your PDF may be scanned or image-based."
        );
      }

      const results = analyzeText(text);

      setAnalysis({
        fileName: resume.name,
        fileSize: `${(resume.size / 1024).toFixed(1)} KB`,
        ...results,
      });
    } catch (err) {
      console.error("Resume analysis error:", err);

      setError(
        err.message ||
          "Unable to analyze this resume. Please try another file."
      );
    } finally {
      setAnalyzing(false);
    }
  };

  const getScoreLabel = (score) => {
    if (score >= 80) return "Excellent";
    if (score >= 60) return "Good";
    if (score >= 40) return "Needs Improvement";
    return "Needs More Details";
  };

  return (
    <main className="resume-analysis-page">
      <button
        type="button"
        className="ai-back-button"
        onClick={() => navigate(-1)}
      >
        <ArrowLeft size={18} />
        Back
      </button>

      <header className="ai-page-header">
        <FileSearch size={32} />
        <h1>Resume Analysis</h1>
        <p>
          Upload your resume to identify skills, check important
          sections and receive improvement suggestions.
        </p>
      </header>

      <section className="resume-upload-card">
        <div className="resume-upload-icon">
          <Upload size={30} />
        </div>

        <h2>Upload Your Resume</h2>

        <p>
          Supported formats: PDF, DOCX and TXT. Maximum 5 MB.
        </p>

        <label className="resume-file-label">
          Choose Resume
          <input
            type="file"
            accept=".pdf,.docx,.txt"
            onChange={handleFileChange}
            hidden
          />
        </label>

        {resume && (
          <p className="resume-selected-file">
            <FileText size={16} />
            Selected: {resume.name}
          </p>
        )}

        {error && (
          <p className="resume-error" role="alert">
            <AlertCircle size={16} />
            {error}
          </p>
        )}

        <button
          type="button"
          className="resume-analyze-button"
          onClick={analyzeResume}
          disabled={!resume || analyzing}
        >
          {analyzing ? "Analyzing Resume..." : "Analyze Resume"}
        </button>
      </section>

      {analysis && (
        <section className="resume-analysis-results">
          <h2>
            <CheckCircle size={21} />
            Resume Analysis Results
          </h2>

          <p>File: {analysis.fileName}</p>
          <p>Size: {analysis.fileSize}</p>

          <div className="resume-score-card">
            <div className="resume-score-icon">
              <Award size={30} />
            </div>

            <div>
              <span>Resume Quality Score</span>
              <strong>{analysis.score}/100</strong>
              <p>{getScoreLabel(analysis.score)}</p>
            </div>

            <div className="resume-score-progress">
              <div
                style={{ width: `${analysis.score}%` }}
              />
            </div>
          </div>

          <div className="resume-analysis-stats">
            <div>
              <FileText size={22} />
              <strong>{analysis.wordCount}</strong>
              <span>Words</span>
            </div>

            <div>
              <Sparkles size={22} />
              <strong>{analysis.skills.length}</strong>
              <span>Skills Found</span>
            </div>

            <div>
              <Briefcase size={22} />
              <strong>
                {Object.values(analysis.sections).filter(Boolean).length}/6
              </strong>
              <span>Sections Found</span>
            </div>
          </div>

          <h3>
            <Sparkles size={18} />
            Skills Identified
          </h3>

          {analysis.skills.length > 0 ? (
            <div className="resume-detected-skills">
              {analysis.skills.map((skill) => (
                <span key={skill}>{skill}</span>
              ))}
            </div>
          ) : (
            <p>
              No recognized skills were identified. Add a clear skills section.
            </p>
          )}

          <h3>
            <CheckCircle size={18} />
            Resume Sections
          </h3>

          <div className="resume-section-checks">
            {Object.entries(analysis.sections).map(([section, found]) => (
              <div key={section}>
                {found ? (
                  <CheckCircle size={17} color="green" />
                ) : (
                  <AlertCircle size={17} color="orange" />
                )}

                <span>
                  {section.charAt(0).toUpperCase() + section.slice(1)}
                </span>

                <strong>{found ? "Found" : "Not detected"}</strong>
              </div>
            ))}
          </div>

          <h3>
            <TrendingUp size={18} />
            Improvement Suggestions
          </h3>

          <ul>
            {analysis.suggestions.map((suggestion, index) => (
              <li key={index}>{suggestion}</li>
            ))}
          </ul>

          <p className="resume-analysis-note">
            This is a local, rule-based resume analysis. The score is
            based on detected resume sections, recognized skills and
            document length. It does not use a trained AI model.
            Scanned image-only PDFs are not supported.
          </p>
        </section>
      )}
    </main>
  );
}

export default ResumeAnalysis;
