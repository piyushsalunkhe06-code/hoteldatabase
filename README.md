# 🏨 Hotel Management System — College Mini Project

A full-stack DBMS mini project built with **React + Node.js/Express + MySQL**.

---

## 📁 Folder Structure

```
DBMS/
├── database/
│   ├── schema.sql          ← All 15 CREATE TABLE statements
│   └── sample_data.sql     ← Seed data (hotels, rooms, staff, menu...)
├── backend/
│   ├── package.json
│   ├── server.js           ← Express entry point (port 5000)
│   ├── db.js               ← MySQL2 connection pool
│   ├── .env.example        ← Copy to .env and set DB credentials
│   └── routes/
│       ├── customers.js
│       ├── rooms.js
│       ├── staff.js
│       ├── bookings.js
│       ├── checkin.js
│       ├── checkout.js
│       ├── payment.js
│       ├── food.js
│       ├── services.js
│       └── amenities.js
└── frontend/
    ├── package.json
    ├── vite.config.js
    ├── index.html
    └── src/
        ├── main.jsx
        ├── App.jsx
        ├── index.css
        ├── api.js
        └── pages/
            ├── Dashboard.jsx
            ├── Customers.jsx
            ├── Rooms.jsx
            ├── Staff.jsx
            ├── Booking.jsx
            ├── CheckIn.jsx
            ├── CheckOut.jsx
            ├── Payment.jsx
            ├── FoodOrder.jsx
            └── Services.jsx
```

---

## ⚙️ Setup Instructions

### Step 1 — MySQL Database

1. Open **MySQL Workbench** or the MySQL command line
2. Run the schema file:
   ```sql
   source C:/Users/Ausu/OneDrive/Desktop/DBMS/database/schema.sql
   ```
3. Run the sample data file:
   ```sql
   source C:/Users/Ausu/OneDrive/Desktop/DBMS/database/sample_data.sql
   ```

Or via command line:
```bash
mysql -u root -p < database/schema.sql
mysql -u root -p hotel_management < database/sample_data.sql
```

---

### Step 2 — Backend Setup

```bash
# Navigate to backend folder
cd C:\Users\Ausu\OneDrive\Desktop\DBMS\backend

# Install dependencies
npm install

# Create .env file from template
copy .env.example .env
```

Edit `.env` and set your MySQL password:
```
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=YOUR_MYSQL_PASSWORD
DB_NAME=hotel_management
PORT=5000
```

Start the backend:
```bash
# Development mode (auto-restart)
npx nodemon server.js

# OR normal mode
node server.js
```

✅ Backend runs at: **http://localhost:5000**

---

### Step 3 — Frontend Setup

```bash
# Navigate to frontend folder
cd C:\Users\Ausu\OneDrive\Desktop\DBMS\frontend

# Install dependencies
npm install

# Start development server
npm run dev
```

✅ Frontend runs at: **http://localhost:5173**

---

## 🔌 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/customers | List all customers |
| POST | /api/customers | Add customer |
| PUT | /api/customers/:id | Update customer |
| DELETE | /api/customers/:id | Delete customer |
| GET | /api/rooms | List rooms (filter: ?status=Available) |
| POST | /api/rooms | Add room |
| GET | /api/staff | List staff |
| POST | /api/staff | Add staff |
| GET | /api/bookings | List all bookings |
| POST | /api/bookings | Create booking |
| DELETE | /api/bookings/:id | Cancel booking |
| GET | /api/checkin/pending | Bookings awaiting check-in |
| POST | /api/checkin | Perform check-in |
| GET | /api/checkout/pending | Checked-in guests |
| POST | /api/checkout | Perform check-out |
| GET | /api/payment | List payments |
| POST | /api/payment | Record payment |
| GET | /api/food/menu | Get menu |
| POST | /api/food/orders | Place food order |
| GET | /api/services | List services |
| POST | /api/services/booking | Assign service to booking |

---

## 📊 Database Tables (15 total)

1. `HOTEL` — Hotel details  
2. `ROOM` — Rooms with type, rate, status  
3. `STAFF` — Hotel staff  
4. `CUSTOMER` — Guest records  
5. `BOOKING` — Reservation records  
6. `CHECK_IN` — Check-in timestamps  
7. `CHECK_OUT` — Check-out timestamps  
8. `PAYMENT` — Payment records  
9. `SERVICE` — Service catalog  
10. `BOOKING_SERVICE` — M:N junction  
11. `AMENITIES` — Hotel amenities  
12. `HOTEL_AMENITIES` — M:N junction  
13. `FOOD_ORDER` — Food orders  
14. `MENU_ITEM` — Food menu  
15. `FOOD_ORDER_ITEMS` — M:N junction  

---

## 🎓 Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18 + Vite 5 + React Router v6 |
| Styling | Vanilla CSS (dark navy + gold theme) |
| HTTP Client | Axios |
| Backend | Node.js + Express 4 |
| Database | MySQL 8 |
| ORM/Driver | mysql2 (promise-based) |

---

## 🚀 Quick Test Flow

1. Add a **Customer** → Customers page
2. Add a **Room** (H_id = 1) → Rooms page
3. Create a **Booking** → Booking page
4. **Check In** the guest → Check In page
5. Place a **Food Order** → Food Order page
6. Record **Payment** → Payment page
7. **Check Out** the guest → Check Out page
