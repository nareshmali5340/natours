# NATURE MART - Full Stack E-Commerce Project

NATURE MART is a ready-to-run textile e-commerce project with:

- Express.js backend API
- MongoDB Atlas database
- HTML/CSS/JavaScript frontend
- JWT authentication
- Cart, orders, reviews, admin dashboard
- Razorpay payment integration (optional via env keys)
- FAQ chatbot widget and store map integration

## 1) Project Structure

- `backend/` -> Express API + MongoDB models + seed script
- `frontend/` -> Static website pages and JS API integration

## 2) Backend Setup

1. Open terminal in `backend/`
2. Install packages:
   ```bash
   npm install
   ```
3. Create `.env` from `.env.example`
4. Add your values:
   - `MONGO_URI`
   - `JWT_SECRET`
   - `RAZORPAY_KEY_ID`
   - `RAZORPAY_KEY_SECRET`
5. Seed sample data:
   ```bash
   npm run seed
   ```
6. Start backend:
   ```bash
   npm run dev
   ```

Backend runs on `http://localhost:5000`

## 3) Frontend Setup

1. Open terminal in `frontend/`
2. Install packages:
   ```bash
   npm install
   ```
3. Edit `assets/js/config.js`
   - Set `API_BASE_URL` (default already points to backend)
   - Set `RAZORPAY_KEY_ID` for online payment flow
4. Run frontend:
   ```bash
   npm run start
   ```

Frontend runs on `http://127.0.0.1:5500`

## 4) Default Admin Login

After running seed:

- Email: `admin@gehlot.com`
- Password: `Admin@123`

## 5) Implemented Modules

- Authentication: Register/Login/Profile with JWT
- Product Module: List/Search/Category filter, admin CRUD
- Cart Module: Add/update/remove/clear cart
- Order Module: Place order, track order, admin status update
- Payment Module: COD and Razorpay order+verification API
- Review Module: User rating and comments
- Admin Module: Stats, user list, product and order management
- Utility Module: Embedded map + FAQ chatbot

## 6) Screenshot Pages for Report

Capture these pages from frontend:

- `index.html` (Home)
- `login.html` (Login/Signup)
- `product.html` (Product Details)
- `cart.html` (Cart)
- `checkout.html` (Payment)
- `dashboard.html` (User Dashboard)
- `admin.html` (Admin Dashboard)
- `manage-products.html` (Product Management)
- `manage-orders.html` (Order Management)
