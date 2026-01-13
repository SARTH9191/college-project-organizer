const mongoose = require('mongoose');

const GroupSchema = new mongoose.Schema({
  group_name: String,
  project_id: mongoose.Schema.Types.ObjectId,
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.models.Group || mongoose.model('Group', GroupSchema);
