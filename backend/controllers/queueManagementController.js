const Queue = require("../models/Queue");
const MINUTES = 10; // qiyaasta waqtiga hal bukaan

// GET /api/queue-management
exports.getBoard = async (req, res) => {
  try {
    // maanta iyo wixii ka dambeeya
    const start = new Date(new Date().toISOString().slice(0, 10));
    const isAdmin = req.user.role === "Admin";

    const list = await Queue.find({
      appointmentDate: { $gte: start },
      status: { $in: ["Waiting", "In Progress"] }
    }).populate("patient", "fullName").sort({ appointmentDate: 1, createdAt: 1 });

    const ahead = {}; // tirada dadka ka horreeya waax kasta
    const items = list.map((q) => {
      const date = q.appointmentDate.toISOString().slice(0, 10);
      const key = date + q.department.toLowerCase();
      const before = ahead[key] || 0;
      ahead[key] = before + 1;
      const mine = String(q.patient?._id) === String(req.user._id);
      return {
        _id: q._id, queueNumber: q.queueNumber, department: q.department,
        status: q.status, mine, date,
        waitMinutes: q.status === "Waiting" ? before * MINUTES : 0,
        patientName: isAdmin || mine ? q.patient?.fullName : undefined
      };
    });
    // kan hadda la adeegayo ha soo hormaro
    items.sort((a, b) => (b.status === "In Progress") - (a.status === "In Progress"));
    res.json({ isAdmin, items });
  } catch (e) { res.status(500).json({ message: e.message }); }
};

// PATCH /api/queue-management/:id/status  (Admin)
exports.setStatus = async (req, res) => {
  try {
    const { status } = req.body;
    if (!["Waiting", "In Progress", "Completed"].includes(status))
      return res.status(400).json({ message: "Invalid status" });
    const q = await Queue.findById(req.params.id);
    if (!q) return res.status(404).json({ message: "Queue not found" });
    q.status = status;
    await q.save();
    res.json({ message: "Status updated", queue: q });
  } catch (e) { res.status(500).json({ message: e.message }); }
};
