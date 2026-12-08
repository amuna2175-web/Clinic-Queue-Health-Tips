const mongoose = require("mongoose");

const queueSchema = new mongoose.Schema(
  {
    patient: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },

    department: {
      type: String,
      required: true,
      trim: true
    },

    appointmentDate: {
      type: Date,
      required: true
    },

    queueNumber: {
      type: String,
      unique: true
    },

    reason: {
      type: String,
      trim: true,
      default: ""
    },

    status: {
      type: String,
      enum: ["Waiting", "In Progress", "Completed", "Cancelled"],
      default: "Waiting"
    }
  },
  {
    timestamps: true
  }
);

const Queue = mongoose.model("Queue", queueSchema);

module.exports = Queue;