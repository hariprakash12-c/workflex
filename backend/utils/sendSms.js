
async function sendSms(to) {
  const customerId = process.env.MESSAGECENTRAL_CUSTOMER_ID;
  const authToken = process.env.MESSAGECENTRAL_AUTH_TOKEN;

  if (!customerId || !authToken) {
    throw new Error("Message Central credentials are missing.");
  }

  const phone = String(to).replace(/\D/g, "").slice(-10);

  const params = new URLSearchParams({
    countryCode: "91",
    customerId,
    flowType: "SMS",
    mobileNumber: phone,
    otpLength: "6",
  });

  const response = await fetch(
    `https://cpaas.messagecentral.com/verification/v3/send?${params}`,
    {
      method: "POST",
      headers: {
        authToken,
        accept: "*/*",
      },
    }
  );

  const data = await response.json();

  if (!response.ok || Number(data.responseCode) !== 200 ||
      !data.data?.verificationId) {
    throw new Error(
      `Message Central OTP failed: ${JSON.stringify(data)}`
    );
  }

  return {
    demo: false,
    verificationId: String(data.data.verificationId),
  };
}

async function verifySms(verificationId, code) {
  const authToken = process.env.MESSAGECENTRAL_AUTH_TOKEN;

  if (!authToken || !verificationId) {
    throw new Error("Message Central verification details are missing.");
  }

  const params = new URLSearchParams({
    verificationId,
    code,
  });

  const response = await fetch(
    `https://cpaas.messagecentral.com/verification/v3/validateOtp?${params}`,
    {
      method: "GET",
      headers: {
        authToken,
        accept: "*/*",
      },
    }
  );

  const data = await response.json();

  return (
    response.ok &&
    Number(data.responseCode) === 200 &&
    data.data?.verificationStatus === "VERIFICATION_COMPLETED"
  );
}

module.exports = sendSms;
module.exports.verifySms = verifySms;
