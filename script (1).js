// ---------- Saving data ----------
// The starting data is in data.js.
// After that everything is kept in the browser (localStorage)
try {
  const saved = localStorage.getItem("connecthub");
  if (saved) data = JSON.parse(saved);
} catch (error) {
  console.log("Could not load saved data");
}

let feedType = "all";

function save() {
  try {
    localStorage.setItem("connecthub", JSON.stringify(data));
  } catch (error) {
    console.log("Could not save data");
  }
}

// ---------- Helper functions ----------
const app = document.getElementById("app");

const getUser = (id) => data.users.find((user) => user.id === id);
const me = () => getUser(data.currentUser);

// Stops users from adding HTML code in posts
function clean(text) {
  return String(text)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

// The round letter picture. Change the colours here.
function avatar(user) {
  const colors = ["#ffb703", "#8ecae6", "#ffafcc", "#b7e4c7"];
  return `<div class="avatar" style="background:${colors[user.id % 4]}">${clean(user.name[0].toUpperCase())}</div>`;
}

// A person's name that opens their profile
function userLink(user) {
  return `<a class="name" href="#profile-${user.id}">${clean(user.name)}</a>`;
}

function followButton(user) {
  if (user.id === data.currentUser) return "";
  const isFollowing = me().following.includes(user.id);
  return `<button class="${isFollowing ? "light" : ""}" onclick="toggleFollow(${user.id})">
    ${isFollowing ? "Unfollow" : "Follow"}</button>`;
}

// ---------- Post card ----------
function postCard(post) {
  const author = getUser(post.userId);
  const liked = post.likes.includes(data.currentUser);

  const comments = post.comments
    .map((c) => `<div class="comment">${userLink(getUser(c.userId))} ${clean(c.text)}</div>`)
    .join("");

  return `
    <div class="box">
      <div class="row">
        ${avatar(author)}
        <div class="grow">${userLink(author)}<div class="small">${post.time}</div></div>
        ${author.id === data.currentUser ? `<button class="light" onclick="deletePost(${post.id})">Delete</button>` : ""}
      </div>
      <p class="text">${clean(post.text)}</p>
      <button class="${liked ? "liked" : "light"}" onclick="toggleLike(${post.id})">
        ${liked ? "♥ Liked" : "♡ Like"} ${post.likes.length}
      </button>
      <span class="small">${post.comments.length} comments</span>
      ${comments}
      <form class="row" onsubmit="addComment(event, ${post.id})">
        <input class="grow" style="width:auto" placeholder="Write a comment" required>
        <button>Reply</button>
      </form>
    </div>`;
}

// Newest posts first
function showPosts(list) {
  if (list.length === 0) return `<div class="box">No posts yet.</div>`;
  return [...list].sort((a, b) => b.id - a.id).map(postCard).join("");
}

// ---------- Pages ----------
// Home: the new post box and the feed
function homePage() {
  let posts = data.posts;
  if (feedType === "following") {
    posts = posts.filter((p) => me().following.includes(p.userId) || p.userId === data.currentUser);
  }

  app.innerHTML = `
    <form class="box" onsubmit="addPost(event)">
      <textarea id="postText" rows="3" maxlength="500" placeholder="What's on your mind?" required></textarea>
      <button>Post</button>
    </form>
    <div class="row" style="margin-bottom:14px">
      <button class="${feedType === "all" ? "" : "light"}" onclick="changeFeed('all')">All posts</button>
      <button class="${feedType === "following" ? "" : "light"}" onclick="changeFeed('following')">Following</button>
    </div>
    ${showPosts(posts)}`;
}

// People: everyone except you
function peoplePage() {
  const others = data.users.filter((u) => u.id !== data.currentUser);
  app.innerHTML = "<h2>People</h2>" + others.map((user) => `
    <div class="box row">
      ${avatar(user)}
      <div class="grow">${userLink(user)}<div class="small">@${clean(user.username)}</div></div>
      ${followButton(user)}
    </div>`).join("");
}

// Profile: details, followers and that person's posts
function profilePage(id) {
  const user = getUser(id);
  if (!user) {
    app.innerHTML = `<div class="box">User not found.</div>`;
    return;
  }
  const posts = data.posts.filter((p) => p.userId === id);
  const followers = data.users.filter((u) => u.following.includes(id));
  const following = user.following.map(getUser);
  const names = (list) => list.map(userLink).join(", ") || "None";

  app.innerHTML = `
    <div class="box">
      <div class="cover"></div>
      <div class="row">
        ${avatar(user)}
        <div class="grow"><h2>${clean(user.name)}</h2><div class="small">@${clean(user.username)}</div></div>
        ${followButton(user)}
      </div>
      <p class="text">${clean(user.bio)}</p>
      <p><b>${posts.length}</b> posts</p>
      <p class="grow"><b>${followers.length}</b> followers: ${names(followers)}</p>
      <p class="grow"><b>${following.length}</b> following: ${names(following)}</p>
      ${id === data.currentUser ? `
        <form onsubmit="editProfile(event)">
          <input id="editName" value="${clean(user.name)}" required>
          <input id="editBio" value="${clean(user.bio)}" placeholder="Bio">
          <button>Save profile</button>
        </form>` : ""}
    </div>
    ${showPosts(posts)}`;
}

// Login and sign up forms
function loginPage() {
  app.innerHTML = `
    <form class="box" onsubmit="login(event)">
      <h2>Login</h2>
      <input id="loginUser" placeholder="Username" required>
      <input id="loginPass" type="password" placeholder="Password" required>
      <p class="error" id="loginError"></p>
      <button>Login</button>
    </form>
    <form class="box" onsubmit="register(event)">
      <h2>Create account</h2>
      <input id="regName" placeholder="Full name" required>
      <input id="regUser" placeholder="Username" required>
      <input id="regPass" type="password" placeholder="Password (min 6 characters)" minlength="6" required>
      <p class="error" id="regError"></p>
      <button>Sign up</button>
    </form>`;
}

// ---------- Actions ----------
// Create a new account
function register(event) {
  event.preventDefault();
  const name = document.getElementById("regName").value.trim();
  const username = document.getElementById("regUser").value.trim().toLowerCase();
  const password = document.getElementById("regPass").value;

  if (!name || !username || data.users.some((u) => u.username === username)) {
    document.getElementById("regError").textContent = "Enter a name and a username that is not taken.";
    return;
  }

  // Note: a real website must hash passwords on a server
  const user = { id: Date.now(), name, username, bio: "", password, following: [] };
  data.users.push(user);
  data.currentUser = user.id;
  save();
  location.hash = "home";
  render();
}

function login(event) {
  event.preventDefault();
  const username = document.getElementById("loginUser").value.trim().toLowerCase();
  const password = document.getElementById("loginPass").value;
  const user = data.users.find((u) => u.username === username && u.password === password);

  if (!user) {
    document.getElementById("loginError").textContent = "Wrong username or password.";
    return;
  }
  data.currentUser = user.id;
  save();
  location.hash = "home";
  render();
}

function logout() {
  data.currentUser = null;
  update();
}

// Publish a new post
function addPost(event) {
  event.preventDefault();
  const text = document.getElementById("postText").value.trim();
  if (!text) return;
  data.posts.push({
    id: Date.now(), userId: data.currentUser, text,
    time: new Date().toLocaleString(), likes: [], comments: []
  });
  update();
}

function deletePost(postId) {
  data.posts = data.posts.filter((p) => p.id !== postId);
  update();
}

// Adds the id if it is missing, removes it if it is there
function toggle(list, id) {
  const index = list.indexOf(id);
  if (index === -1) list.push(id);
  else list.splice(index, 1);
}

function toggleLike(postId) {
  toggle(data.posts.find((p) => p.id === postId).likes, data.currentUser);
  update();
}

function toggleFollow(userId) {
  toggle(me().following, userId);
  update();
}

function addComment(event, postId) {
  event.preventDefault();
  const text = event.target.querySelector("input").value.trim();
  if (!text) return;
  data.posts.find((p) => p.id === postId).comments.push({ userId: data.currentUser, text });
  update();
}

function editProfile(event) {
  event.preventDefault();
  const name = document.getElementById("editName").value.trim();
  if (name) me().name = name;
  me().bio = document.getElementById("editBio").value.trim();
  update();
}

function changeFeed(type) {
  feedType = type;
  render();
}

function update() {
  save();
  render();
}

// Right side box with people to follow
function showSidebar() {
  const list = data.users.filter((u) => u.id !== data.currentUser && !me().following.includes(u.id));
  document.getElementById("side").innerHTML = `<div class="box"><h3>Who to follow</h3>
    ${list.slice(0, 4).map((u) => `<div class="row" style="margin-top:10px">${avatar(u)}
      <div class="grow">${userLink(u)}</div>${followButton(u)}</div>`).join("") || "You follow everyone!"}</div>`;
}

// ---------- Show the correct page ----------
function render() {
  const nav = document.getElementById("nav");

  const layout = document.getElementById("layout");
  layout.classList.toggle("single", !me());

  if (!me()) {
    document.getElementById("side").innerHTML = "";
    nav.innerHTML = `<span class="logo">ConnectHub</span>`;
    loginPage();
    return;
  }

  nav.innerHTML = `
    <span class="logo">ConnectHub</span>
    <a href="#home">Home</a>
    <a href="#people">People</a>
    <a href="#profile-${data.currentUser}">My profile</a>
    <a href="#" onclick="logout(); return false;">Logout</a>`;

  const [page, id] = location.hash.slice(1).split("-");
  if (page === "people") peoplePage();
  else if (page === "profile") profilePage(Number(id));
  else homePage();

  showSidebar();
  nav.querySelectorAll("a").forEach((link) => {
    link.classList.toggle("active", link.getAttribute("href") === (location.hash || "#home"));
  });
}

window.addEventListener("hashchange", render);
render();
