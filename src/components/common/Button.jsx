
import { LoaderCircle } from "lucide-react";

function Button({
  children,
  type = "button",
  variant = "primary",
  size = "medium",
  loading = false,
  disabled = false,
  className = "",
  onClick,
  fullWidth = false,
  ...props
}) {
  const buttonClasses = [
    "workflex-button",
    `workflex-button-${variant}`,
    `workflex-button-${size}`,
    fullWidth ? "workflex-button-full" : "",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <button
      type={type}
      className={buttonClasses}
      disabled={disabled || loading}
      onClick={onClick}
      {...props}
    >
      {loading && (
        <LoaderCircle
          size={17}
          className="workflex-button-spinner"
        />
      )}

      {loading ? "Please wait..." : children}

      <style>{`
        .workflex-button {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          border: none;
          border-radius: 9px;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.2s ease;
        }

        .workflex-button-primary {
          background: #4f46e5;
          color: white;
        }

        .workflex-button-primary:hover:not(:disabled) {
          background: #4338ca;
        }

        .workflex-button-secondary {
          background: #e2e8f0;
          color: #1e293b;
        }

        .workflex-button-secondary:hover:not(:disabled) {
          background: #cbd5e1;
        }

        .workflex-button-danger {
          background: #dc2626;
          color: white;
        }

        .workflex-button-danger:hover:not(:disabled) {
          background: #b91c1c;
        }

        .workflex-button-outline {
          background: transparent;
          color: #4f46e5;
          border: 1px solid #4f46e5;
        }

        .workflex-button-outline:hover:not(:disabled) {
          background: #eef2ff;
        }

        .workflex-button-small {
          padding: 7px 12px;
          font-size: 13px;
        }

        .workflex-button-medium {
          padding: 10px 18px;
          font-size: 14px;
        }

        .workflex-button-large {
          padding: 13px 22px;
          font-size: 16px;
        }

        .workflex-button-full {
          width: 100%;
        }

        .workflex-button:disabled {
          opacity: 0.55;
          cursor: not-allowed;
        }

        .workflex-button-spinner {
          animation: workflex-button-spin 1s linear infinite;
        }

        @keyframes workflex-button-spin {
          to {
            transform: rotate(360deg);
          }
        }
      `}</style>
    </button>
  );
}

export default Button;
