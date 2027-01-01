// ==========================================================
// STARTING DATA: change the sample people and posts here.
// This is used only the FIRST time. After that the browser
// keeps its own saved copy. To see your changes, open the
// browser console (F12), type localStorage.clear() and refresh.
// ==========================================================
let data = {
  users: [
    { id: 1, name: "Aisha Khan", username: "aisha", bio: "I love photography.", password: "", following: [] },
    { id: 2, name: "Rohan Patil", username: "rohan", bio: "CS student and cricket fan.", password: "", following: [1] }
  ],
  posts: [
    { id: 1, userId: 1, text: "Captured a beautiful sunset today!", time: "Sample post", likes: [2], comments: [] },
    { id: 2, userId: 2, text: "Exams are coming. Time to study.", time: "Sample post", likes: [], comments: [] }
  ],
  currentUser: null
};
