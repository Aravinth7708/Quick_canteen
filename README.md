# Quick Canteen - College Canteen Order Management System

A modern web application designed to reduce queues and crowds in college canteens by allowing students to place orders online and select optimal pickup times.

## Features

### 🛒 Customer Features
- **Browse Menu**: View all available dishes with descriptions and prices
- **Dedicated Menu Page**: Full menu organized by categories (Main Dishes, Rice & Breads, Beverages & Desserts)
- **Shopping Cart**: Add items from anywhere on the site with live cart badge
- **Smart Pickup Slots**: System recommends less crowded time slots (10-minute intervals)
- **Real-time Queue Info**: See how many orders are waiting for each slot
- **Order Placement**: Simple checkout with order ID and pickup time confirmation
- **Responsive Design**: Works seamlessly on mobile, tablet, and desktop devices

### 👨‍💼 Admin Features
- **Dashboard**: View total orders, items sold, and revenue at a glance
- **Order Management**: See all orders with details and ability to delete
- **Slot Management**: Monitor and reset pickup slot capacities
- **Real-time Stats**: Live updates from the backend server

### 🔧 Technical Features
- **Dual Mode**: Works with or without backend (localStorage fallback)
- **Persistent Data**: Orders and slot counts stored in JSON file
- **No Build Step**: Uses React + Babel CDN for quick prototyping
- **RESTful API**: Express backend with clean API endpoints
- **Global Cart System**: Synchronized cart across all pages

## Tech Stack

- **Frontend**: HTML5, CSS3, JavaScript, React 18 (CDN)
- **Backend**: Node.js, Express.js
- **Data Storage**: JSON file (data.json)
- **UI Libraries**: Remix Icon, Swiper.js, ScrollReveal

## Installation

### Prerequisites
- Node.js (v14 or higher)
- npm (comes with Node.js)

### Setup

1. **Install dependencies**:
```powershell
cd 'C:\Users\AAKASH\Desktop\Quick canteen'
npm install
```

2. **Start the server**:
```powershell
npm start
```

3. **Open in browser**:
Navigate to http://localhost:3000

## Usage

### For Students

1. **Browse the menu** on the homepage or click "Menu" in navigation for full menu
2. **Add items to cart** by clicking "Add to Cart" buttons on any page
3. **View cart** by clicking the shopping bag icon in the navigation
4. **Scroll to "Place Your Order"** section or click cart's "Proceed to Order"
5. **Select a pickup slot** (or use the recommended slot for shortest wait)
6. **Click "Place Order"** to confirm
7. **Note your Order ID** and pickup time

### For Admin

1. **Navigate to** http://localhost:3000/admin.html
2. **View dashboard stats**: Total orders, items sold, revenue
3. **Monitor pickup slots**: See queue length for each time slot
4. **Manage orders**: View order details or delete orders
5. **Reset slot counts**: Clear queue counts when needed

## API Endpoints

### Public Endpoints
- `GET /api/slots` - Get available pickup slots and current counts
- `POST /api/order` - Place a new order
  ```json
  {
    "items": [{"id": 1, "name": "Kala Bhuna", "price": 50.99, "qty": 2}],
    "slot": "2025-11-09T10:30:00.000Z"
  }
  ```

### Admin Endpoints
- `GET /api/orders` - Get all orders
- `PUT /api/admin/slots/:slot` - Update slot count
  ```json
  { "count": 0 }
  ```
- `DELETE /api/admin/orders/:orderId` - Delete an order

## File Structure

```
Quick canteen/
├── index.html          # Main customer-facing page
├── menu.html           # Complete menu page with all items
├── admin.html          # Admin dashboard page
├── server.js           # Express backend server
├── data.json           # Persistent data storage
├── package.json        # Node dependencies
├── styles.css          # Global styles and responsive design
├── main.js             # Navigation and animations
├── cart.js             # Global cart management system
├── app.jsx             # React order placement component
├── admin.jsx           # React admin dashboard component
├── test-navigation.js  # Navigation testing script
├── assets/             # Images and logos
└── README.md           # This file
```

### Page Navigation Structure

**index.html (Home)**
- Header with hero section
- Popular dishes preview
- How it works (Service)
- Order placement section
- Customer testimonials
- Footer with links

**menu.html (Full Menu)**
- Complete menu organized by categories
- Main Dishes (6 items)
- Rice & Breads (3 items)
- Beverages & Desserts (4 items)
- All items have working "Add to Cart"
- Links to order page

**admin.html (Dashboard)**
- Real-time statistics
- Order management
- Slot capacity control
- Revenue tracking

### Cross-Page Features

✅ **Consistent Navigation** - Same menu structure on all pages
✅ **Global Cart System** - Cart persists across page navigation
✅ **Mobile Cart Button** - Floating button visible on all pages (mobile)
✅ **Unified Styling** - Consistent design language throughout
✅ **Working Links** - All internal links properly connected

## How It Works

### Queue Reduction Logic
1. System generates pickup slots in 10-minute intervals
2. Each order increments the counter for its selected slot
3. Backend tracks slot counts in `data.json`
4. Frontend displays wait counts and recommends least busy slots
5. Students naturally distribute across available slots, reducing queues

### Data Persistence
- **Orders**: Stored in `data.json` with order ID, items, slot, and timestamp
- **Slot Counts**: Tracked in `data.json` and updated with each order
- **Cart**: Stored in browser localStorage for persistence across page reloads
- **Fallback Mode**: If backend unavailable, uses localStorage for everything

## Development

### Run with auto-reload (requires nodemon):
```powershell
npm install -g nodemon
npm run dev
```

### Customize menu items:
Edit the `MENU_ITEMS` array in `app.jsx`:
```javascript
const MENU_ITEMS = [
  { id: 1, name: 'Your Dish', price: 50.99, desc: 'Description' },
  // Add more items...
];
```

### Modify slot intervals:
In `server.js` and `app.jsx`, change the `generateSlots` parameters:
```javascript
generateSlots(12, 10) // 12 slots, 10 minutes apart
```

## Production Deployment

For production, consider:
1. **Database**: Replace JSON file with SQLite/PostgreSQL/MongoDB
2. **Build Process**: Convert to Vite/CRA for optimized React build
3. **Authentication**: Add user login for admin dashboard
4. **Notifications**: Email/SMS confirmation when order is ready
5. **Payment Integration**: Add online payment gateway
6. **Rate Limiting**: Protect API endpoints from abuse
7. **HTTPS**: Use SSL certificate for secure connections

## Responsive Breakpoints

- **Mobile Small** (< 540px): Single column, floating cart button, full-width elements, stacked layouts
- **Mobile Large / Tablet** (540px - 768px): 2-column grids, touch-optimized buttons, improved spacing
- **Desktop** (> 768px): Full layout with fixed navigation, 3-column grids, hover effects

### Responsive Features
- ✅ **Mobile floating cart button** - Always accessible on small screens
- ✅ **Collapsible navigation** - Hamburger menu on mobile devices
- ✅ **Touch-optimized targets** - Minimum 44px touch targets for all interactive elements
- ✅ **Fluid typography** - Text scales appropriately across all screen sizes
- ✅ **Flexible grids** - Menu items adjust from 1 to 3 columns based on screen size
- ✅ **Slide-in cart modal** - Full-width on mobile, sidebar on desktop
- ✅ **Optimized images** - Responsive images with proper aspect ratios
- ✅ **Mobile-first design** - Built from mobile up to ensure performance

## Browser Support

- Chrome/Edge (latest)
- Firefox (latest)
- Safari (latest)
- Mobile browsers (iOS Safari, Chrome Mobile)

## Troubleshooting

### Server won't start
- Check if port 3000 is already in use
- Run `npm install` again to ensure dependencies are installed

### Cart not working
- Ensure `cart.js` is loaded before React components
- Check browser console for JavaScript errors

### Admin page shows error
- Verify server is running on http://localhost:3000
- Check that `data.json` exists and is valid JSON

### Orders not persisting
- Check file permissions for `data.json`
- Verify server has write access to the directory

## Future Enhancements

- [ ] Real-time notifications when order is ready
- [ ] QR code for easy order pickup verification
- [ ] Payment integration (PayPal, Stripe)
- [ ] Order history for returning customers
- [ ] Kitchen display system for staff
- [ ] Analytics and reporting for popular items
- [ ] Pre-order for next day
- [ ] Dietary filters (vegetarian, vegan, gluten-free)

## License

MIT License - Feel free to use this project for your college canteen!

## Support

For issues or questions, check the browser console for errors or review the server logs in the terminal.

---

**Built with ❤️ for reducing canteen queues and improving student experience**
