const Queue = require("../models/Queue");

// CREATE QUEUE
const createQueue = async (req, res) => {
  try {
    const { department, appointmentDate, reason } = req.body;

    if (!department || !appointmentDate) {
      return res.status(400).json({
        message: "Department and appointment date are required"
      });
    }

    const queue = await Queue.create({
      patient: req.user._id,
      department,
      appointmentDate,
      reason,
      queueNumber: `Q-${Date.now()}`
    });

    res.status(201).json({
      message: "Queue booked successfully",
      queue
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// READ QUEUES
const getQueues = async (req, res) => {
  try {
    let queues;

    if (req.user.role === "Admin") {
      queues = await Queue.find()
        .populate("patient", "fullName email phone")
        .sort({ createdAt: -1 });
    } else {
      queues = await Queue.find({
        patient: req.user._id
      }).sort({ createdAt: -1 });
    }

    res.status(200).json({
      message: "Queues retrieved successfully",
      queues
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// UPDATE QUEUE
const updateQueue = async (req, res) => {
  try {
    const queue = await Queue.findById(req.params.id);

    if (!queue) {
      return res.status(404).json({
        message: "Queue not found"
      });
    }

    if (
      req.user.role !== "Admin" &&
      queue.patient.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({
        message: "Access denied"
      });
    }

    const { department, appointmentDate, reason, status } = req.body;

    if (department !== undefined) queue.department = department;
    if (appointmentDate !== undefined) queue.appointmentDate = appointmentDate;
    if (reason !== undefined) queue.reason = reason;

    if (status !== undefined) {
      if (req.user.role !== "Admin") {
        return res.status(403).json({
          message: "Only admin can change queue status"
        });
      }

      queue.status = status;
    }

    await queue.save();

    res.status(200).json({
      message: "Queue updated successfully",
      queue
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// DELETE QUEUE
const deleteQueue = async (req, res) => {
  try {
    const queue = await Queue.findById(req.params.id);

    if (!queue) {
      return res.status(404).json({
        message: "Queue not found"
      });
    }

    if (
      req.user.role !== "Admin" &&
      queue.patient.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({
        message: "Access denied"
      });
    }

    await queue.deleteOne();

    res.status(200).json({
      message: "Queue deleted successfully"
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  createQueue,
  getQueues,
  updateQueue,
  deleteQueue
};