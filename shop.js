import { initializeApp } from "https://www.gstatic.com/firebasejs/12.5.0/firebase-app.js";
import { getAuth, onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/12.5.0/firebase-auth.js";
import { getFirestore, collection, getDocs, addDoc, deleteDoc, doc } from "https://www.gstatic.com/firebasejs/12.5.0/firebase-firestore.js";

// Firebase config
const firebaseConfig = {
  apiKey: "AIzaSyAcYS1ODomQ99zFEmWJl2FZrWa8dyObU9U",
  authDomain: "mypon-shop.firebaseapp.com",
  projectId: "mypon-shop",
  storageBucket: "mypon-shop.firebasestorage.app",
  messagingSenderId: "1045005682379",
  appId: "1:1045005682379:web:ab506072f8ce3df2f83d4e",
  measurementId: "G-B4CMPY6RDF"
};

// Khởi tạo Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

let currentUser = null;

const productList = document.getElementById("productList");
const cartList = document.getElementById("cartList");
const adminForm = document.getElementById("adminForm");

const adminEmail = "nguyentienphatpro@gmail.com";

// Kiểm tra đăng nhập
onAuthStateChanged(auth, (user) => {
  if (!user) {
    window.location.href = "index.html";
  } else {
    currentUser = user;
    if (user.email === adminEmail) adminForm.style.display = "block";
    else adminForm.style.display = "none";

    loadProducts();
    loadCart(false); // sidebar ẩn ban đầu
  }
});

// Đăng xuất
document.getElementById("logoutBtn").addEventListener("click", () => {
  signOut(auth).then(() => window.location.href = "index.html");
});

// Thêm sản phẩm (admin)
document.getElementById("addProductBtn").addEventListener("click", async () => {
  const name = document.getElementById("productName").value.trim();
  const price = Number(document.getElementById("productPrice").value);
  const imageUrl = document.getElementById("productImage").value.trim();
  if (!name || !price) return alert("Vui lòng nhập đủ thông tin!");
  await addDoc(collection(db, "products"), { name, price, imageUrl });
  alert("Sản phẩm đã được thêm!");
  document.getElementById("productName").value = "";
  document.getElementById("productPrice").value = "";
  document.getElementById("productImage").value = "";
  loadProducts();
});

// Xem giỏ hàng
document.getElementById("viewCartBtn").addEventListener("click", () => {
  loadCart(true);
});

// Load sản phẩm
async function loadProducts() {
  productList.innerHTML = "";
  const snapshot = await getDocs(collection(db, "products"));
  if (snapshot.empty) productList.innerHTML = "<p>Chưa có sản phẩm nào.</p>";

  snapshot.forEach(docSnap => {
    const p = docSnap.data();
    const div = document.createElement("div");
    div.className = "product";
    div.innerHTML = `
      <img src="${p.imageUrl || 'https://via.placeholder.com/200'}" alt="${p.name}" class="product-img" style="width:200px;height:200px;object-fit:cover;border-radius:8px;">
      <h3>${p.name}</h3>
      <p>Giá: ${Number(p.price).toLocaleString()} đ</p>
      <button>🛒 Thêm vào giỏ</button>
    `;
    const btn = div.querySelector("button");
    const imgEl = div.querySelector("img");
    btn.addEventListener("click", () => addToCart(docSnap.id, p.name, Number(p.price), imgEl));
    productList.appendChild(div);
  });
}

// Thêm vào giỏ hàng với hiệu ứng bay
async function addToCart(id, name, price, imgElement) {
  if (!currentUser) return;

  const flyingImg = imgElement.cloneNode(true);
  flyingImg.classList.add("flying-img");
  flyingImg.style.position = "fixed";
  flyingImg.style.width = imgElement.width + "px";
  flyingImg.style.height = imgElement.height + "px";
  flyingImg.style.transition = "all 0.7s ease-in-out";
  flyingImg.style.zIndex = "9999";
  document.body.appendChild(flyingImg);

  const rect = imgElement.getBoundingClientRect();
  flyingImg.style.left = rect.left + "px";
  flyingImg.style.top = rect.top + "px";

  const cartBtn = document.getElementById("viewCartBtn");
  const cartRect = cartBtn.getBoundingClientRect();

  setTimeout(() => {
    flyingImg.style.left = cartRect.left + "px";
    flyingImg.style.top = cartRect.top + "px";
    flyingImg.style.width = "0px";
    flyingImg.style.height = "0px";
    flyingImg.style.opacity = "0";
  }, 10);

  flyingImg.addEventListener("transitionend", () => flyingImg.remove());

  const cartRef = collection(db, "carts", currentUser.uid, "items");
  await addDoc(cartRef, { productId: id, name, price });
  loadCart(true);
}

// Load giỏ hàng
async function loadCart(open = false, showCheckoutForm = false, showOrderStatus = false, orderData = null) {
  if (!currentUser) return;

  cartList.style.position = "fixed";
  cartList.style.top = "0";
  cartList.style.right = "0";
  cartList.style.height = "100vh";
  cartList.style.width = "320px";
  cartList.style.background = "#fff";
  cartList.style.boxShadow = "-3px 0 8px rgba(50, 40, 40, 0.2)";
  cartList.style.padding = "20px";
  cartList.style.overflowY = "auto";
  cartList.style.zIndex = "999";
  cartList.style.transition = "transform 0.3s ease";
  cartList.style.transform = open ? "translateX(0)" : "translateX(100%)";

  let html = `<div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:20px;">
    <h2>Giỏ hàng</h2>
    <button id="closeCartBtn" style="background:none; border:none; font-size:20px; cursor:pointer;">✖</button>
  </div>`;

  if (showOrderStatus && orderData) {
    html += `
      <p style="margin-top:20px;">Cảm ơn ${orderData.fullName}!<br>Đơn hàng của bạn đang được giao đến địa chỉ:<br>${orderData.address}<br>SĐT: ${orderData.phone}</p>
    `;
  } else if (showCheckoutForm) {
    html += `
      <h3>Thông tin giao hàng</h3>
      <input id="fullName" placeholder="Họ và tên" style="width:100%; margin:5px 0; padding:5px;">
      <input id="address" placeholder="Địa chỉ" style="width:100%; margin:5px 0; padding:5px;">
      <input id="phone" placeholder="Số điện thoại" style="width:100%; margin:5px 0; padding:5px;">
      <button id="confirmOrderBtn" style="width:100%; margin-top:10px; padding:8px; background:#4caf50;color:#fff;border:none;border-radius:4px;">Xác nhận đơn hàng</button>
    `;
  } else {
    const cartRef = collection(db, "carts", currentUser.uid, "items");
    const snapshot = await getDocs(cartRef);

    if (snapshot.empty) {
      html += `<p style="text-align:center; margin-top:50px;">Chưa có sản phẩm trong giỏ hàng.</p>`;
    } else {
      let total = 0;
      snapshot.forEach(docSnap => {
        const item = docSnap.data();
        total += item.price;
        html += `
          <div class="cart-item" style="display:flex; justify-content:space-between; padding:5px 0;">
            <div>${item.name}<br>Giá: ${item.price.toLocaleString()} đ</div>
            <button onclick="removeItem('${docSnap.id}')" style="background:#e53935;color:#fff;border:none;padding:3px 6px;border-radius:3px;">Xóa</button>
          </div>
        `;
      });
      html += `<h3>Tổng: ${total.toLocaleString()} đ</h3>`;
      html += `<button id="checkoutBtn" style="width:100%; margin-top:10px; padding:8px; background:#4caf50;color:#fff;border:none;border-radius:4px;">Thanh toán</button>`;
    }
  }

  cartList.innerHTML = html;

  document.getElementById("closeCartBtn").addEventListener("click", () => cartList.style.transform = "translateX(100%)");

  const checkoutBtn = document.getElementById("checkoutBtn");
  if (checkoutBtn) checkoutBtn.addEventListener("click", () => loadCart(true, true));

  const confirmBtn = document.getElementById("confirmOrderBtn");
  if (confirmBtn) confirmBtn.addEventListener("click", confirmOrder);
}

// Xóa sản phẩm
async function removeItem(id) {
  if (!currentUser) return;
  const itemRef = doc(db, "carts", currentUser.uid, "items", id);
  await deleteDoc(itemRef);
  loadCart(true);
}

// Xác nhận đơn hàng
async function confirmOrder() {
  const fullName = document.getElementById("fullName").value.trim();
  const address = document.getElementById("address").value.trim();
  const phone = document.getElementById("phone").value.trim();

  if (!fullName || !address || !phone) {
    return alert("Vui lòng nhập đầy đủ thông tin!");
  }

  const cartRef = collection(db, "carts", currentUser.uid, "items");
  const snapshot = await getDocs(cartRef);
  if (snapshot.empty) return alert("Giỏ hàng trống!");

  let total = 0;
  const items = [];
  snapshot.forEach(docSnap => {
    const item = docSnap.data();
    total += item.price;
    items.push(item);
  });

  // Lưu đơn hàng vào Firestore
  await addDoc(collection(db, "orders"), {
    userId: currentUser.uid,
    fullName,
    address,
    phone,
    date: new Date().toISOString(),
    total,
    items,
    status: "Đang giao"
  });

  // Xóa giỏ hàng
  for (const docSnap of snapshot.docs) {
    await deleteDoc(doc(db, "carts", currentUser.uid, "items", docSnap.id));
  }

  loadCart(true, false, true, { fullName, address, phone });
}

// Gắn vào window
window.removeItem = removeItem;
window.loadCart = loadCart;

document.getElementById("newsletterForm").addEventListener("submit", e => {
  e.preventDefault();
  const email = document.getElementById("newsletterEmail").value;
  document.getElementById("newsletterMsg").textContent = `Cảm ơn ${email} đã đăng ký nhận thông tin!`;
  document.getElementById("newsletterForm").reset();
});

document.getElementById("contactForm").addEventListener("submit", e => {
  e.preventDefault();
  const name = document.getElementById("contactName").value;
  const email = document.getElementById("contactEmail").value;
  const message = document.getElementById("contactMessage").value;
  document.getElementById("contactMsg").textContent = `Cảm ơn ${name}, chúng tôi đã nhận tin nhắn của bạn!`;
  document.getElementById("contactForm").reset();
});
