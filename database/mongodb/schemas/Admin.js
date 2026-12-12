const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function createAdminModel(mongoose) {
  if (mongoose.models.Admin) return mongoose.models.Admin;

  const adminSchema = new mongoose.Schema(
    {
      email: {
        type: String,
        required: [true, 'Email is required'],
        unique: true,
        trim: true,
        lowercase: true,
        match: [EMAIL_REGEX, 'Please provide a valid email address'],
      },
      passwordHash: {
        type: String,
        required: [true, 'Password hash is required'],
      },
    },
    { timestamps: true }
  );

  return mongoose.model('Admin', adminSchema);
}

module.exports = createAdminModel;