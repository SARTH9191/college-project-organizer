const mongoose = require('mongoose');

const GroupMemberSchema = new mongoose.Schema({
  group_id: mongoose.Schema.Types.ObjectId,
  name: String,
  email: String,
  department: String,
  division: String,
  year: String,
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.models.GroupMember || mongoose.model('GroupMember', GroupMemberSchema);
