const test = require("node:test");
const assert = require("node:assert/strict");
const express = require("express");
const Application = require("../models/Application");
const SalaryReport = require("../models/SalaryReport");
const salaryReportsRouter = require("../routes/salaryReports");

const workerId = "507f1f77bcf86cd799439011";
const employerId = "507f1f77bcf86cd799439012";
const jobId = "507f1f77bcf86cd799439013";
const reportId = "507f1f77bcf86cd799439014";

test("workers submit and track reports while companies review and resolve them", async (t) => {
  const originalFindOne = Application.findOne;
  const originalCreate = SalaryReport.create;
  const originalFind = SalaryReport.find;
  const originalFindById = SalaryReport.findById;
  const reports = [];
  let completedApplication = { employerId };

  Application.findOne = async (query) => {
    if (
      query.jobId === jobId &&
      query.workerId === workerId &&
      query.status === "Completed"
    ) {
      return completedApplication;
    }

    return null;
  };

  SalaryReport.create = async (data) => {
    const report = {
      ...data,
      _id: reportId,
      status: "Pending",
      createdAt: new Date("2026-01-01T00:00:00.000Z"),
      async save() {},
    };
    reports.push(report);
    return report;
  };

  SalaryReport.find = (query) => {
    const matchingReports = reports.filter((report) =>
      Object.entries(query).every(
        ([key, value]) => String(report[key]) === String(value)
      )
    );

    const result = {
      populate() {
        return this;
      },
      sort() {
        return Promise.resolve(matchingReports);
      },
    };
    return result;
  };

  SalaryReport.findById = async (id) =>
    reports.find((report) => String(report._id) === String(id)) || null;

  const app = express();
  app.use(express.json());
  app.use("/api/salary-reports", salaryReportsRouter);
  const server = app.listen(0, "127.0.0.1");

  await new Promise((resolve, reject) => {
    server.once("listening", resolve);
    server.once("error", reject);
  });

  t.after(async () => {
    await new Promise((resolve) => server.close(resolve));
    Application.findOne = originalFindOne;
    SalaryReport.create = originalCreate;
    SalaryReport.find = originalFind;
    SalaryReport.findById = originalFindById;
  });

  const baseUrl = `http://127.0.0.1:${server.address().port}/api/salary-reports`;
  const submitResponse = await fetch(baseUrl, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      jobId,
      workerId,
      promisedSalary: 1200,
      actualSalary: 900,
      details: "Received less than agreed.",
    }),
  });

  assert.equal(submitResponse.status, 201);
  assert.equal((await submitResponse.json()).report.status, "Pending");

  const workerResponse = await fetch(`${baseUrl}/worker/${workerId}`);
  assert.equal(workerResponse.status, 200);
  assert.equal((await workerResponse.json()).length, 1);

  const employerResponse = await fetch(`${baseUrl}/employer/${employerId}`);
  assert.equal(employerResponse.status, 200);
  assert.equal((await employerResponse.json()).length, 1);

  const reviewedResponse = await fetch(`${baseUrl}/${reportId}/status`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ status: "Reviewed" }),
  });
  assert.equal(reviewedResponse.status, 200);
  assert.equal((await reviewedResponse.json()).report.status, "Reviewed");

  const resolvedResponse = await fetch(`${baseUrl}/${reportId}/status`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ status: "Resolved" }),
  });
  assert.equal(resolvedResponse.status, 200);
  assert.equal((await resolvedResponse.json()).report.status, "Resolved");

  const updatedWorkerResponse = await fetch(`${baseUrl}/worker/${workerId}`);
  assert.equal((await updatedWorkerResponse.json())[0].status, "Resolved");

  const invalidSalaryResponse = await fetch(baseUrl, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      jobId,
      workerId,
      promisedSalary: 900,
      actualSalary: 900,
    }),
  });
  assert.equal(invalidSalaryResponse.status, 400);

  completedApplication = null;
  const incompleteJobResponse = await fetch(baseUrl, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      jobId,
      workerId,
      promisedSalary: 1200,
      actualSalary: 900,
    }),
  });
  assert.equal(incompleteJobResponse.status, 403);
});
