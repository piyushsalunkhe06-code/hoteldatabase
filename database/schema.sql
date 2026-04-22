-- ============================================================
-- HOTEL MANAGEMENT SYSTEM - DATABASE SCHEMA
-- ============================================================
-- Run this file in MySQL Workbench or CLI:
--   mysql -u root -p < schema.sql
-- ============================================================

CREATE DATABASE IF NOT EXISTS hotel_management;
USE hotel_management;

-- -------------------------
-- 1. HOTEL
-- -------------------------
CREATE TABLE IF NOT EXISTS HOTEL (
    H_id        INT AUTO_INCREMENT PRIMARY KEY,
    Name        VARCHAR(100) NOT NULL,
    Address     VARCHAR(255) NOT NULL,
    Email       VARCHAR(100),
    Rating      DECIMAL(2,1) CHECK (Rating BETWEEN 1.0 AND 5.0),
    Branch      VARCHAR(100)
);

-- -------------------------
-- 2. ROOM
-- -------------------------
CREATE TABLE IF NOT EXISTS ROOM (
    Room_no     INT PRIMARY KEY,
    Type        ENUM('Single','Double','Suite','Deluxe') NOT NULL,
    Rate        DECIMAL(10,2) NOT NULL,
    Status      ENUM('Available','Booked','Under Maintenance') DEFAULT 'Available',
    Floor_no    INT NOT NULL,
    H_id        INT NOT NULL,
    FOREIGN KEY (H_id) REFERENCES HOTEL(H_id) ON DELETE CASCADE
);

-- -------------------------
-- 3. STAFF
-- -------------------------
CREATE TABLE IF NOT EXISTS STAFF (
    Staff_id    INT AUTO_INCREMENT PRIMARY KEY,
    Name        VARCHAR(100) NOT NULL,
    Role        VARCHAR(50) NOT NULL,
    Salary      DECIMAL(10,2) NOT NULL,
    Phone       VARCHAR(15),
    Join_date   DATE NOT NULL,
    H_id        INT NOT NULL,
    FOREIGN KEY (H_id) REFERENCES HOTEL(H_id) ON DELETE CASCADE
);

-- -------------------------
-- 4. CUSTOMER
-- -------------------------
CREATE TABLE IF NOT EXISTS CUSTOMER (
    C_id        INT AUTO_INCREMENT PRIMARY KEY,
    Name        VARCHAR(100) NOT NULL,
    Email       VARCHAR(100) UNIQUE,
    Mobile      VARCHAR(15) NOT NULL,
    ID_proof    VARCHAR(100)
);

-- -------------------------
-- 5. BOOKING
-- -------------------------
CREATE TABLE IF NOT EXISTS BOOKING (
    B_id        INT AUTO_INCREMENT PRIMARY KEY,
    C_id        INT NOT NULL,
    Room_no     INT NOT NULL,
    B_date      DATE NOT NULL DEFAULT (CURRENT_DATE),
    CI_date     DATE NOT NULL,
    CO_date     DATE NOT NULL,
    Count       INT NOT NULL DEFAULT 1,
    FOREIGN KEY (C_id)    REFERENCES CUSTOMER(C_id) ON DELETE CASCADE,
    FOREIGN KEY (Room_no) REFERENCES ROOM(Room_no) ON DELETE CASCADE
);

-- -------------------------
-- 6. CHECK_IN
-- -------------------------
CREATE TABLE IF NOT EXISTS CHECK_IN (
    B_id        INT NOT NULL,
    C_id        INT NOT NULL,
    Date        DATE NOT NULL,
    Time        TIME NOT NULL,
    PRIMARY KEY (B_id),
    FOREIGN KEY (B_id) REFERENCES BOOKING(B_id) ON DELETE CASCADE,
    FOREIGN KEY (C_id) REFERENCES CUSTOMER(C_id) ON DELETE CASCADE
);

-- -------------------------
-- 7. CHECK_OUT
-- -------------------------
CREATE TABLE IF NOT EXISTS CHECK_OUT (
    B_id        INT NOT NULL,
    Date        DATE NOT NULL,
    Time        TIME NOT NULL,
    PRIMARY KEY (B_id),
    FOREIGN KEY (B_id) REFERENCES BOOKING(B_id) ON DELETE CASCADE
);

-- -------------------------
-- 8. PAYMENT
-- -------------------------
CREATE TABLE IF NOT EXISTS PAYMENT (
    P_id        INT AUTO_INCREMENT PRIMARY KEY,
    Amount      DECIMAL(10,2) NOT NULL,
    T_id        VARCHAR(50),
    Status      ENUM('Pending','Paid','Failed') DEFAULT 'Pending',
    B_id        INT NOT NULL,
    FOREIGN KEY (B_id) REFERENCES BOOKING(B_id) ON DELETE CASCADE
);

-- -------------------------
-- 9. SERVICE
-- -------------------------
CREATE TABLE IF NOT EXISTS SERVICE (
    S_No        INT AUTO_INCREMENT PRIMARY KEY,
    S_Type      VARCHAR(50) NOT NULL,
    Cost        DECIMAL(10,2) NOT NULL,
    S_Name      VARCHAR(100) NOT NULL
);

-- -------------------------
-- 10. BOOKING_SERVICE (M:N Junction)
-- -------------------------
CREATE TABLE IF NOT EXISTS BOOKING_SERVICE (
    B_id        INT NOT NULL,
    S_No        INT NOT NULL,
    PRIMARY KEY (B_id, S_No),
    FOREIGN KEY (B_id) REFERENCES BOOKING(B_id) ON DELETE CASCADE,
    FOREIGN KEY (S_No) REFERENCES SERVICE(S_No) ON DELETE CASCADE
);

-- -------------------------
-- 11. AMENITIES
-- -------------------------
CREATE TABLE IF NOT EXISTS AMENITIES (
    A_ID        INT AUTO_INCREMENT PRIMARY KEY,
    A_Name      VARCHAR(100) NOT NULL,
    Description TEXT
);

-- -------------------------
-- 12. HOTEL_AMENITIES (M:N Junction)
-- -------------------------
CREATE TABLE IF NOT EXISTS HOTEL_AMENITIES (
    H_id        INT NOT NULL,
    A_ID        INT NOT NULL,
    PRIMARY KEY (H_id, A_ID),
    FOREIGN KEY (H_id) REFERENCES HOTEL(H_id) ON DELETE CASCADE,
    FOREIGN KEY (A_ID) REFERENCES AMENITIES(A_ID) ON DELETE CASCADE
);

-- -------------------------
-- 13. FOOD_ORDER
-- -------------------------
CREATE TABLE IF NOT EXISTS FOOD_ORDER (
    Order_No    INT AUTO_INCREMENT PRIMARY KEY,
    Order_Time  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    Order_Status ENUM('Pending','Preparing','Delivered','Cancelled') DEFAULT 'Pending',
    T_Amount    DECIMAL(10,2) DEFAULT 0.00,
    B_id        INT NOT NULL,
    FOREIGN KEY (B_id) REFERENCES BOOKING(B_id) ON DELETE CASCADE
);

-- -------------------------
-- 14. MENU_ITEM
-- -------------------------
CREATE TABLE IF NOT EXISTS MENU_ITEM (
    Item_ID     INT AUTO_INCREMENT PRIMARY KEY,
    Item_Name   VARCHAR(100) NOT NULL,
    Price       DECIMAL(10,2) NOT NULL,
    Category    ENUM('Breakfast','Lunch','Dinner','Snacks','Beverages') NOT NULL
);

-- -------------------------
-- 15. FOOD_ORDER_ITEMS (M:N Junction)
-- -------------------------
CREATE TABLE IF NOT EXISTS FOOD_ORDER_ITEMS (
    Order_No    INT NOT NULL,
    Item_ID     INT NOT NULL,
    Quantity    INT NOT NULL DEFAULT 1,
    PRIMARY KEY (Order_No, Item_ID),
    FOREIGN KEY (Order_No) REFERENCES FOOD_ORDER(Order_No) ON DELETE CASCADE,
    FOREIGN KEY (Item_ID)  REFERENCES MENU_ITEM(Item_ID) ON DELETE CASCADE
);
