-- ============================================================
-- HOTEL MANAGEMENT SYSTEM - SAMPLE DATA
-- ============================================================
-- Run AFTER schema.sql:
--   mysql -u root -p hotel_management < sample_data.sql
-- ============================================================

USE hotel_management;

-- HOTEL
INSERT INTO HOTEL (Name, Address, Email, Rating, Branch) VALUES
('The Grand Palace', '12 MG Road, Bangalore', 'grand@palace.com', 4.5, 'Main'),
('Sunset Inn', '45 Beach Road, Chennai', 'sunset@inn.com', 3.8, 'South');

-- ROOM
INSERT INTO ROOM (Room_no, Type, Rate, Status, Floor_no, H_id) VALUES
(101, 'Single',  1200.00, 'Available', 1, 1),
(102, 'Double',  2200.00, 'Available', 1, 1),
(103, 'Suite',   5000.00, 'Available', 1, 1),
(104, 'Deluxe',  3500.00, 'Available', 1, 1),
(105, 'Single',  1200.00, 'Available', 2, 1),
(201, 'Double',  2200.00, 'Available', 2, 2),
(202, 'Suite',   4800.00, 'Available', 2, 2);

-- STAFF
INSERT INTO STAFF (Name, Role, Salary, Phone, Join_date, H_id) VALUES
('Ravi Kumar',    'Manager',     55000, '9876543210', '2020-01-15', 1),
('Priya Singh',   'Receptionist',25000, '9876543211', '2021-06-01', 1),
('Arjun Das',     'Housekeeping',18000, '9876543212', '2022-03-10', 1),
('Meena Iyer',    'Chef',        32000, '9876543213', '2021-09-05', 2),
('Suresh Pillai', 'Security',    20000, '9876543214', '2023-01-20', 2);

-- CUSTOMER
INSERT INTO CUSTOMER (Name, Email, Mobile, ID_proof) VALUES
('Aarav Sharma',  'aarav@gmail.com',  '9000000001', 'Aadhar-1234'),
('Diya Mehta',    'diya@gmail.com',   '9000000002', 'Passport-AB1234'),
('Rohan Nair',    'rohan@gmail.com',  '9000000003', 'DL-KA01AB5678'),
('Sneha Patel',   'sneha@gmail.com',  '9000000004', 'Aadhar-5678'),
('Vikram Reddy',  'vikram@gmail.com', '9000000005', 'Passport-CD9876');

-- SERVICE
INSERT INTO SERVICE (S_Type, Cost, S_Name) VALUES
('Laundry',    150.00, 'Laundry Service'),
('Spa',        800.00, 'Relaxing Spa'),
('Airport Cab',500.00, 'Airport Pickup/Drop'),
('Room Service',200.00, 'In-Room Dining Setup'),
('Gym',        100.00, 'Fitness Center Access');

-- AMENITIES
INSERT INTO AMENITIES (A_Name, Description) VALUES
('Swimming Pool',  'Outdoor heated pool, open 6AM-10PM'),
('WiFi',           'High-speed fiber internet throughout property'),
('Parking',        'Free basement parking for guests'),
('Conference Hall','Air-conditioned hall for 100 people'),
('Kids Club',      'Supervised play area for children');

-- HOTEL_AMENITIES
INSERT INTO HOTEL_AMENITIES (H_id, A_ID) VALUES
(1, 1),(1, 2),(1, 3),(1, 4),(1, 5),
(2, 2),(2, 3),(2, 1);

-- MENU_ITEM
INSERT INTO MENU_ITEM (Item_Name, Price, Category) VALUES
('Masala Dosa',    80.00,  'Breakfast'),
('Idli Sambar',    60.00,  'Breakfast'),
('Veg Biryani',   180.00,  'Lunch'),
('Chicken Curry',  220.00, 'Lunch'),
('Paneer Butter Masala', 200.00, 'Dinner'),
('Grilled Fish',   280.00, 'Dinner'),
('Samosa',          40.00, 'Snacks'),
('French Fries',    90.00, 'Snacks'),
('Mango Lassi',     70.00, 'Beverages'),
('Filter Coffee',   40.00, 'Beverages');
