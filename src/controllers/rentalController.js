const pool = require('../config/db');

async function getBranches(req, res, next) {
  try {
    const [rows] = await pool.execute('SELECT * FROM branches ORDER BY id ASC');
    return res.status(200).json({ data: rows });
  } catch (err) {
    return next(err);
  }
}

async function createBranch(req, res, next) {
  try {
    const { name, city, address, phone } = req.body;
    const [result] = await pool.execute(
      'INSERT INTO branches (name, city, address, phone) VALUES (?, ?, ?, ?)',
      [name.trim(), city.trim(), address.trim(), phone.trim()]
    );
    const [rows] = await pool.execute('SELECT * FROM branches WHERE id = ?', [result.insertId]);
    return res.status(201).json({ message: 'Şube oluşturuldu', data: rows[0] });
  } catch (err) {
    return next(err);
  }
}

async function getCustomers(req, res, next) {
  try {
    const [rows] = await pool.execute('SELECT * FROM customers ORDER BY id DESC');
    return res.status(200).json({ data: rows });
  } catch (err) {
    return next(err);
  }
}

async function createCustomer(req, res, next) {
  try {
    const { full_name, phone, driver_license_no, user_id = null } = req.body;
    const [result] = await pool.execute(
      'INSERT INTO customers (user_id, full_name, phone, driver_license_no) VALUES (?, ?, ?, ?)',
      [user_id, full_name.trim(), phone.trim(), driver_license_no.trim().toUpperCase()]
    );
    const [rows] = await pool.execute('SELECT * FROM customers WHERE id = ?', [result.insertId]);
    return res.status(201).json({ message: 'Müşteri kaydı oluşturuldu', data: rows[0] });
  } catch (err) {
    return next(err);
  }
}

async function getRentals(req, res, next) {
  try {
    const [rows] = await pool.execute(
      SELECT r.id, r.vehicle_id, v.plate, v.brand, v.model,
              r.customer_id, c.full_name AS customer_name, c.driver_license_no,
              r.start_date, r.end_date, r.total_price, r.status, r.created_at
       FROM rentals r
       JOIN vehicles v ON r.vehicle_id = v.id
       JOIN customers c ON r.customer_id = c.id
       ORDER BY r.id DESC
    );
    return res.status(200).json({ data: rows });
  } catch (err) {
    return next(err);
  }
}

async function createRental(req, res, next) {
  try {
    const { vehicle_id, customer_id, start_date, end_date } = req.body;
    const start = new Date(start_date);
    const end = new Date(end_date);

    if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime()) || end < start) {
      return res.status(400).json({ message: 'Bitiş tarihi başlangıç tarihinden önce olamaz' });
    }

    const [vehicles] = await pool.execute('SELECT * FROM vehicles WHERE id = ?', [Number(vehicle_id)]);
    if (vehicles.length === 0) {
      return res.status(404).json({ message: 'Araç bulunamadı' });
    }

    const vehicle = vehicles[0];
    if (vehicle.status !== 'available') {
      return res.status(400).json({ message: 'Seçilen araç şu an kiralamaya müsait değil' });
    }

    const [customers] = await pool.execute('SELECT id FROM customers WHERE id = ?', [Number(customer_id)]);
    if (customers.length === 0) {
      return res.status(404).json({ message: 'Müşteri bulunamadı' });
    }

    const msPerDay = 1000 * 60 * 60 * 24;
    const days = Math.max(1, Math.ceil((end - start) / msPerDay) + 1);
    const totalPrice = Number((days * Number(vehicle.daily_rate)).toFixed(2));

    const [result] = await pool.execute(
      INSERT INTO rentals (vehicle_id, customer_id, start_date, end_date, total_price, status)
       VALUES (?, ?, ?, ?, ?, 'active'),
      [Number(vehicle_id), Number(customer_id), start_date, end_date, totalPrice]
    );

    await pool.execute("UPDATE vehicles SET status = 'rented' WHERE id = ?", [Number(vehicle_id)]);

    const [rows] = await pool.execute('SELECT * FROM rentals WHERE id = ?', [result.insertId]);
    return res.status(201).json({ message: 'Kiralama kaydı oluşturuldu', data: rows[0] });
  } catch (err) {
    return next(err);
  }
}

async function returnRental(req, res, next) {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ message: 'Geçersiz kiralama ID' });
    }

    const [rows] = await pool.execute('SELECT * FROM rentals WHERE id = ?', [id]);
    if (rows.length === 0) {
      return res.status(404).json({ message: 'Kiralama kaydı bulunamadı' });
    }

    const rental = rows[0];
    await pool.execute("UPDATE rentals SET status = 'completed' WHERE id = ?", [id]);
    await pool.execute("UPDATE vehicles SET status = 'available' WHERE id = ?", [rental.vehicle_id]);

    const [updated] = await pool.execute('SELECT * FROM rentals WHERE id = ?', [id]);
    return res.status(200).json({ message: 'Araç teslim alındı ve kiralama tamamlandı', data: updated[0] });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  getBranches,
  createBranch,
  getCustomers,
  createCustomer,
  getRentals,
  createRental,
  returnRental
};
