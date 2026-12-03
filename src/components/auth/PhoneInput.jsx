
import { Phone } from "lucide-react";

function PhoneInput({ value = "", onChange }) {
  const handleChange = (event) => {
    const digits = event.target.value.replace(/\D/g, "").slice(0, 10);
    onChange(digits);
  };

  const isValid = value.length === 0 || /^[6-9]\d{9}$/.test(value);

  return (
    <div className="auth-input-group">
      <label htmlFor="register-phone">Mobile Number</label>

      <div className={`auth-input-wrapper ${!isValid ? "input-error" : ""}`}>
        <Phone size={19} />

        <span className="phone-country-code">+91</span>

        <input
          id="register-phone"
          type="tel"
          inputMode="numeric"
          value={value}
          onChange={handleChange}
          placeholder="Enter 10-digit mobile number"
          autoComplete="tel-national"
          maxLength={10}
          required
        />
      </div>

      {!isValid && (
        <small className="input-error-text">
          Enter a valid 10-digit Indian mobile number.
        </small>
      )}
    </div>
  );
}

export default PhoneInput;