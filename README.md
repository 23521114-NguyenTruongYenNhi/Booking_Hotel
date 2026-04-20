# 🏨 Professional Hotel Booking System

![Laravel](https://img.shields.io/badge/Laravel-10.x-FF2D20?style=for-the-badge&logo=laravel)
![PHP](https://img.shields.io/badge/PHP-8.2-777BB4?style=for-the-badge&logo=php)
![MySQL](https://img.shields.io/badge/MySQL-00758F?style=for-the-badge&logo=mysql&logoColor=white)
![Bootstrap](https://img.shields.io/badge/Bootstrap-5.3-7952B3?style=for-the-badge&logo=bootstrap&logoColor=white)

A high-performance, full-stack web application designed for the hospitality industry. This platform provides a seamless end-to-end experience—from hotel discovery to secure booking and administrative management.

---

## 📖 Table of Contents
* [Core Features](#-core-features)
* [System Architecture](#%EF%B8%8F-system-architecture)
* [Tech Stack](#-tech-stack)
* [Database Design](#-database-design)
* [Installation Guide](#-installation-guide)
* [Folder Structure](#-folder-structure)
* [Contact](#-contact)

---

## ✨ Core Features

### 👤 For Customers (Frontend)
* **Dynamic Landing Page:** Optimized UI showcasing top-rated hotels and trending destinations.
* **Advanced Search Engine:** Filter accommodations by location, price range, star rating, and amenities.
* **Real-time Availability:** Smart calendar integration to prevent overbooking by checking room status instantly.
* **Secure Booking Flow:** A 3-step intuitive reservation process (Select -> Details -> Confirm).
* **Member Dashboard:** Personal space to track booking status, manage profile, and view transaction history.
* **Review & Rating System:** Authentic feedback loop for users to rate their stay experience.

### 🔐 For Administrators (Backend)
* **Comprehensive Dashboard:** Visualized reports on total revenue, active bookings, and user growth.
* **Inventory Management:** Full CRUD operations for Hotels, Room Categories, and Room Assets.
* **Order Processing:** Centralized system to Approve, Cancel, or Modify guest reservations.
* **User Management:** Role-based access control (RBAC) to manage staff and customer accounts.
* **Media Management:** Optimized image uploading and storage for hotel galleries.

---

## 🛠️ System Architecture

The project follows the **MVC (Model-View-Controller)** design pattern, ensuring high scalability and maintainability:
* **Models:** Heavy use of Eloquent ORM for clean database interactions and relationships.
* **Views:** Interactive interfaces built with Blade Template Engine and modular components.
* **Controllers:** Lean controllers utilizing Service Layers to handle complex business logic.

---

## 💻 Tech Stack

| Component | Technology |
| :--- | :--- |
| **Backend** | Laravel 10.x (PHP 8.2) |
| **Frontend** | Blade, Bootstrap 5, JavaScript (ES6) |
| **Database** | MySQL (Relational) |
| **Authentication** | Laravel Breeze / Manual Auth Guard |
| **Icons & UI** | FontAwesome 6, Google Fonts |

---

## 🗄️ Database Design
Key entities and relationships included:
* `Users`: Roles (Admin/Customer), Auth data.
* `Hotels`: Location, Description, Contact info.
* `Rooms`: Pricing, Capacity, Status (Available/Maintenance).
* `Bookings`: Check-in/out dates, Total price, Payment status.

---

## 🚀 Installation Guide

Follow these steps to deploy the project in your local development environment:

### 1. Prerequisites
Ensure you have installed: **PHP 8.2+**, **Composer**, **Node.js & NPM**, and **XAMPP/WAMP**.

### 2. Clone and Setup
```bash
# Clone project
git clone [https://github.com/23521114-NguyenTruongYenNhi/Booking_Hotel.git](https://github.com/23521114-NguyenTruongYenNhi/Booking_Hotel.git)
cd Booking_Hotel

# Install PHP dependencies
composer install

# Install Frontend assets
npm install && npm run dev
3. Environment Configuration
Bash
cp .env.example .env
php artisan key:generate
Create a database in MySQL and update the following lines in your .env:

Đoạn mã
DB_DATABASE=booking_hotel_db
DB_USERNAME=root
DB_PASSWORD=
4. Database Migration & Seeding
Bash
php artisan migrate --seed
5. Run Server
Bash
php artisan serve
Visit: http://127.0.0.1:8000

📁 Folder Structure
Plaintext
Booking_Hotel/
├── app/                # Core Logic (Models, Controllers, Middleware)
├── config/             # Application Configurations
├── database/           # Migrations & Seeders
├── public/             # Assets (Images, CSS, JS)
├── resources/          # Blade Views & Raw Assets
├── routes/             # Web & API Route Definitions
└── storage/            # Uploaded Files & Logs
🤝 Contributing
Contributions are what make the open source community such an amazing place to learn, inspire, and create. Any contributions you make are greatly appreciated.

📬 Contact
Nguyen Truong Yen Nhi

GitHub: 23521114-NguyenTruongYenNhi
