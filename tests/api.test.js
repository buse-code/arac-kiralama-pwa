const request = require('supertest');
const jwt = require('jsonwebtoken');
const app = require('../src/app');
const pool = require('../src/config/db');

jest.mock('../src/config/db', () => ({
  query: jest.fn(),
  execute: jest.fn()
}));

const secret = process.env.JWT_SECRET || 'dev_secret_key';
const adminToken = jwt.sign({ id: 1, email: 'admin@test.local', role: 'admin', full_name: 'Admin' }, secret);
const userToken = jwt.sign({ id: 2, email: 'user@test.local', role: 'user', full_name: 'User' }, secret);

describe('Araç Kiralama API Testleri', () => {
  beforeEach(() => jest.clearAllMocks());

  test('1. GET /api/vehicles 200 döndürmeli', async () => {
    pool.execute
      .mockResolvedValueOnce([[{ total: 1 }]])
      .mockResolvedValueOnce([[{ id: 1, plate: '59 ABC 101', brand: 'Toyota', model: 'Corolla', year: 2023, daily_rate: 1450, status: 'available', branch_name: 'Tekirdağ Merkez' }]]);
    const res = await request(app).get('/api/vehicles?search=Toyota');
    expect(res.statusCode).toBe(200);
    expect(res.body.pagination.total).toBe(1);
  });

  test('2. Olmayan araç ID 404 döndürmeli', async () => {
    pool.execute.mockResolvedValueOnce([[]]);
    const res = await request(app).get('/api/vehicles/9999');
    expect(res.statusCode).toBe(404);
  });

  test('3. Tokensiz POST /api/vehicles 401 döndürmeli', async () => {
    const res = await request(app).post('/api/vehicles').send({
      branch_id: 1,
      plate: '59 XYZ 999',
      brand: 'Honda',
      model: 'Civic',
      year: 2023,
      daily_rate: 1500
    });
    expect(res.statusCode).toBe(401);
  });

  test('4. Yetkisiz user rolü POST /api/vehicles 403 döndürmeli', async () => {
    const res = await request(app)
      .post('/api/vehicles')
      .set('Authorization', 'Bearer ' + userToken)
      .send({
        branch_id: 1,
        plate: '59 XYZ 999',
        brand: 'Honda',
        model: 'Civic',
        year: 2023,
        daily_rate: 1500
      });
    expect(res.statusCode).toBe(403);
  });

  test('5. Hatalı veri POST /api/vehicles 400 döndürmeli', async () => {
    const res = await request(app)
      .post('/api/vehicles')
      .set('Authorization', 'Bearer ' + adminToken)
      .send({ plate: '' });
    expect(res.statusCode).toBe(400);
  });

  test('6. Admin ile geçerli POST /api/vehicles 201 döndürmeli', async () => {
    pool.execute
      .mockResolvedValueOnce([[{ id: 1 }]])
      .mockResolvedValueOnce([[]])
      .mockResolvedValueOnce([{ insertId: 10 }])
      .mockResolvedValueOnce([[{ id: 10, branch_id: 1, plate: '59 XYZ 999', brand: 'Honda', model: 'Civic', year: 2023, daily_rate: 1500, status: 'available' }]]);
    const res = await request(app)
      .post('/api/vehicles')
      .set('Authorization', 'Bearer ' + adminToken)
      .send({
        branch_id: 1,
        plate: '59 XYZ 999',
        brand: 'Honda',
        model: 'Civic',
        year: 2023,
        daily_rate: 1500
      });
    expect(res.statusCode).toBe(201);
  });
});