// Sample products data
const products = [
  { id: 1, name: 'Product 1', price: 10.00, image: 'https://via.placeholder.com/150', description: 'Description 1' },
  { id: 2, name: 'Product 2', price: 20.00, image: 'https://via.placeholder.com/150', description: 'Description 2' },
  { id: 3, name: 'Product 3', price: 30.00, image: 'https://via.placeholder.com/150', description: 'Description 3' },
  // Add more products as needed
];

// Cart functionality
let cart = JSON.parse(localStorage.getItem('cart')) || [];
let users = JSON.parse(localStorage.getItem('users')) || [];
let orders = JSON.parse(localStorage.getItem('orders')) || [];
let currentUser = JSON.parse(localStorage.getItem('currentUser')) || null;

// Update cart count
function updateCartCount() {
  const count = cart.reduce((sum, item) => sum + item.quantity, 0);
  document.querySelectorAll('#cart-count').forEach(el => el.textContent = count);
}

// Display products
function displayProducts(productsToShow = products) {
  const productList = document.getElementById('product-list');
  if (!productList) return;
  productList.innerHTML = '';
  productsToShow.forEach(product => {
    const productEl = document.createElement('div');
    productEl.className = 'product';
    productEl.innerHTML = `
      <img src="${product.image}" alt="${product.name}">
      <h3>${product.name}</h3>
      <p>$${product.price.toFixed(2)}</p>
      <p>${product.description}</p>
      <button onclick="addToCart(${product.id})">Add to Cart</button>
    `;
    productList.appendChild(productEl);
  });
}

// Add to cart
function addToCart(productId) {
  const product = products.find(p => p.id === productId);
  const cartItem = cart.find(item => item.id === productId);
  if (cartItem) {
    cartItem.quantity++;
  } else {
    cart.push({ ...product, quantity: 1 });
  }
  localStorage.setItem('cart', JSON.stringify(cart));
  updateCartCount();
  alert('Added to cart!');
}

// Display cart
function displayCart() {
  const cartItems = document.getElementById('cart-items');
  if (!cartItems) return;
  cartItems.innerHTML = '';
  let total = 0;
  cart.forEach(item => {
    total += item.price * item.quantity;
    const itemEl = document.createElement('div');
    itemEl.className = 'cart-item';
    itemEl.innerHTML = `
      <div>
        <h4>${item.name}</h4>
        <p>$${item.price.toFixed(2)} x ${item.quantity}</p>
      </div>
      <button onclick="removeFromCart(${item.id})">Remove</button>
    `;
    cartItems.appendChild(itemEl);
  });
  document.getElementById('cart-total').textContent = total.toFixed(2);
}

// Remove from cart
function removeFromCart(productId) {
  cart = cart.filter(item => item.id !== productId);
  localStorage.setItem('cart', JSON.stringify(cart));
  updateCartCount();
  displayCart();
}

// Checkout
function handleCheckout(event) {
  event.preventDefault();
  if (cart.length === 0) {
    alert('Cart is empty!');
    return;
  }
  // Simulate payment processing
  alert('Payment processed successfully!');
  // Create order
  const order = {
    id: Date.now(),
    items: [...cart],
    total: cart.reduce((sum, item) => sum + item.price * item.quantity, 0),
    status: 'Processing',
    date: new Date().toISOString()
  };
  orders.push(order);
  localStorage.setItem('orders', JSON.stringify(orders));
  if (currentUser) {
    currentUser.orders = currentUser.orders || [];
    currentUser.orders.push(order.id);
    localStorage.setItem('currentUser', JSON.stringify(currentUser));
    const userIndex = users.findIndex(u => u.username === currentUser.username);
    if (userIndex !== -1) users[userIndex] = currentUser;
    localStorage.setItem('users', JSON.stringify(users));
  }
  cart = [];
  localStorage.setItem('cart', JSON.stringify(cart));
  updateCartCount();
  document.getElementById('checkout-form').style.display = 'none';
  document.getElementById('order-confirmation').style.display = 'block';
  document.getElementById('order-id').textContent = order.id;
}

// Account functionality
function showSignup() {
  document.getElementById('login-form').style.display = 'none';
  document.getElementById('signup-form').style.display = 'block';
}

function showLogin() {
  document.getElementById('signup-form').style.display = 'none';
  document.getElementById('login-form').style.display = 'block';
}

function handleLogin(event) {
  event.preventDefault();
  const username = document.getElementById('username').value;
  const password = document.getElementById('password').value;
  const user = users.find(u => u.username === username && u.password === password);
  if (user) {
    currentUser = user;
    localStorage.setItem('currentUser', JSON.stringify(currentUser));
    showDashboard();
  } else {
    alert('Invalid credentials');
  }
}

function handleSignup(event) {
  event.preventDefault();
  const username = document.getElementById('new-username').value;
  const password = document.getElementById('new-password').value;
  const email = document.getElementById('email').value;
  if (users.find(u => u.username === username)) {
    alert('Username already exists');
    return;
  }
  const newUser = { username, password, email, orders: [] };
  users.push(newUser);
  localStorage.setItem('users', JSON.stringify(users));
  currentUser = newUser;
  localStorage.setItem('currentUser', JSON.stringify(currentUser));
  showDashboard();
}

function showDashboard() {
  document.getElementById('login-form').style.display = 'none';
  document.getElementById('signup-form').style.display = 'none';
  document.getElementById('account-dashboard').style.display = 'block';
  document.getElementById('user-name').textContent = currentUser.username;
  document.getElementById('profile-name').value = currentUser.name || '';
  document.getElementById('profile-email').value = currentUser.email;
  document.getElementById('profile-address').value = currentUser.address || '';
  displayOrderHistory();
}

function handleProfileUpdate(event) {
  event.preventDefault();
  currentUser.name = document.getElementById('profile-name').value;
  currentUser.email = document.getElementById('profile-email').value;
  currentUser.address = document.getElementById('profile-address').value;
  localStorage.setItem('currentUser', JSON.stringify(currentUser));
  const userIndex = users.findIndex(u => u.username === currentUser.username);
  if (userIndex !== -1) users[userIndex] = currentUser;
  localStorage.setItem('users', JSON.stringify(users));
  alert('Profile updated!');
}

function displayOrderHistory() {
  const orderHistory = document.getElementById('order-history');
  orderHistory.innerHTML = '';
  if (!currentUser.orders) return;
  currentUser.orders.forEach(orderId => {
    const order = orders.find(o => o.id === orderId);
    if (order) {
      const li = document.createElement('li');
      li.innerHTML = `Order ${order.id} - $${order.total.toFixed(2)} - ${order.status}`;
      orderHistory.appendChild(li);
    }
  });
}

function logout() {
  currentUser = null;
  localStorage.removeItem('currentUser');
  document.getElementById('account-dashboard').style.display = 'none';
  document.getElementById('login-form').style.display = 'block';
}

// Search and filter
function handleSearch() {
  const query = document.getElementById('search-input').value.toLowerCase();
  const filtered = products.filter(p => p.name.toLowerCase().includes(query));
  displayProducts(filtered);
}

// Analytics (Google Analytics snippet placeholder)
(function(i,s,o,g,r,a,m){i['GoogleAnalyticsObject']=r;i[r]=i[r]||function(){
(i[r].q=i[r].q||[]).push(arguments)},i[r].l=1*new Date();a=s.createElement(o),
m=s.getElementsByTagName(o)[0];a.async=1;a.src=g;m.parentNode.insertBefore(a,m)
})(window,document,'script','https://www.google-analytics.com/analytics.js','ga');
ga('create', 'UA-XXXXX-Y', 'auto');
ga('send', 'pageview');

// Event listeners
document.addEventListener('DOMContentLoaded', () => {
  updateCartCount();
  displayProducts();
  displayCart();
  if (currentUser) showDashboard();
  const searchInput = document.getElementById('search-input');
  if (searchInput) searchInput.addEventListener('input', handleSearch);
  const checkoutForm = document.getElementById('checkout-form');
  if (checkoutForm) checkoutForm.addEventListener('submit', handleCheckout);
  const loginForm = document.getElementById('login');
  if (loginForm) loginForm.addEventListener('submit', handleLogin);
  const signupForm = document.getElementById('signup');
  if (signupForm) signupForm.addEventListener('submit', handleSignup);
  const profileForm = document.getElementById('profile-form');
  if (profileForm) profileForm.addEventListener('submit', handleProfileUpdate);
  const showSignupLink = document.getElementById('show-signup');
  if (showSignupLink) showSignupLink.addEventListener('click', showSignup);
  const showLoginLink = document.getElementById('show-login');
  if (showLoginLink) showLoginLink.addEventListener('click', showLogin);
  const logoutBtn = document.getElementById('logout');
  if (logoutBtn) logoutBtn.addEventListener('click', logout);
});
