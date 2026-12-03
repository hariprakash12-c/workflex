
import { useState } from "react";
import {
  FileText,
  Upload,
  Sparkles,
  CheckCircle,
  AlertCircle,
  Award,
} from "lucide-react";

function ResumeAnalyzer({ onAnalyze, loading = false }) {
  const [file, setFile] = useState(null);
  const [error, setError] = useState("");
  const [result, setResult] = useState(null);

  const handleFileChange = (event) => {
    const selectedFile = event.target.files?.[0];

    setError("");
    setResult(null);

    if (!selectedFile) {
      setFile(null);
      return;
    }

    const allowedExtensions = /\.(pdf|doc|docx)$/i;

    if (!allowedExtensions.test(selectedFile.name)) {
      setError("Please select a PDF or Word document.");
      setFile(null);
      event.target.value = "";
      return;
    }

    if (selectedFile.size > 5 * 1024 * 1024) {
      setError("Resume size must be less than 5 MB.");
      setFile(null);
      event.target.value = "";
      return;
    }

    setFile(selectedFile);
  };

  const handleAnalyze = async () => {
    setError("");
    setResult(null);

    if (!file) {
      setError("Please upload your resume first.");
      return;
    }

    if (typeof onAnalyze !== "function") {
      setError("Resume analysis is not connected yet.");
      return;
    }

    try {
      const response = await onAnalyze(file);

      if (!response) {
        throw new Error("No analysis result was returned.");
      }

      setResult(response);
    } catch (err) {
      setError(err?.message || "Unable to analyze your resume.");
    }
  };

  const score = Number(result?.score);
  const hasScore =
    result && Number.isFinite(score) && result.score !== undefined;

  return (
    <section className="resume-analyzer">
      <div className="resume-analyzer-heading">
        <Sparkles size={22} />

        <div>
          <h3>Resume Analyzer</h3>
          <p>
            Upload your resume to check its quality and get improvement tips.
          </p>
        </div>
      </div>

      <label
        htmlFor="resume-upload"
        className="resume-upload-area"
      >
        <Upload size={28} />

        <strong>
          {file ? file.name : "Choose your resume"}
        </strong>

        <span>PDF or Word document · Maximum 5 MB</span>

        <input
          id="resume-upload"
          type="file"
          accept=".pdf,.doc,.docx"
          onChange={handleFileChange}
          hidden
        />
      </label>

      {file && (
        <p className="resume-selected-file">
          <FileText size={16} />
          {(file.size / 1024).toFixed(1)} KB selected
        </p>
      )}

      {error && (
        <p className="form-error" role="alert">
          <AlertCircle size={16} />
          {error}
        </p>
      )}

      <button
        type="button"
        onClick={handleAnalyze}
        disabled={!file || loading}
      >
        <FileText size={17} />
        {loading ? "Analyzing..." : "Analyze Resume"}
      </button>

      {result && (
        <div className="resume-analysis-result">
          <h4>
            <Sparkles size={19} />
            Resume Analysis Results
          </h4>

          {typeof result === "string" ? (
            <p>{result}</p>
          ) : (
            <>
              {hasScore && (
                <div className="resume-score">
                  <Award size={25} />

                  <div>
                    <strong>{Math.max(0, Math.min(100, score))}/100</strong>
                    <span>Resume Score</span>
                  </div>
                </div>
              )}

              {result.summary && (
                <div className="resume-result-section">
                  <strong>Summary</strong>
                  <p>{result.summary}</p>
                </div>
              )}

              {Array.isArray(result.detectedSkills) &&
                result.detectedSkills.length > 0 && (
                  <div className="resume-result-section">
                    <strong>
                      <CheckCircle size={16} />
                      Detected Skills
                    </strong>

                    <div className="resume-skill-tags">
                      {result.detectedSkills.map((skill, index) => (
                        <span key={index}>{skill}</span>
                      ))}
                    </div>
                  </div>
                )}

              {Array.isArray(result.missingSections) &&
                result.missingSections.length > 0 && (
                  <div className="resume-result-section">
                    <strong>
                      <AlertCircle size={16} />
                      Missing Sections
                    </strong>

                    <ul>
                      {result.missingSections.map((section, index) => (
                        <li key={index}>{section}</li>
                      ))}
                    </ul>
                  </div>
                )}

              {Array.isArray(result.suggestions) &&
                result.suggestions.length > 0 && (
                  <div className="resume-result-section">
                    <strong>Improvement Suggestions</strong>

                    <ul>
                      {result.suggestions.map((suggestion, index) => (
                        <li key={index}>{suggestion}</li>
                      ))}
                    </ul>
                  </div>
                )}
            </>
          )}

          <p className="resume-analysis-note">
            This is an automated, rule-based resume review. Use the suggestions
            to improve your resume before applying for jobs.
          </p>
        </div>
      )}
    </section>
  );
}

export default ResumeAnalyzer;
