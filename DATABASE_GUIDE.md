# 🛠️ Database Setup and Connection Guide

## 1. SQL Script (Run this first in XAMPP/MySQL)
Copy and paste this into your MySQL "SQL" tab (usually in `http://localhost/phpmyadmin`):

```sql
-- 1. Create Database
CREATE DATABASE IF NOT EXISTS egreen_db;
USE egreen_db;

-- 2. Users Table
CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    role ENUM('user', 'admin') DEFAULT 'user',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 3. Products Table
CREATE TABLE IF NOT EXISTS products (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    price DECIMAL(10, 2) NOT NULL,
    image VARCHAR(255) NOT NULL,
    stock INT NOT NULL DEFAULT 10,
    category VARCHAR(100),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 4. Cart Table
CREATE TABLE IF NOT EXISTS cart (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    product_id INT NOT NULL,
    quantity INT NOT NULL DEFAULT 1,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
);

-- 5. Orders Table
CREATE TABLE IF NOT EXISTS orders (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    total_amount DECIMAL(10, 2) NOT NULL,
    address TEXT NOT NULL,
    status VARCHAR(50) DEFAULT 'Pending',
    created_at DATETIME NOT NULL,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- 6. Order Items Table
CREATE TABLE IF NOT EXISTS order_items (
    id INT AUTO_INCREMENT PRIMARY KEY,
    order_id INT NOT NULL,
    product_id INT NOT NULL,
    quantity INT NOT NULL,
    price DECIMAL(10, 2) NOT NULL,
    FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
    FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
);

-- 7. Add Dummy Product
INSERT INTO products (name, price, image, stock, category) 
VALUES ('Aloe Vera', 150.00, 'aloe.jpg', 50, 'Medicinal')
ON DUPLICATE KEY UPDATE name=name;
```

---

## 2. Environment Configuration (`.env`)
Update your `d:\egreen\.env` file as follows:

```env
PORT=3000
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=YOUR_PASSWORD_HERE
DB_NAME=egreen_db
JWT_SECRET=super_secret_egreen_2026
```

### **💡 Which password should you use?**
- **XAMPP (Default):** Leave it empty (`DB_PASSWORD=`)
- **MySQL Workbench / Installer:** Enter the password you chose during installation.
- **MAMP:** Use `root` as the password.

---

## 3. How to Start the Server
1. Open terminal in `d:\egreen`.
2. Run `npm install` (to ensure all packages are there).
3. Run `node server.js`.
4. **Look at the console!** If it says `✅ MySQL Connected`, you are good to go.

---

## 4. Testing the Signup
1. Open your browser to `http://localhost:3000/signup.html`.
2. Enter details and click "Create Account".
3. Check your MySQL `users` table — you should see a new row with a **hashed (encrypted) password**.
