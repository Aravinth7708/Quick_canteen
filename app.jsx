const { useState, useEffect } = React;

// Sample menu data (mirrors items shown in HTML)
const MENU_ITEMS = [
  { id: 1, name: 'Kala Bhuna', price: 50.99, desc: 'Slow-cooked beef with aromatic spices.' },
  { id: 2, name: 'Handi Mutton', price: 75.49, desc: 'Tender mutton simmered to perfection.' },
  { id: 3, name: 'Egg Curry', price: 30.99, desc: 'Boiled eggs in spiced tomato and onion gravy.' },
];

function formatTime(date) {
  return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

function formatDuration(minutes) {
  if (minutes < 60) return `${minutes} minutes`;
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  if (mins === 0) return `${hours} hour${hours > 1 ? 's' : ''}`;
  return `${hours} hour${hours > 1 ? 's' : ''} ${mins} min`;
}

function generateSlots(count = 12, intervalMinutes = 10) {
  const slots = [];
  const today = new Date();
  
  // Set start time to 12:00 PM (noon)
  const startTime = new Date(today);
  startTime.setHours(12, 0, 0, 0);
  
  // Set end time to 2:00 PM
  const endTime = new Date(today);
  endTime.setHours(14, 0, 0, 0);
  
  // Generate slots from 12:00 PM to 2:00 PM at specified intervals
  let currentTime = new Date(startTime);
  while (currentTime < endTime) {
    slots.push(currentTime.toISOString());
    currentTime = new Date(currentTime.getTime() + intervalMinutes * 60 * 1000);
  }
  
  return slots;
}

function calculatePrepTime(itemCount, queueLength) {
  // Base prep time: 5 minutes
  // + 2 minutes per item
  // + 3 minutes per order in queue (assuming each order takes 3 min)
  const basePrepTime = 5;
  const itemTime = itemCount * 2;
  const queueTime = queueLength * 3;
  return basePrepTime + itemTime + queueTime;
}

function readCounts() {
  try {
    return JSON.parse(localStorage.getItem('slotCounts') || '{}');
  } catch (e) {
    return {};
  }
}

function writeCounts(counts) {
  localStorage.setItem('slotCounts', JSON.stringify(counts));
}

function App() {
  console.log('📦 App component rendering...');
  
  // Initialize cart with GlobalCart data immediately if available
  const getInitialCart = () => {
    if (window.GlobalCart) {
      const cart = window.GlobalCart.getCart();
      console.log('📋 Loading initial cart:', cart);
      return cart;
    }
    console.log('⚠️ GlobalCart not available yet, starting with empty cart');
    return [];
  };
  
  const [menu] = useState(MENU_ITEMS);
  const [cart, setCart] = useState(getInitialCart);
  const [slots, setSlots] = useState(generateSlots());
  const [counts, setCounts] = useState(readCounts);
  const [backendAvailable, setBackendAvailable] = useState(false);
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [message, setMessage] = useState(null);

  // Sync with global cart
  useEffect(() => {
    console.log('🔄 Setting up cart sync...');
    let unsubscribe = null;
    
    // Retry until GlobalCart is available
    const setupCartSync = () => {
      if (!window.GlobalCart) {
        console.warn('⚠️ GlobalCart not ready yet, retrying in 100ms...');
        setTimeout(setupCartSync, 100);
        return;
      }
      
      const initialCart = window.GlobalCart.getCart();
      console.log('📋 Initial cart from GlobalCart:', initialCart);
      console.log('📊 Cart has', initialCart.length, 'items');
      setCart([...initialCart]); // Force new array reference
      
      unsubscribe = window.GlobalCart.subscribe((newCart) => {
        console.log('🔔 Cart updated via subscription:', newCart);
        setCart([...newCart]); // Force new array reference
      });
      
      console.log('✅ Cart sync setup complete');
    };
    
    setupCartSync();
    
    return () => {
      if (typeof unsubscribe === 'function') {
        console.log('🧹 Cleaning up cart subscription');
        unsubscribe();
      }
    };
  }, []);

  useEffect(() => {
    // persist local counts only when backend not available
    if (!backendAvailable) writeCounts(counts);
  }, [counts, backendAvailable]);

  // try to load slots and counts from backend
  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        const res = await fetch('/api/slots');
        if (!res.ok) throw new Error('no api');
        const json = await res.json();
        if (cancelled) return;
        setSlots(json.slots || generateSlots());
        setCounts(json.counts || {});
        setBackendAvailable(true);
      } catch (e) {
        // backend not available, continue using local storage
        setBackendAvailable(false);
      }
    }
    load();
    return () => { cancelled = true };
  }, []);

  // Recommend the best slot (min count)
  const recommendedSlot = React.useMemo(() => {
    let best = null;
    let min = Infinity;
    slots.forEach((s) => {
      const c = counts[s] || 0;
      if (c < min) {
        min = c;
        best = s;
      }
    });
    return best;
  }, [slots, counts]);

  function addToCart(item) {
    if (window.GlobalCart) {
      window.GlobalCart.addItem(item);
    }
    setMessage('Added to cart');
    setTimeout(() => setMessage(null), 1200);
  }

  function updateQty(id, qty) {
    if (window.GlobalCart) {
      window.GlobalCart.updateQty(id, qty);
      // Immediately refresh cart state
      const freshCart = window.GlobalCart.getCart();
      console.log('🔄 Cart updated, refreshing state:', freshCart);
      setCart([...freshCart]);
    }
  }

  async function placeOrder() {
    console.log('Place Order clicked');
    console.log('Cart:', cart);
    console.log('Selected slot:', selectedSlot);
    console.log('Recommended slot:', recommendedSlot);
    
    if (cart.length === 0) {
      setMessage('❌ Your cart is empty! Please add items from the menu or homepage.');
      setTimeout(() => setMessage(null), 3000);
      return;
    }
    const slot = selectedSlot || recommendedSlot;
    if (!slot) {
      setMessage('❌ Please select a pickup time slot');
      setTimeout(() => setMessage(null), 3000);
      return;
    }

    const itemCount = cart.reduce((sum, item) => sum + item.qty, 0);
    const queueLength = counts[slot] || 0;
    const prepTimeMinutes = calculatePrepTime(itemCount, queueLength);
    const readyTime = new Date(Date.now() + prepTimeMinutes * 60 * 1000);

    console.log('Processing order:', { itemCount, queueLength, prepTimeMinutes });

    if (backendAvailable) {
      try {
        const res = await fetch('/api/order', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ 
            items: cart, 
            slot,
            prepTime: prepTimeMinutes,
            readyTime: readyTime.toISOString()
          }),
        });
        if (!res.ok) throw new Error('Failed to place order');
        const json = await res.json();
        if (window.GlobalCart) {
          window.GlobalCart.clearCart();
        }
        setSelectedSlot(null);
        setMessage(`✅ Order placed successfully! ID: ${json.orderId}\n⏰ Your order will be ready in ${formatDuration(prepTimeMinutes)}\n🕒 Ready by: ${formatTime(readyTime)}\n📍 Please collect from the canteen counter.`);
        // refresh counts from backend
        const slotsRes = await fetch('/api/slots');
        if (slotsRes.ok) {
          const j = await slotsRes.json();
          setCounts(j.counts || {});
        }
      } catch (e) {
        console.error('Order error:', e);
        setMessage('❌ Order failed (server error). Please try again.');
        setTimeout(() => setMessage(null), 3000);
      }
    } else {
      // local fallback
      setCounts((prev) => {
        const next = { ...prev };
        next[slot] = (next[slot] || 0) + 1;
        return next;
      });

      const order = {
        id: 'ORD-' + Date.now().toString(36).toUpperCase(),
        items: cart,
        slot,
        prepTime: prepTimeMinutes,
        readyTime: readyTime.toISOString(),
        placedAt: new Date().toISOString(),
      };
      const orders = JSON.parse(localStorage.getItem('orders') || '[]');
      orders.push(order);
      localStorage.setItem('orders', JSON.stringify(orders));

      // clear cart
      if (window.GlobalCart) {
        window.GlobalCart.clearCart();
      }
      setSelectedSlot(null);
      setMessage(`✅ Order placed successfully! ID: ${order.id}\n⏰ Your order will be ready in ${formatDuration(prepTimeMinutes)}\n🕒 Ready by: ${formatTime(readyTime)}\n📍 Please collect from the canteen counter.`);
    }
  }

  return (
    <div className="order-app">      
      <div className="order-panel" style={{maxWidth: '800px', margin: '0 auto'}}>
        <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem'}}>
          <h3 style={{margin: 0}}>Your Cart</h3>
          <button 
            onClick={() => {
              if (window.GlobalCart) {
                const freshCart = window.GlobalCart.getCart();
                console.log('🔄 Manual cart refresh:', freshCart);
                setCart([...freshCart]);
              } else {
                alert('GlobalCart not available. Please refresh the page.');
              }
            }}
            style={{
              padding: '0.5rem 1rem',
              background: '#3b82f6',
              color: 'white',
              border: 'none',
              borderRadius: '0.5rem',
              cursor: 'pointer',
              fontSize: '0.85rem',
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem'
            }}
          >
            <i className="ri-refresh-line"></i> Sync Cart
          </button>
        </div>
        <div className="cart-list">
          {cart.length === 0 && (
            <div className="cart-empty-state">
              <i className="ri-shopping-cart-line" style={{fontSize: '3rem', color: '#ccc', marginBottom: '1rem'}}></i>
              <p className="muted">Cart is empty</p>
              <p style={{fontSize: '0.9rem', color: '#999'}}>Add items from the menu page to get started</p>
              <a href="menu.html" style={{
                display: 'inline-block',
                marginTop: '1rem',
                padding: '0.75rem 1.5rem',
                background: 'var(--primary-color)',
                color: 'white',
                textDecoration: 'none',
                borderRadius: '0.5rem',
                fontWeight: 'bold'
              }}>
                Browse Menu
              </a>
            </div>
          )}
          {cart.map((c) => (
            <div key={c.id} className="cart-item">
              <div>
                <strong>{c.name}</strong>
                <div className="muted">₹{c.price.toFixed(2)}</div>
              </div>
              <div className="cart-qty">
                <button onClick={() => updateQty(c.id, c.qty - 1)}>-</button>
                <span>{c.qty}</span>
                <button onClick={() => updateQty(c.id, c.qty + 1)}>+</button>
              </div>
            </div>
          ))}
        </div>

        {cart.length > 0 && (
          <div style={{
            marginTop: '1rem',
            paddingTop: '1rem',
            borderTop: '2px solid var(--extra-light)',
            fontSize: '1.2rem',
            fontWeight: 'bold',
            textAlign: 'right'
          }}>
            Total: ₹{cart.reduce((sum, item) => sum + item.price * item.qty, 0).toFixed(2)}
            <div style={{fontSize: '0.9rem', fontWeight: 'normal', color: 'var(--text-light)', marginTop: '0.25rem'}}>
              {cart.reduce((sum, item) => sum + item.qty, 0)} {cart.reduce((sum, item) => sum + item.qty, 0) === 1 ? 'item' : 'items'}
            </div>
          </div>
        )}

        <h4 style={{marginTop: '2rem'}}>Pickup Slots</h4>
        {selectedSlot && (
          <div style={{
            background: '#d1fae5',
            padding: '0.75rem',
            borderRadius: '0.5rem',
            marginBottom: '1rem',
            color: '#065f46',
            fontWeight: 'bold'
          }}>
            ✅ Selected: {formatTime(new Date(selectedSlot))}
          </div>
        )}
        <div className="slots">
          <div className="recommended">⚡ Best Time: {recommendedSlot ? formatTime(new Date(recommendedSlot)) : '—'} (Less crowded)</div>
          <div className="slots-grid">
            {slots.map((s) => {
              const queueCount = counts[s] || 0;
              const estimatedWait = queueCount * 3; // 3 min per order in queue
              const isSelected = selectedSlot === s;
              return (
                <button
                  key={s}
                  className={`slot-btn ${isSelected ? 'selected' : ''} ${queueCount > 5 ? 'busy' : queueCount > 2 ? 'moderate' : 'available'}`}
                  onClick={() => {
                    console.log('🕒 Slot clicked:', formatTime(new Date(s)));
                    setSelectedSlot(s);
                  }}
                  style={{
                    cursor: 'pointer',
                    border: isSelected ? '3px solid var(--primary-color)' : '1px solid #ddd',
                    transform: isSelected ? 'scale(1.05)' : 'scale(1)',
                    boxShadow: isSelected ? '0 4px 12px rgba(249, 85, 85, 0.3)' : 'none'
                  }}
                >
                  <div className="slot-time">{formatTime(new Date(s))}</div>
                  <small className="slot-queue">{queueCount} in queue</small>
                  {estimatedWait > 0 && <small className="slot-wait">+{estimatedWait} min wait</small>}
                </button>
              );
            })}
          </div>
        </div>

          <div className="order-actions">
            <button 
              className="btn" 
              onClick={placeOrder}
              disabled={cart.length === 0}
              style={{opacity: cart.length === 0 ? 0.5 : 1, cursor: cart.length === 0 ? 'not-allowed' : 'pointer'}}
            >
              Place Order {cart.length > 0 && `(${cart.reduce((sum, item) => sum + item.qty, 0)} ${cart.reduce((sum, item) => sum + item.qty, 0) === 1 ? 'item' : 'items'})`}
            </button>
          </div>

          {message && <div className="message">{message}</div>}
        </div>
      <div className="order-hint muted">
        💡 <strong>How it works:</strong> Select your preferred time slot. Orders are prepared based on queue length. 
        Estimated preparation time includes base prep (5 min) + items in your order (2 min each) + current queue wait time.
        Choose less crowded slots for faster service!
      </div>
    </div>
  );
}

// mount the app - wait for GlobalCart to be ready
function mountReactApp() {
  console.log('🚀 Initializing React Order App...');
  
  // Wait for GlobalCart to be available
  if (!window.GlobalCart) {
    console.warn('⚠️ GlobalCart not ready, retrying in 100ms...');
    setTimeout(mountReactApp, 100);
    return;
  }
  
  console.log('✅ GlobalCart ready with', window.GlobalCart.getTotalItems(), 'items');
  
  const root = document.getElementById('order-app');
  if (root) {
    console.log('✅ Found #order-app div, mounting React...');
    ReactDOM.createRoot(root).render(React.createElement(App));
    console.log('✅ React App mounted successfully');
  } else {
    console.error('❌ Could not find #order-app div!');
  }
}

document.addEventListener('DOMContentLoaded', mountReactApp);

// Also try if DOM already loaded
if (document.readyState === 'complete' || document.readyState === 'interactive') {
  console.log('🔄 DOM already loaded, attempting mount...');
  setTimeout(mountReactApp, 0);
}

// Also initialize if already loaded
if (document.readyState === 'complete' || document.readyState === 'interactive') {
  console.log('🔄 DOM already loaded, checking React mount...');
  const root = document.getElementById('order-app');
  if (root && !root.hasChildNodes()) {
    console.log('✅ Mounting React immediately...');
    ReactDOM.createRoot(root).render(React.createElement(App));
  }
}
