
import { Mail, CheckCircle2 } from "lucide-react";

function GmailInput({ value, onChange }) {
  const normalizedValue = value.trim().toLowerCase();

  const isValid =
    value === "" ||
    /^[a-zA-Z0-9._%+-]+@gmail\.com$/.test(normalizedValue);

  return (
    <div className="auth-input-group">
      <label htmlFor="register-gmail">Gmail Address</label>

      <div
        className={`auth-input-wrapper ${
          !isValid ? "input-error" : ""
        }`}
      >
        <Mail size={19} />

        <input
          id="register-gmail"
          type="email"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="example@gmail.com"
          autoComplete="email"
          required
        />

        {value && isValid && (
          <CheckCircle2 className="input-success" size={19} />
        )}
      </div>

      {!isValid && (
        <small className="input-error-text">
          Please enter a valid Gmail address.
        </small>
      )}

      <small className="input-hint">
        Only Gmail accounts are accepted.
      </small>
    </div>
  );
}

export default GmailInput;
