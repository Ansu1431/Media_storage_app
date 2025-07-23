const mongoose = require('mongoose');

const imageSchema = new mongoose.Schema({
  uploadedAt: { type: Date, default: Date.now },
  image: {
    data: Buffer,
    contentType: String,
  },
});

module.exports = mongoose.model('Image', imageSchema);
