const mongoose = require("mongoose");

module.exports = mongoose.model("HealthTip", new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  content: { type: String, required: true, trim: true },
  category: { type: String, required: true, enum: ["Nutrition", "Exercise", "Hygiene"] }
}, { timestamps: true }));
