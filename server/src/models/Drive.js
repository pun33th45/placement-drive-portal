const mongoose = require('mongoose');

const driveSchema = new mongoose.Schema(
  {
    company: { type: String, required: true, trim: true },
    title: { type: String, required: true, trim: true },
    description: { type: String, trim: true },
    stipend: { type: String, trim: true },
    location: { type: String, trim: true },
    mode: { type: String, enum: ['onsite', 'remote', 'hybrid'], default: 'onsite' },
    deadline: { type: Date, required: true, index: true },
    eligibility: {
      programs: {
        type: [{ type: String, enum: ['BTech', 'BCA', 'MCA', 'MTech'] }],
        default: [],
      },
      years: { type: [{ type: Number, min: 1, max: 4 }], default: [] },
      branches: { type: [String], default: [] },
      minCgpa: { type: Number, min: 0, max: 10, default: 0 },
    },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  },
  { timestamps: true },
);

driveSchema.set('toJSON', {
  transform: (_doc, ret) => {
    delete ret.__v;
    return ret;
  },
});

module.exports = mongoose.model('Drive', driveSchema);
