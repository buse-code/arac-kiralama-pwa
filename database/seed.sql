USE arac_kiralama_db;

INSERT INTO branches (name, city, address, phone) VALUES
('Tekirdağ Merkez Şube', 'Tekirdağ', 'Hürriyet Mah. Atatürk Cad. No: 45', '+90 282 000 11 22'),
('Çorlu Şube', 'Tekirdağ', 'Muhittin Mah. Omurtak Cad. No: 120', '+90 282 000 33 44'),
('İstanbul Avrupa Şube', 'İstanbul', 'Bakırköy Sahil Yolu No: 18', '+90 212 000 55 66')
ON DUPLICATE KEY UPDATE name = VALUES(name);

INSERT INTO users (full_name, email, password_hash, role) VALUES
('Admin Kullanıcı', 'admin@arackiralama.local', '.2h7r2h6q5fG7Q2m2L6X1K8P9z0W3e4a', 'admin'),
('Standart Kullanıcı', 'user@arackiralama.local', '.2h7r2h6q5fG7Q2m2L6X1K8P9z0W3e4a', 'user')
ON DUPLICATE KEY UPDATE full_name = VALUES(full_name);

INSERT INTO customers (user_id, full_name, phone, driver_license_no) VALUES
(2, 'Mert Yılmaz', '+90 532 111 22 33', 'B-987654'),
(NULL, 'Zeynep Kaya', '+90 533 444 55 66', 'B-123456')
ON DUPLICATE KEY UPDATE phone = VALUES(phone);

INSERT INTO vehicles (branch_id, plate, brand, model, year, daily_rate, status) VALUES
(1, '59 ABC 101', 'Toyota', 'Corolla', 2023, 1450.00, 'available'),
(1, '59 DEF 202', 'Renault', 'Clio', 2022, 1100.00, 'available'),
(2, '59 GHI 303', 'Fiat', 'Egea', 2024, 1200.00, 'rented'),
(3, '34 JKL 404', 'Volkswagen', 'Golf', 2023, 1850.00, 'available'),
(3, '34 MNO 505', 'Hyundai', 'i20', 2022, 1150.00, 'maintenance')
ON DUPLICATE KEY UPDATE daily_rate = VALUES(daily_rate);

INSERT INTO rentals (vehicle_id, customer_id, start_date, end_date, total_price, status) VALUES
(3, 1, '2026-12-10', '2026-12-15', 6000.00, 'active')
ON DUPLICATE KEY UPDATE status = VALUES(status);
