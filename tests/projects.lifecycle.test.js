const request = require('supertest');
const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');
const app = require('../server');
const Project = require('../models/Project');
const Student = require('../models/Student');
const Faculty = require('../models/Faculty');
const { createToken } = require('../middleware/auth');
const path = require('path');

jest.setTimeout(60000);

describe('Project lifecycle API', () => {
  let mongo;
  let student;
  let faculty;
  let adminToken;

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
      roll_no: 'CS001',
      name: 'Test Student',
      email: 'test.student24@vit.edu',
      password: 'Password1!',
      year: 'TY',
      division: 'A',
      phone: '1234567890'
    });
    faculty = await Faculty.create({
      faculty_id: 'F001',
      name: 'Prof Test',
      email: 'prof.test@vit.edu',
      department: 'CSE',
      password: 'Password1!'
    });
    adminToken = createToken({ id: 'admin', type: 'admin', email: 'admin@vit.edu' });
  });

  function tokenFor(u) {
    return createToken({ id: u._id, type: u.type || (u.roll_no ? 'student' : 'faculty'), email: u.email });
  }

  test('Student edit on approved project triggers needsReapproval and sets submitted', async () => {
    const p = await Project.create({
      title: 'Proj 1',
      description: 'Desc',
      subject: 'DBMS',
      student_id: student._id,
      status: 'approved'
    });
    const res = await request(app)
      .put(`/api/projects/${p._id}`)
      .set('Authorization', `Bearer ${tokenFor(student)}`)
      .send({ title: 'Proj 1 updated' });
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('submitted');
    expect(res.body.needsReapproval).toBe(true);
    expect(res.body.changeNotification).toBe(true);
  });

  test('Faculty patented decision requires proof and publishes project', async () => {
    const p = await Project.create({
      title: 'Proj 2',
      description: 'Desc',
      subject: 'DBMS',
      student_id: student._id,
      assignedFaculty: faculty._id,
      status: 'submitted'
    });

    // attempt decision patented without proofs
    const r1 = await request(app)
      .put(`/api/projects/${p._id}/decision`)
      .set('Authorization', `Bearer ${tokenFor(faculty)}`)
      .send({ decision: 'patented' });
    expect(r1.status).toBe(400);

    // upload proof
    const filePath = path.join(__dirname, '..', 'test_upload.txt');
    const r2 = await request(app)
      .post(`/api/projects/${p._id}/proofs`)
      .set('Authorization', `Bearer ${tokenFor(faculty)}`)
      .attach('proofs', filePath);
    expect(r2.status).toBe(200);
    expect(r2.body.proofFiles.length).toBeGreaterThan(0);

    // patented should publish
    const r3 = await request(app)
      .put(`/api/projects/${p._id}/decision`)
      .set('Authorization', `Bearer ${tokenFor(faculty)}`)
      .send({ decision: 'patented' });
    expect(r3.status).toBe(200);
    expect(r3.body.status).toBe('public');
    expect(r3.body.publishedAt).toBeTruthy();
  });

  test('Assigned listing resets changeNotification', async () => {
    const p = await Project.create({
      title: 'Proj 3',
      description: 'Desc',
      subject: 'DBMS',
      student_id: student._id,
      assignedFaculty: faculty._id,
      status: 'submitted',
      changeNotification: true
    });

    const list = await request(app)
      .get('/api/projects/assigned')
      .set('Authorization', `Bearer ${tokenFor(faculty)}`);
    expect(list.status).toBe(200);
    const after = await Project.findById(p._id).lean();
    expect(after.changeNotification).toBe(false);
  });

  test('Admin patent endpoint sets patented and details', async () => {
    const p = await Project.create({
      title: 'Proj 4',
      description: 'Desc',
      subject: 'DBMS',
      student_id: student._id,
      status: 'approved'
    });
    const res = await request(app)
      .put(`/api/projects/${p._id}/patent`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ patent_number: 'PN-123', patent_date: new Date().toISOString() });
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('patented');
    expect(res.body.patent_details.patent_number).toBe('PN-123');
  });
});
