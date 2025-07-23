const mongoose = require('mongoose');

const videoSchema = new mongoose.Schema({
  uploadedAt: { type: Date, default: Date.now },
  video: {
    data: Buffer,
    contentType: String,
  },
});

module.exports = mongoose.model('Video', videoSchema);
