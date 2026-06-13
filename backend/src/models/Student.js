const mongoose = require('mongoose');

const performanceHistorySchema = new mongoose.Schema({
  date:  { type: Date, default: Date.now },
  score: { type: Number },
  note:  { type: String }
}, { _id: false });

const studentSchema = new mongoose.Schema({
  studentId:      { type: String, required: true, unique: true, trim: true },
  firstName:      { type: String, required: true, trim: true },
  lastName:       { type: String, required: true, trim: true },
  email:          { type: String, required: true, unique: true, lowercase: true, trim: true },
  dateOfBirth:    { type: Date },
  group:          { type: String, required: true, trim: true },
  year:           { type: Number, required: true, min: 1, max: 5 },
  major:          { type: String, required: true, trim: true },
  enrollmentDate: { type: Date, default: Date.now },
  phone:          { type: String, trim: true },
  isActive:       { type: Boolean, default: true },
  status: {
    type: String,
    enum: ['improved', 'declined', 'risk', 'needs_attention', 'stable'],
    default: 'stable'
  },
  assignedTeacher:    { type: String, default: '' },
  recommendations:    [{ type: String }],
  performanceHistory: [performanceHistorySchema],
  lastUpdated:        { type: Date, default: Date.now }
}, { timestamps: true });

studentSchema.index({ isActive: 1, status: 1 });
studentSchema.index({ isActive: 1, group: 1 });
studentSchema.index({ isActive: 1, year: 1 });
studentSchema.index({ lastName: 1, firstName: 1 });

studentSchema.virtual('fullName').get(function () {
  return `${this.firstName} ${this.lastName}`;
});

studentSchema.set('toJSON',   { virtuals: true });
studentSchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('Student', studentSchema);
