const createNoteSchema = require('./Note');

const LEAD_SOURCES = ['Website', 'Referral', 'Social', 'Other'];
const LEAD_STATUSES = ['new', 'contacted', 'converted', 'lost'];
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function createLeadModel(mongoose) {
  if (mongoose.models.Lead) return mongoose.models.Lead;

  const leadSchema = new mongoose.Schema(
    {
      name: {
        type: String,
        required: [true, 'Name is required'],
        trim: true,
        maxlength: [100, 'Name cannot exceed 100 characters'],
      },
      email: {
        type: String,
        required: [true, 'Email is required'],
        trim: true,
        lowercase: true,
        match: [EMAIL_REGEX, 'Please provide a valid email address'],
      },
      phone: { type: String, trim: true, maxlength: [30, 'Phone cannot exceed 30 characters'] },
      company: { type: String, trim: true, maxlength: [100, 'Company cannot exceed 100 characters'] },
      source: {
        type: String,
        enum: { values: LEAD_SOURCES, message: 'Source must be one of: ' + LEAD_SOURCES.join(', ') },
        default: 'Website',
      },
      message: {
        type: String,
        trim: true,
        maxlength: [1000, 'Message cannot exceed 1000 characters'],
      },
      status: {
        type: String,
        required: true,
        enum: { values: LEAD_STATUSES, message: 'Status must be one of: ' + LEAD_STATUSES.join(', ') },
        default: 'new',
      },
      notes: { type: [createNoteSchema(mongoose)], default: [] },
    },
    { timestamps: true }
  );

  // Dashboard defaults to newest first and filters by status.
  leadSchema.index({ createdAt: -1 });
  leadSchema.index({ status: 1, createdAt: -1 });

  return mongoose.model('Lead', leadSchema);
}

module.exports = createLeadModel;
module.exports.LEAD_SOURCES = LEAD_SOURCES;
module.exports.LEAD_STATUSES = LEAD_STATUSES;