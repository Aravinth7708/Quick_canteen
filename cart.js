// Global cart system - works with or without backend
const GlobalCart = (function () {
  let cart = [];
  let listeners = [];

  function getCart() {
    return cart;
  }

  function setCart(newCart) {
    cart = newCart;
    saveToLocalStorage();
    notifyListeners();
  }

  function loadFromLocalStorage() {
    try {
      const stored = localStorage.getItem('quick_canteen_cart');
      cart = stored ? JSON.parse(stored) : [];
      console.log('💾 Loaded cart from localStorage:', cart);
    } catch (e) {
      console.error('❌ Error loading cart from localStorage:', e);
      cart = [];
    }
  }

  function saveToLocalStorage() {
    localStorage.setItem('quick_canteen_cart', JSON.stringify(cart));
  }

  function addItem(item) {
    console.log('✅ Adding item to cart:', item);
    const existing = cart.find((c) => c.id === item.id);
    if (existing) {
      existing.qty += 1;
      console.log(`Updated quantity for ${item.name}: ${existing.qty}`);
    } else {
      cart.push({ ...item, qty: 1 });
      console.log(`Added new item: ${item.name}`);
    }
    saveToLocalStorage();
    notifyListeners();
    console.log('Current cart:', cart);
  }

  function updateQty(id, qty) {
    if (qty <= 0) {
      cart = cart.filter((c) => c.id !== id);
    } else {
      const item = cart.find((c) => c.id === id);
      if (item) item.qty = qty;
    }
    saveToLocalStorage();
    notifyListeners();
  }

  function removeItem(id) {
    cart = cart.filter((c) => c.id !== id);
    saveToLocalStorage();
    notifyListeners();
  }

  function clearCart() {
    cart = [];
    saveToLocalStorage();
    notifyListeners();
  }

  function getTotalItems() {
    return cart.reduce((sum, item) => sum + item.qty, 0);
  }

  function getTotalPrice() {
    return cart.reduce((sum, item) => sum + item.price * item.qty, 0);
  }

  function subscribe(callback) {
    listeners.push(callback);
    return () => {
      listeners = listeners.filter((l) => l !== callback);
    };
  }

  function notifyListeners() {
    listeners.forEach((callback) => callback(cart));
  }

  loadFromLocalStorage();
  console.log('🚀 GlobalCart initialized with', cart.length, 'items');

  return {
    getCart,
    setCart,
    addItem,
    updateQty,
    removeItem,
    clearCart,
    getTotalItems,
    getTotalPrice,
    subscribe,
  };
})();

// Expose GlobalCart to window so React can access it
window.GlobalCart = GlobalCart;
console.log('✅ GlobalCart exposed to window for React access');

// Update cart badge in nav
function updateCartBadge() {
  const badge = document.getElementById('cart-badge');
  const mobileBadge = document.getElementById('mobile-cart-badge');
  const count = GlobalCart.getTotalItems();
  
  if (badge) {
    badge.textContent = count;
    badge.style.display = count > 0 ? 'flex' : 'none';
  }
  
  if (mobileBadge) {
    mobileBadge.textContent = count;
    mobileBadge.style.display = count > 0 ? 'flex' : 'none';
  }
}

// Toggle cart modal
function toggleCartModal() {
  const modal = document.getElementById('cart-modal');
  if (modal) {
    modal.classList.toggle('open');
    if (modal.classList.contains('open')) {
      renderCartModal();
    }
  }
}

function renderCartModal() {
  const modalBody = document.getElementById('cart-modal-body');
  const cart = GlobalCart.getCart();
  if (!modalBody) return;

  if (cart.length === 0) {
    modalBody.innerHTML = '<div class="cart-empty">Your cart is empty</div>';
    return;
  }

  let html = '<div class="cart-items">';
  cart.forEach((item) => {
    html += `
      <div class="cart-modal-item">
        <div class="cart-item-info">
          <strong>${item.name}</strong>
          <div class="muted">₹${item.price.toFixed(2)}</div>
        </div>
        <div class="cart-item-controls">
          <button class="qty-btn" onclick="GlobalCart.updateQty(${item.id}, ${item.qty - 1})">-</button>
          <span class="qty">${item.qty}</span>
          <button class="qty-btn" onclick="GlobalCart.updateQty(${item.id}, ${item.qty + 1})">+</button>
          <button class="remove-btn" onclick="GlobalCart.removeItem(${item.id})">
            <i class="ri-delete-bin-line"></i>
          </button>
        </div>
      </div>
    `;
  });
  html += '</div>';
  html += `
    <div class="cart-modal-footer">
      <div class="cart-modal-total">
        <strong>Total:</strong> ₹${GlobalCart.getTotalPrice().toFixed(2)}
      </div>
      <button class="btn" onclick="goToOrder()">
        Proceed to Order
        <span><i class="ri-arrow-right-line"></i></span>
      </button>
    </div>
  `;
  modalBody.innerHTML = html;
}

function goToOrder() {
  toggleCartModal();
  
  // Always redirect to the dedicated order page
  window.location.href = 'order.html';
}

// Setup add to cart buttons
function setupAddToCartButtons() {
  console.log('🛒 Setting up Add to Cart buttons...');
  const buttons = document.querySelectorAll('[data-add-to-cart]');
  console.log(`Found ${buttons.length} add-to-cart buttons`);
  
  buttons.forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      console.log('🛒 Add to Cart clicked');
      const itemData = btn.getAttribute('data-add-to-cart');
      if (itemData) {
        try {
          const item = JSON.parse(itemData);
          console.log('Adding item to cart:', item);
          GlobalCart.addItem(item);
          showAddToCartFeedback(btn);
        } catch (err) {
          console.error('❌ Invalid item data', err);
        }
      }
    });
  });
}

function showAddToCartFeedback(btn) {
  const original = btn.innerHTML;
  btn.innerHTML = '<i class="ri-check-line"></i> Added';
  btn.disabled = true;
  setTimeout(() => {
    btn.innerHTML = original;
    btn.disabled = false;
  }, 1000);
}

// Subscribe to cart changes
GlobalCart.subscribe(() => {
  updateCartBadge();
  const modal = document.getElementById('cart-modal');
  if (modal && modal.classList.contains('open')) {
    renderCartModal();
  }
});

// Initialize on load
document.addEventListener('DOMContentLoaded', () => {
  console.log('🚀 Cart system initializing...');
  updateCartBadge();
  setupAddToCartButtons();
  
  // Setup cart modal close
  const closeBtn = document.getElementById('cart-modal-close');
  if (closeBtn) {
    closeBtn.addEventListener('click', toggleCartModal);
    console.log('✅ Cart modal close button setup');
  }
  
  // Setup cart button
  const cartBtn = document.getElementById('cart-btn');
  if (cartBtn) {
    cartBtn.addEventListener('click', toggleCartModal);
    console.log('✅ Cart button setup');
  }
  
  console.log('✅ Cart system ready!');
});
