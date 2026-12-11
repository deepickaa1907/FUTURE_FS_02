// Embedded follow-up note. Each note keeps its own _id so the UI can use it as a stable key.
module.exports = function createNoteSchema(mongoose) {
  return new mongoose.Schema({
    content: {
      type: String,
      required: [true, 'Note content is required'],
      trim: true,
      maxlength: [2000, 'Note cannot exceed 2000 characters'],
    },
    createdAt: { type: Date, default: Date.now },
  });
};