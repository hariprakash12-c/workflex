
import { LoaderCircle } from "lucide-react";

function Loader({ message = "Loading...", fullScreen = false }) {
  return (
    <div
      className={`workflex-loader ${fullScreen ? "fullscreen" : ""}`}
      role="status"
      aria-live="polite"
    >
      <LoaderCircle className="loader-spinner" size={36} />
      <p>{message}</p>

      <style>{`
        .workflex-loader {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 12px;
          padding: 35px 20px;
          color: #4f46e5;
          text-align: center;
        }

        .workflex-loader.fullscreen {
          min-height: 100vh;
          width: 100%;
        }

        .loader-spinner {
          animation: workflex-spin 1s linear infinite;
        }

        .workflex-loader p {
          margin: 0;
          color: #64748b;
          font-size: 14px;
        }

        @keyframes workflex-spin {
          to {
            transform: rotate(360deg);
          }
        }
      `}</style>
    </div>
  );
}

export default Loader;
