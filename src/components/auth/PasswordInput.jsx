
import { useState } from "react";
import { Eye, EyeOff, LockKeyhole, CheckCircle2 } from "lucide-react";

function PasswordInput({
  value = "",
  onChange,
  label = "Password",
}) {
  const [showPassword, setShowPassword] = useState(false);

  const hasMinimumLength = value.length >= 8;
  const hasNumber = /\d/.test(value);
  const hasLetter = /[a-zA-Z]/.test(value);

  return (
    <div className="auth-input-group">
      <label htmlFor="register-password">{label}</label>

      <div className="auth-input-wrapper">
        <LockKeyhole size={19} />

        <input
          id="register-password"
          type={showPassword ? "text" : "password"}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder="Create a password"
          autoComplete="new-password"
          minLength={8}
          required
        />

        <button
          type="button"
          className="password-toggle"
          onClick={() => setShowPassword((previous) => !previous)}
          aria-label={showPassword ? "Hide password" : "Show password"}
        >
          {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
        </button>
      </div>

      <div className="password-requirements">
        <small className={hasMinimumLength ? "requirement-met" : ""}>
          {hasMinimumLength && <CheckCircle2 size={13} />}
          At least 8 characters
        </small>

        <small className={hasLetter ? "requirement-met" : ""}>
          {hasLetter && <CheckCircle2 size={13} />}
          At least one letter
        </small>

        <small className={hasNumber ? "requirement-met" : ""}>
          {hasNumber && <CheckCircle2 size={13} />}
          At least one number
        </small>
      </div>
    </div>
  );
}

export default PasswordInput;