const request = require('supertest');
const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');
const app = require('../server');
const Project = require('../models/Project');
const Student = require('../models/Student');
const Faculty = require('../models/Faculty');
const { createToken } = require('../middleware/auth');

jest.setTimeout(60000);

describe('Project assignment via faculty email', () => {
  let mongo;
  let student;
  let faculty;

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
    await Project.deleteMany({});
    await Student.deleteMany({});
    await Faculty.deleteMany({});
    student = await Student.create({
      roll_no: 'CS010',
      name: 'Email Assign Student',
      email: 'email.student24@vit.edu',
      password: 'Password1!',
      year: 'TY',
      division: 'A',
      phone: '0000000000'
    });
    faculty = await Faculty.create({
      faculty_id: 'F010',
      name: 'Email Faculty',
      email: 'email.faculty@vit.edu',
      department: 'CSE',
      password: 'Password1!',
      isActive: true
    });
  });

  function tokenFor(u) {
    return createToken({ id: u._id, type: u.roll_no ? 'student' : 'faculty', email: u.email });
  }

  test('Create project with faculty_email assigns to faculty', async () => {
    const res = await request(app)
      .post('/api/projects')
      .set('Authorization', `Bearer ${tokenFor(student)}`)
      .field('title', 'Email Route Project')
      .field('description', 'Desc')
      .field('subject', 'DBMS')
      .field('year', '2025')
      .field('semester', '5')
      .field('faculty_email', 'email.faculty@vit.edu');

    expect(res.status).toBe(201);
    expect(res.body && res.body.assignedFaculty).toBeTruthy();
    expect(String(res.body.assignedFaculty)).toBe(String(faculty._id));

    // faculty sees it in assigned list
    const list = await request(app)
      .get('/api/projects/assigned')
      .set('Authorization', `Bearer ${tokenFor(faculty)}`);
    expect(list.status).toBe(200);
    const titles = (list.body || []).map(p => p.title);
    expect(titles).toContain('Email Route Project');
  });

  test('Submit project with faculty_email assigns at submit time', async () => {
    const p = await Project.create({
      title: 'Needs Assign on Submit',
      description: 'Desc',
      subject: 'DBMS',
      student_id: student._id,
      status: 'draft'
    });

    const res = await request(app)
      .post(`/api/projects/${p._id}/submit`)
      .set('Authorization', `Bearer ${tokenFor(student)}`)
      .send({ faculty_email: 'email.faculty@vit.edu' });
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('submitted');
    expect(String(res.body.assignedFaculty)).toBe(String(faculty._id));
  });
});
