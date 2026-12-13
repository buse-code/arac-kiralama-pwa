const pool = require('../config/db');

async function getAllVehicles(req, res, next) {
  try {
    const search = (req.query.search || '').trim();
    const branchId = req.query.branchId ? Number(req.query.branchId) : null;
    const status = (req.query.status || '').trim();
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 6));
    const offset = (page - 1) * limit;

    const conditions = [];
    const params = [];

    if (search) {
      conditions.push('(v.plate LIKE ? OR v.brand LIKE ? OR v.model LIKE ?)');
      const likeTerm = %%;
      params.push(likeTerm, likeTerm, likeTerm);
    }

    if (branchId && !Number.isNaN(branchId)) {
      conditions.push('v.branch_id = ?');
      params.push(branchId);
    }

    if (['available', 'rented', 'maintenance'].includes(status)) {
      conditions.push('v.status = ?');
      params.push(status);
    }

    const whereClause = conditions.length > 0 ? WHERE  : '';

    const [countRows] = await pool.execute(
      SELECT COUNT(*) AS total FROM vehicles v ,
      params
    );
    const total = countRows[0].total;

    const [rows] = await pool.execute(
      SELECT v.id, v.branch_id, b.name AS branch_name, b.city AS branch_city,
              v.plate, v.brand, v.model, v.year, v.daily_rate, v.status, v.created_at
       FROM vehicles v
       JOIN branches b ON v.branch_id = b.id
       
       ORDER BY v.id DESC
       LIMIT ? OFFSET ?,
      [...params, limit, offset]
    );

    return res.status(200).json({
      data: rows,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit) || 1
      }
    });
  } catch (err) {
    return next(err);
  }
}

async function getVehicleById(req, res, next) {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ message: 'Geçersiz araç ID' });
    }

    const [rows] = await pool.execute(
      SELECT v.id, v.branch_id, b.name AS branch_name, b.city AS branch_city, b.address AS branch_address,
              v.plate, v.brand, v.model, v.year, v.daily_rate, v.status, v.created_at
       FROM vehicles v
       JOIN branches b ON v.branch_id = b.id
       WHERE v.id = ?,
      [id]
    );

    if (rows.length === 0) {
      return res.status(404).json({ message: 'Araç bulunamadı' });
    }

    return res.status(200).json({ data: rows[0] });
  } catch (err) {
    return next(err);
  }
}

async function createVehicle(req, res, next) {
  try {
    const { branch_id, plate, brand, model, year, daily_rate, status = 'available' } = req.body;

    const [branches] = await pool.execute('SELECT id FROM branches WHERE id = ?', [Number(branch_id)]);
    if (branches.length === 0) {
      return res.status(400).json({ message: 'Belirtilen şube bulunamadı' });
    }

    const normalizedPlate = plate.trim().toUpperCase();
    const [existingPlate] = await pool.execute('SELECT id FROM vehicles WHERE plate = ?', [normalizedPlate]);
    if (existingPlate.length > 0) {
      return res.status(400).json({ message: 'Bu plaka zaten kayıtlı' });
    }

    const [result] = await pool.execute(
      INSERT INTO vehicles (branch_id, plate, brand, model, year, daily_rate, status)
       VALUES (?, ?, ?, ?, ?, ?, ?),
      [Number(branch_id), normalizedPlate, brand.trim(), model.trim(), Number(year), Number(daily_rate), status]
    );

    const [created] = await pool.execute('SELECT * FROM vehicles WHERE id = ?', [result.insertId]);
    return res.status(201).json({ message: 'Araç eklendi', data: created[0] });
  } catch (err) {
    return next(err);
  }
}

async function updateVehicle(req, res, next) {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ message: 'Geçersiz araç ID' });
    }

    const [existingRows] = await pool.execute('SELECT * FROM vehicles WHERE id = ?', [id]);
    if (existingRows.length === 0) {
      return res.status(404).json({ message: 'Araç bulunamadı' });
    }

    const current = existingRows[0];
    const nextBranchId = req.body.branch_id !== undefined ? Number(req.body.branch_id) : current.branch_id;
    const nextPlate = req.body.plate !== undefined ? req.body.plate.trim().toUpperCase() : current.plate;
    const nextBrand = req.body.brand !== undefined ? req.body.brand.trim() : current.brand;
    const nextModel = req.body.model !== undefined ? req.body.model.trim() : current.model;
    const nextYear = req.body.year !== undefined ? Number(req.body.year) : current.year;
    const nextDailyRate = req.body.daily_rate !== undefined ? Number(req.body.daily_rate) : current.daily_rate;
    const nextStatus = req.body.status !== undefined ? req.body.status : current.status;

    await pool.execute(
      UPDATE vehicles
       SET branch_id = ?, plate = ?, brand = ?, model = ?, year = ?, daily_rate = ?, status = ?
       WHERE id = ?,
      [nextBranchId, nextPlate, nextBrand, nextModel, nextYear, nextDailyRate, nextStatus, id]
    );

    const [updated] = await pool.execute('SELECT * FROM vehicles WHERE id = ?', [id]);
    return res.status(200).json({ message: 'Araç güncellendi', data: updated[0] });
  } catch (err) {
    return next(err);
  }
}

async function deleteVehicle(req, res, next) {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ message: 'Geçersiz araç ID' });
    }

    const [existingRows] = await pool.execute('SELECT id FROM vehicles WHERE id = ?', [id]);
    if (existingRows.length === 0) {
      return res.status(404).json({ message: 'Araç bulunamadı' });
    }

    await pool.execute('DELETE FROM vehicles WHERE id = ?', [id]);
    return res.status(204).send();
  } catch (err) {
    if (err && err.code === 'ER_ROW_IS_REFERENCED_2') {
      return res.status(400).json({ message: 'Kiralama kaydı bulunan araç silinemez' });
    }
    return next(err);
  }
}

module.exports = {
  getAllVehicles,
  getVehicleById,
  createVehicle,
  updateVehicle,
  deleteVehicle
};
