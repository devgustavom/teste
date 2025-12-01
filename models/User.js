const mongoose = require('mongoose');

const UserSchema = new mongoose.Schema({
  name: { type: String, required: true },
  contact_email: { type: String, required: true },
  user: { type: String, required: true, unique: true },
  pwd: { type: String, required: true },
  level: { type: String, default: 'user' }, // admin ou user
  status: { type: String, default: 'on' }
});

module.exports = mongoose.model('User', UserSchema);