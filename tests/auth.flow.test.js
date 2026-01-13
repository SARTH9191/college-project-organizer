const request = require('supertest');
const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');
const app = require('../server');
const Student = require('../models/Student');
const Faculty = require('../models/Faculty');
const { createToken } = require('../middleware/auth');

jest.setTimeout(60000);

describe('Auth flows', () => {
  let mongo;

  beforeAll(async () => {
    mongo = await MongoMemoryServer.create();
    const uri = mongo.getUri();
    await mongoose.connect(uri, { dbName: 'test' });
  });

  afterAll(async () => {
    await mongoose.disconnect();
    if (mongo) await mongo.stop();
  });

  beforeEach(async () => {
    await Student.deleteMany({});
    await Faculty.deleteMany({});
  });

  test('Student register then login', async () => {
    const register = await request(app)
      .post('/api/auth/student/register')
      .send({
        roll_no: 'CS002',
        name: 'Jane Doe',
        email: 'jane.doe24@vit.edu',
        password: 'Password1!',
        year: 'TY',
        division: 'A',
        phone: '9999999999'
      });
    expect(register.status).toBe(201);
    expect(register.body && register.body.token).toBeTruthy();

    const login = await request(app)
      .post('/api/auth/student/login')
      .send({ email: 'jane.doe24@vit.edu', password: 'Password1!' });
    expect(login.status).toBe(200);
    expect(login.body && login.body.token).toBeTruthy();
  });

  test('Admin creates faculty account, faculty can login', async () => {
    const adminToken = createToken({ id: 'admin', type: 'admin', email: 'admin@vit.edu' });

    const createRes = await request(app)
      .post('/api/auth/admin/faculty')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        faculty_id: 'F100',
        name: 'Prof Alpha',
        email: 'alpha@vit.edu',
        department: 'CSE',
        tempPassword: 'ChangeMe123!'
      });
    expect(createRes.status).toBe(201);

    const facultyLogin = await request(app)
      .post('/api/auth/faculty/login')
      .send({ email: 'alpha@vit.edu', password: 'ChangeMe123!' });
    expect(facultyLogin.status).toBe(200);
    expect(facultyLogin.body && facultyLogin.body.token).toBeTruthy();
  });
});
