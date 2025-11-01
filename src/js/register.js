const sendOtpBtn = document.getElementById("sendOtpBtn");
const verifyOtpBtn = document.getElementById("verifyOtpBtn");
const otpSection = document.getElementById("otpSection");
const googleBtn = document.getElementById("googleSignupBtn");

// ✅ Send OTP
sendOtpBtn.addEventListener("click", async () => {
  const email = document.getElementById("email").value;
  if (!email) return alert("Please enter your email.");

  const res = await postData(`${API_BASE}/otp/send-otp`, { email });
  if (res.message.includes("sent")) {
    otpSection.classList.remove("hidden");
    sendOtpBtn.classList.add("hidden");
    alert("OTP sent to your email.");
  } else {
    alert(res.message);
  }
});

// ✅ Verify OTP & Register
verifyOtpBtn.addEventListener("click", async () => {
  const name = document.getElementById("name").value;
  const email = document.getElementById("email").value;
  const password = document.getElementById("password").value;
  const contact = document.getElementById("contact").value;
  const address = document.getElementById("address").value;
  const otp = document.getElementById("otp").value;
  const file = document.getElementById("profilePicture").files[0];

  if (!otp) return alert("Please enter the OTP sent to your email.");

  const formData = new FormData();
  formData.append("name", name);
  formData.append("email", email);
  formData.append("password", password);
  formData.append("contact", contact);
  formData.append("address", address);
  formData.append("otp", otp);
  if (file) formData.append("profilePicture", file);

  const res = await fetch(`${API_BASE}/otp/verify-otp`, {
    method: "POST",
    body: formData,
  }).then((r) => r.json());

  alert(res.message);
  if (res.message.includes("successful")) window.location.href = "login.html";
});

// ✅ Google Signup
googleBtn.addEventListener("click", () => {
  window.location.href = `${API_BASE}/auth/google`; // handled by backend
});
