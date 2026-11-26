const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  firstName: {
    type: String,
    required: true
  },
  lastName: {
    type: String,
    required: true
  },
  email: {
    type: String,
    required: true,
    unique: true
  },
  password: {
    type: String,
    required: true
  },
  phoneNumber: {
    type: String,
    required: true
  },
  gender: {
    type: String,
    enum: ['Male', 'Female'],
    required: true
  },
  dateOfBirth: {
    type: String,
    required: true
  },
   profilePicture: {
    type: String,
    required: false
  },
  isVerified: {
    type: Boolean,
    default: false
  },
  otp: {
    type: String
  }
}, {
    timestamps: true
});

const userModel = mongoose.model('users', userSchema)

module.exports = userModel