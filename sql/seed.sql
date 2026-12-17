USE arac_kiralama_db;

INSERT IGNORE INTO branches (id, name, city, address) VALUES
  (1, 'Tekirdag Merkez Sube', 'Tekirdag', 'Suleymanpasa Merkez Mah. No: 12'),
  (2, 'Corlu Sube', 'Tekirdag', 'Omurtak Cad. No: 45');

INSERT IGNORE INTO vehicles (id, branch_id, plate, brand, model, year, daily_rate, status) VALUES
  (1, 1, '59 ABC 101', 'Toyota', 'Corolla', 2023, 1450.00, 'available'),
  (2, 1, '59 ABC 102', 'Renault', 'Clio', 2022, 1150.00, 'available'),
  (3, 2, '59 DEF 201', 'Hyundai', 'i20', 2023, 1200.00, 'rented');
