const User = require("../models/User");
const Job = require("../models/Job");
const Application = require("../models/Application");
const { verifyToken } = require("../utils/token");


const requireAuth = async (req, res, next) => {
  try {
    const header = req.headers.authorization || "";
    const token = header.startsWith("Bearer ") ? header.slice(7) : "";
    const payload = token ? verifyToken(token) : null;
    if (!payload) return res.status(401).json({ message: "Please log in again to continue." });
    const user = await User.findById(payload.sub).select("name role gmail email phone location skills companyType");
    if (!user) return res.status(401).json({ message: "Your account could not be verified. Please log in again." });
    req.user = user;
    next();
  } catch (error) {
    console.error("Authentication error:", error.message);
    res.status(500).json({ message: "Unable to verify your session." });
  }
};

const enforceOwnership = async (req, res, next) => {
  try {
    const userId = String(req.user._id);
    const role = String(req.user.role || "").toLowerCase();
    const isCompany = role === "company" || role === "employer";
    const isWorker = role === "worker" || role === "seeker";
    const forbidden = () => res.status(403).json({ message: "You are not allowed to access this account or record." });
    const path = req.originalUrl.split("?")[0];

    const employerMatch = req.method === "GET" && (
      path.match(/^\/api\/employer\/jobs\/([^/]+)$/)
      || path.match(/^\/api\/manage-applications\/([^/]+)$/)
      || path.match(/^\/api\/applications\/employer\/([^/]+)$/)
      || path.match(/^\/api\/reviews\/company\/([^/]+)$/)
    );
   const completedCountMatch =
  req.method === "GET" &&
  path.match(/^\/api\/applications\/worker\/([^/]+)\/completed-count$/);

const workerMatch =
  req.method === "GET" &&
  path.match(/^\/api\/(?:applications|matches|worker-reviews|salary-reports)\/worker\/([^/]+)$/);
    if (employerMatch && (!isCompany || employerMatch[1] !== userId)) return forbidden();
    if (workerMatch && (!isWorker || workerMatch[1] !== userId)) return forbidden();
    if (completedCountMatch) {
  const requestedWorkerId = completedCountMatch[1];

  if (isWorker && requestedWorkerId === userId) {
    // Workers can view their own completed-job count.
  } else if (isCompany) {
    const hasApplication = await Application.exists({
      workerId: requestedWorkerId,
      employerId: userId,
    });

    if (!hasApplication) return forbidden();
  } else {
    return forbidden();
  }
}
    if (req.body && req.body.employerId && (!isCompany || String(req.body.employerId) !== userId)) return forbidden();
    const companyReviewRoute = path.startsWith("/api/reviews") || path.startsWith("/api/worker-reviews");
    if (req.body && req.body.workerId && !companyReviewRoute && (!isWorker || String(req.body.workerId) !== userId)) return forbidden();

    if (path.startsWith("/api/employer/jobs")) {
      if (!isCompany) return forbidden();
      if (req.method === "DELETE" || path.includes("/delete/") || path.includes("/complete/")) {
        const id = path.match(/\/(?:delete|complete)\/([^/]+)/)?.[1];
        const job = id ? await Job.findById(id).select("employerId") : null;
        if (!job || String(job.employerId) !== userId) return forbidden();
      }
    }

    if (path.startsWith("/api/applications") || path.startsWith("/api/manage-applications")) {
      if (req.method === "POST" && !isWorker) return forbidden();
      if ((req.method === "PATCH" || req.method === "DELETE") && !isCompany) return forbidden();
      if (req.method === "PATCH") {
        const id = path.match(/\/(?:applications|manage-applications)\/([^/]+)\/status$/)?.[1];
        const application = id ? await Application.findById(id).select("employerId") : null;
        if (!application || String(application.employerId) !== userId) return forbidden();
      }
    }

    if (path.startsWith("/api/worker-reviews") && req.method === "POST" && !isCompany) return forbidden();
    if (path.startsWith("/api/reviews") && req.method === "POST" && !isCompany) return forbidden();
    if (path.startsWith("/api/matches") && !isWorker) return forbidden();
    if (path.startsWith("/api/salary-reports") && !isWorker) return forbidden();
    const userMatch = path.match(/^\/api\/users\/([^/]+)/);
    if (userMatch && userMatch[1] !== userId) return forbidden();

    next();
  } catch (error) {
    console.error("Authorization error:", error.message);
    res.status(500).json({ message: "Unable to verify record access." });
  }
};
const requireAdmin = (req, res, next) => {
  const role = String(req.user?.role || "").toLowerCase();

  if (role !== "admin") {
    return res.status(403).json({
      message: "Access denied. Admin permission required.",
    });
  }

  next();
};

module.exports = {
  requireAuth,
  requireAdmin,
  enforceOwnership,
};
