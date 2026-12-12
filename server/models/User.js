const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 80 },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
  password: { type: String, required: true, select: false },
  role: { type: String, enum: ['freelancer', 'client', 'admin'], default: 'freelancer', index: true },
  activeRole: { type: String, enum: ['freelancer', 'client'], default: 'freelancer' },
  avatar: String,
  phone: String,
  emailVerified: { type: Boolean, default: false },
  phoneVerified: { type: Boolean, default: false },
  suspended: { type: Boolean, default: false },
  resetTokenHash: { type: String, select: false },
  resetTokenExpires: { type: Date, select: false },
  profileCompletion: { type: Number, default: 20 },
  headline: String,
  bio: String,
  location: String,
  skills: [{ type: String, trim: true }],
  hourlyRate: Number,
  companyName: String,
  industry: String,
  website: String,
  verificationStatus: { type: String, enum: ['unverified', 'pending', 'verified'], default: 'unverified' }
}, { timestamps: true });

userSchema.pre('save', async function() {
  if (!this.isModified('password')) return;
  this.password = await bcrypt.hash(this.password, 12);
});

userSchema.methods.comparePassword = function(password) {
  return bcrypt.compare(password, this.password);
};

userSchema.methods.toSafeObject = function() {
  const user = this.toObject();
  delete user.password;
  delete user.resetTokenHash;
  delete user.resetTokenExpires;
  return user;
};

module.exports = mongoose.model('User', userSchema);
