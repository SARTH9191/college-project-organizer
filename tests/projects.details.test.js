const request = require('supertest');
const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');
const app = require('../server');
const Student = require('../models/Student');
const { createToken } = require('../middleware/auth');

jest.setTimeout(60000);

describe('Project detail access', () => {
  let mongo;
  let student;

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
    await mongoose.connection.db.dropDatabase();
    student = await Student.create({
      roll_no: 'CS020', name: 'Detail Student', email: 'detail.student24@vit.edu', password: 'Password1!', year: 'TY', division: 'A', phone: '0000000000'
    });
  });

  function tokenFor(u) { return createToken({ id: u._id, type: 'student', email: u.email }); }

  test('Student can fetch own project details by id', async () => {
    const create = await request(app)
      .post('/api/projects')
      .set('Authorization', `Bearer ${tokenFor(student)}`)
      .field('title','Detail Project')
      .field('description','Desc')
      .field('subject','DBMS');
    expect(create.status).toBe(201);
    const id = create.body._id;
    expect(id).toBeTruthy();

    const get = await request(app)
      .get(`/api/projects/${id}`)
      .set('Authorization', `Bearer ${tokenFor(student)}`);
    expect(get.status).toBe(200);
    expect(get.body.title).toBe('Detail Project');
  });
});
