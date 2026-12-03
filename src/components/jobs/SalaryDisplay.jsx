
import { IndianRupee } from "lucide-react";

function SalaryDisplay({ salary, minSalary, maxSalary, period = "day" }) {
  const formatAmount = (amount) => {
    const numericAmount = Number(amount);

    if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
      return null;
    }

    return numericAmount.toLocaleString("en-IN");
  };

  const minimum = formatAmount(minSalary);
  const maximum = formatAmount(maxSalary);

  let displaySalary = "";

  if (minimum && maximum) {
    displaySalary = `₹${minimum} - ₹${maximum}`;
  } else if (minimum) {
    displaySalary = `From ₹${minimum}`;
  } else if (maximum) {
    displaySalary = `Up to ₹${maximum}`;
  } else if (salary !== undefined && salary !== null && salary !== "") {
    displaySalary =
      typeof salary === "number"
        ? `₹${formatAmount(salary) || salary}`
        : String(salary);
  }

  if (!displaySalary) {
    return (
      <span className="salary-display">
        Salary not specified
      </span>
    );
  }

  return (
    <span className="salary-display">
      <IndianRupee size={16} />
      <span>{displaySalary.replace(/^₹/, "")}</span>
      {typeof salary === "number" || minimum || maximum ? (
        <span className="salary-period">/ {period}</span>
      ) : null}
    </span>
  );
}

export default SalaryDisplay;
