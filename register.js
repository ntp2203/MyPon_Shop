import { initializeApp } from "https://www.gstatic.com/firebasejs/12.5.0/firebase-app.js";
import { getAuth, createUserWithEmailAndPassword } from "https://www.gstatic.com/firebasejs/12.5.0/firebase-auth.js";

const firebaseConfig = {
  apiKey: "AIzaSyAcYS1ODomQ99zFEmWJl2FZrWa8dyObU9U",
  authDomain: "mypon-shop.firebaseapp.com",
  projectId: "mypon-shop",
  storageBucket: "mypon-shop.firebasestorage.app",
  messagingSenderId: "1045005682379",
  appId: "1:1045005682379:web:ab506072f8ce3df2f83d4e",
  measurementId: "G-B4CMPY6RDF"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);

document.getElementById("registerForm").addEventListener("submit", async e => {
  e.preventDefault();
  const email = document.getElementById("email").value;
  const password = document.getElementById("password").value;
  try {
    await createUserWithEmailAndPassword(auth, email, password);
    alert("Đăng ký thành công! Vui lòng đăng nhập.");
    window.location.href = "index.html";
  } catch (err) {
    alert("Đăng ký thất bại: " + err.message);
  }
});
