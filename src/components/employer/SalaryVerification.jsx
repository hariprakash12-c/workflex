
import { ShieldCheck, AlertCircle, IndianRupee } from "lucide-react";

function SalaryVerification({
  salary,
  paymentStatus = "pending",
  currency = "INR",
  showDetails = true,
}) {
  const amount = Number(salary);
  const safeAmount = Number.isFinite(amount) && amount >= 0 ? amount : 0;

  const status = String(paymentStatus).toLowerCase();

  const isPaid = ["paid", "verified", "completed"].includes(status);

  return (
    <section className="salary-verification">
      <div className="salary-verification-header">
        <h3>
          <ShieldCheck size={20} />
          Salary Information
        </h3>

        <span className={isPaid ? "salary-status-paid" : "salary-status-pending"}>
          {isPaid ? "Payment Verified" : "Payment Pending"}
        </span>
      </div>

      <div className="salary-verification-amount">
        <IndianRupee size={23} />
        <strong>
          {safeAmount.toLocaleString("en-IN", {
            maximumFractionDigits: 2,
          })}
        </strong>
        <span>{currency}</span>
      </div>

      {showDetails && (
        <div className="salary-verification-details">
          {isPaid ? (
            <p>
              <ShieldCheck size={16} />
              Payment is marked as completed.
            </p>
          ) : (
            <p>
              <AlertCircle size={16} />
              Payment has not been confirmed yet.
            </p>
          )}
        </div>
      )}
    </section>
  );
}

export default SalaryVerification;
