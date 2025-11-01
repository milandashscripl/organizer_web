const user = JSON.parse(localStorage.getItem("user"));
const token = localStorage.getItem("token");

const profileImage = document.getElementById("profileImage");

// ✅ Show profile image on navbar
if (user.profilePicture && user.profilePicture.trim() !== "") {
  profileImage.src = user.profilePicture;
} else {
  profileImage.src = "../images/default-avatar.png";
}


async function refreshUserData() {
  try {
    const updatedUser = await getData(`${API_BASE}/users/${user._id}`);
    localStorage.setItem("user", JSON.stringify(updatedUser));
    window.location.reload();  // refresh UI
  } catch (err) {
    console.error("Failed to refresh user data:", err);
  }
}

// ✅ Load Dashboard Data
async function loadDashboard() {
  document.getElementById("userInfo").innerHTML = `
    <h2>${user.name}</h2>
    <p>${user.email}</p>
    <p>${user.address || "No address available"}</p>
  `;

  try {
    const [friends, requests, suggestions] = await Promise.all([
      getData(`${API_BASE}/users/${user._id}/friends`),
      getData(`${API_BASE}/users/${user._id}/requests`),
      getData(`${API_BASE}/users/${user._id}/suggestions`)
    ]);
    
    // ✅ Friend Suggestions
document.getElementById("suggestionsList").innerHTML =
  suggestions.length > 0
    ? suggestions.map(s => {
        let buttonHtml = `
          <button class="btn" onclick="addFriend('${s._id}')">Add Friend</button>
        `;

        // Already sent a request
        if (user.sentRequests && user.sentRequests.includes(s._id)) {
          buttonHtml = `
            <button class="btn-secondary" onclick="cancelRequest('${s._id}')">Cancel Request</button>
          `;
        }

        // If the suggestion already sent you request
        if (user.friendRequests && user.friendRequests.includes(s._id)) {
          buttonHtml = `
            <button class="btn" onclick="accept('${s._id}')">Accept Request</button>
          `;
        }

        // Already friend
        if (user.friends && user.friends.includes(s._id)) {
          buttonHtml = `<button class="btn" disabled>Friend</button>`;
        }

        return `
          <li class="li">
            <img src="${s.profilePicture || '../images/default-avatar.png'}"
                 alt="pfp" class="avatar">
            ${s.name}
            ${buttonHtml}
            <button class="btn-secondary" onclick="viewProfile('${s._id}')">View Profile</button>
          </li>`;
    }).join("")
    : "<li>No friend suggestions</li>";

    // ✅ Friend Requests
    document.getElementById("requestsList").innerHTML =
      requests.length > 0
        ? requests.map(r => `
          <li class="li">
            <img src="${r.profilePicture || '../images/default-avatar.png'}" 
                 alt="pfp" class="avatar">
            ${r.name}
            <button class="btn" onclick="accept('${r._id}')">Accept</button>
          </li>`).join("")
        : "<li>No requests</li>";

    // ✅ Friends
    document.getElementById("friendsList").innerHTML =
      friends.length > 0
        ? friends.map(f => `
          <li class="li">
            <img src="${f.profilePicture || '../images/default-avatar.png'}" 
                 alt="pfp" class="avatar">
            ${f.name}
          </li>`).join("")
        : "<li>No friends yet</li>";
        console.log("freinds list" + f.name )


  } catch (err) {
    console.error("Error loading dashboard:", err);
  }
  await refreshUserData(); 
}

// ✅ Accept friend request
async function accept(friendId) {
  const res = await fetch(`${API_BASE}/users/${user._id}/accept-request/${friendId}`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}` },
  });
  const data = await res.json();
  alert(data.message);
  loadDashboard();
  await refreshUserData(); 
}

// ✅ Add friend
async function addFriend(friendId) {
  const res = await fetch(`${API_BASE}/users/${user._id}/send-request/${friendId}`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}` },
  });
  const data = await res.json();
  alert(data.message);
  loadDashboard();
  await refreshUserData(); 
}


async function cancelRequest(friendId) {
  const res = await fetch(`${API_BASE}/users/${user._id}/cancel-request/${friendId}`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}` },
  });

  const data = await res.json();
  alert(data.message);

  await refreshUserData();
}


// ✅ View profile
function viewProfile(friendId) {
  localStorage.setItem("viewUserId", friendId);
  window.location.href = "profile.html";
}

// ✅ Profile button (your own profile)
document.getElementById("profileBtn").addEventListener("click", () => {
  localStorage.setItem("viewUserId", user._id);
  window.location.href = "profile.html";
});

// ✅ Logout
document.getElementById("logoutLink").addEventListener("click", () => {
  localStorage.clear();
  window.location.href = "login.html";
});

loadDashboard();
