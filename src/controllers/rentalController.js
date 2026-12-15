const pool = require('../config/db');

async function getAllRentals(req, res, next) {
  try {
    const [rows] = await pool.execute(
      'SELECT r.id, r.vehicle_id, v.plate, v.brand, v.model, r.customer_id, c.full_name AS customer_name, r.branch_id, b.name AS branch_name, r.start_date, r.end_date, r.total_price, r.status, r.created_at FROM rentals r JOIN vehicles v ON r.vehicle_id = v.id JOIN customers c ON r.customer_id = c.id JOIN branches b ON r.branch_id = b.id ORDER BY r.id DESC'
    );
    return res.status(200).json({ data: rows });
  } catch (err) {
    return next(err);
  }
}

async function createRental(req, res, next) {
  try {
    const { vehicle_id, customer_id, branch_id, start_date, end_date } = req.body;

    const start = new Date(start_date);
    const end = new Date(end_date);
    const diffDays = Math.ceil((end - start) / (1000 * 60 * 60 * 24));
    if (Number.isNaN(diffDays) || diffDays <= 0) {
      return res.status(400).json({ message: 'Bitiş tarihi başlangıç tarihinden sonra olmalıdır' });
    }

    const [vehicles] = await pool.execute('SELECT id, daily_rate, status FROM vehicles WHERE id = ?', [Number(vehicle_id)]);
    if (vehicles.length === 0) {
      return res.status(404).json({ message: 'Araç bulunamadı' });
    }

    const vehicle = vehicles[0];
    if (vehicle.status !== 'available') {
      return res.status(400).json({ message: 'Araç kiralama için müsait değil' });
    }

    const totalPrice = Number((diffDays * Number(vehicle.daily_rate)).toFixed(2));

    const [result] = await pool.execute(
      'INSERT INTO rentals (vehicle_id, customer_id, branch_id, start_date, end_date, total_price, status) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [Number(vehicle_id), Number(customer_id), Number(branch_id), start_date, end_date, totalPrice, 'active']
    );

    await pool.execute('UPDATE vehicles SET status = ? WHERE id = ?', ['rented', Number(vehicle_id)]);

    const [created] = await pool.execute('SELECT * FROM rentals WHERE id = ?', [result.insertId]);
    return res.status(201).json({ message: 'Kiralama kaydı oluşturuldu', data: created[0] });
  } catch (err) {
    return next(err);
  }
}

async function completeRental(req, res, next) {
  try {
    const id = Number(req.params.id);
    const [rows] = await pool.execute('SELECT * FROM rentals WHERE id = ?', [id]);
    if (rows.length === 0) {
      return res.status(404).json({ message: 'Kiralama kaydı bulunamadı' });
    }

    const rental = rows[0];
    await pool.execute('UPDATE rentals SET status = ? WHERE id = ?', ['completed', id]);
    await pool.execute('UPDATE vehicles SET status = ? WHERE id = ?', ['available', rental.vehicle_id]);

    return res.status(200).json({ message: 'Kiralama tamamlandı' });
  } catch (err) {
    return next(err);
  }
}

module.exports = { getAllRentals, createRental, completeRental };