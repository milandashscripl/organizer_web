const loggedInUser = JSON.parse(localStorage.getItem("user"));
const token = localStorage.getItem("token");

if (!loggedInUser || !token) {
  window.location.href = "login.html";
}

// ✅ Whose profile is being viewed
const viewUserId = localStorage.getItem("viewUserId") || loggedInUser._id;

// ✅ If viewing someone else's profile → hide logout button
if (viewUserId !== loggedInUser._id) {
  document.getElementById("logoutBtn").style.display = "none";
}

// ✅ Fetch latest user data from backend
async function loadProfile() {
  try {
    const res = await fetch(`${API_BASE}/users/profile/${viewUserId}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    const user = await res.json();

    document.getElementById("userName").textContent = user.name;
    document.getElementById("userEmail").textContent = user.email;
    document.getElementById("userAddress").textContent = user.address || "Not provided";
    document.getElementById("userContact").textContent = user.contact || "Not provided";
    document.getElementById("profileImage").src = user.profilePicture || "../images/default-avatar.png";

    // ✅ Only show Edit button if it's own profile
    if (viewUserId !== loggedInUser._id) {
      document.getElementById("editProfileBtn").style.display = "none";
    }

  } catch (err) {
    console.error("Error loading profile:", err);
  }
}

loadProfile();

// Logout
document.getElementById("logoutBtn").addEventListener("click", () => {
  localStorage.clear();
  window.location.href = "login.html";
});
