const { useState, useEffect } = React;

function formatTime(date) {
  return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

function formatDate(iso) {
  const d = new Date(iso);
  return d.toLocaleDateString() + ' ' + formatTime(d);
}

function formatDuration(minutes) {
  if (!minutes) return 'N/A';
  if (minutes < 60) return `${minutes} min`;
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  if (mins === 0) return `${hours}h`;
  return `${hours}h ${mins}m`;
}

function AdminApp() {
  const [orders, setOrders] = useState([]);
  const [slots, setSlots] = useState([]);
  const [counts, setCounts] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [message, setMessage] = useState(null);

  async function loadData() {
    setLoading(true);
    setError(null);
    try {
      const [ordersRes, slotsRes] = await Promise.all([
        fetch('/api/orders'),
        fetch('/api/slots'),
      ]);
      if (!ordersRes.ok || !slotsRes.ok) throw new Error('Failed to load data');
      const ordersData = await ordersRes.json();
      const slotsData = await slotsRes.json();
      setOrders(ordersData.orders || []);
      setSlots(slotsData.slots || []);
      setCounts(slotsData.counts || {});
    } catch (e) {
      setError('Could not load data. Make sure server is running.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  async function resetSlotCount(slot) {
    try {
      const res = await fetch(`/api/admin/slots/${encodeURIComponent(slot)}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ count: 0 }),
      });
      if (!res.ok) throw new Error('Reset failed');
      setMessage('Slot count reset');
      setTimeout(() => setMessage(null), 2000);
      loadData();
    } catch (e) {
      setError('Failed to reset slot count');
    }
  }

  async function deleteOrder(orderId) {
    if (!confirm('Delete this order?')) return;
    try {
      const res = await fetch(`/api/admin/orders/${orderId}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Delete failed');
      setMessage('Order deleted');
      setTimeout(() => setMessage(null), 2000);
      loadData();
    } catch (e) {
      setError('Failed to delete order');
    }
  }

  if (loading) return <div className="admin-loading">Loading...</div>;
  if (error) return <div className="admin-error">{error}</div>;

  const stats = {
    totalOrders: orders.length,
    totalItems: orders.reduce((sum, o) => sum + o.items.reduce((s, i) => s + i.qty, 0), 0),
    revenue: orders.reduce((sum, o) => sum + o.items.reduce((s, i) => s + i.price * i.qty, 0), 0),
  };

  return (
    <div className="admin-app">
      {message && <div className="admin-message">{message}</div>}

      <div className="admin-stats">
        <div className="stat-card">
          <h3>{stats.totalOrders}</h3>
          <p>Total Orders</p>
        </div>
        <div className="stat-card">
          <h3>{stats.totalItems}</h3>
          <p>Items Sold</p>
        </div>
        <div className="stat-card">
          <h3>₹{stats.revenue.toFixed(2)}</h3>
          <p>Revenue</p>
        </div>
      </div>

      <div className="admin-section">
        <h3>Pickup Slots</h3>
        <div className="admin-slots">
          {slots.map((s) => (
            <div key={s} className="admin-slot-card">
              <div>
                <strong>{formatTime(new Date(s))}</strong>
                <div className="muted">{counts[s] || 0} orders</div>
              </div>
              <button className="btn-small" onClick={() => resetSlotCount(s)}>
                Reset
              </button>
            </div>
          ))}
        </div>
      </div>

      <div className="admin-section">
        <h3>Recent Orders</h3>
        <div className="admin-orders">
          {orders.length === 0 && <div className="muted">No orders yet</div>}
          {orders.slice().reverse().map((order) => (
            <div key={order.id} className="admin-order-card">
              <div className="admin-order-header">
                <strong>{order.id}</strong>
                <span className="muted">{formatDate(order.placedAt)}</span>
                <button className="btn-small btn-danger" onClick={() => deleteOrder(order.id)}>
                  <i className="ri-delete-bin-line"></i>
                </button>
              </div>
              <div className="admin-order-details">
                <div><strong>Placed:</strong> {formatDate(order.placedAt)}</div>
                <div><strong>Pickup Slot:</strong> {formatTime(new Date(order.slot))}</div>
                {order.readyTime && (
                  <div className="ready-time"><strong>Ready By:</strong> {formatTime(new Date(order.readyTime))}</div>
                )}
                {order.prepTime && (
                  <div><strong>Prep Time:</strong> {formatDuration(order.prepTime)}</div>
                )}
                <div><strong>Items:</strong></div>
                <ul>
                  {order.items.map((item, idx) => (
                    <li key={idx}>
                      {item.name} x{item.qty} — ₹{(item.price * item.qty).toFixed(2)}
                    </li>
                  ))}
                </ul>
                <div className="admin-order-total">
                  <strong>Total:</strong> ₹
                  {order.items.reduce((s, i) => s + i.price * i.qty, 0).toFixed(2)}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

document.addEventListener('DOMContentLoaded', function () {
  const root = document.getElementById('admin-app');
  if (root) {
    ReactDOM.createRoot(root).render(React.createElement(AdminApp));
  }
});
