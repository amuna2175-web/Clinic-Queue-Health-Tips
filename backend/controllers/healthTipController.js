const Tip = require("../models/HealthTip");
const fail = (res, e) =>
  res.status(["ValidationError", "CastError"].includes(e.name) ? 400 : 500).json({ message: e.message });
const pick = ({ title, content, category }) => ({ title, content, category });

exports.list = async (req, res) => {
  try {
    const { search, category } = req.query;
    const filter = {};
    if (category) filter.category = String(category);
    if (search) {
      const safe = String(search).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      filter.$or = [{ title: new RegExp(safe, "i") }, { content: new RegExp(safe, "i") }];
    }
    const tips = await Tip.find(filter).sort({ createdAt: -1 });
    // Daily tip: maalin kasta mid kale
    const all = await Tip.find().sort({ createdAt: 1 });
    const daily = all.length ? all[Math.floor(Date.now() / 86400000) % all.length] : null;
    res.json({ isAdmin: req.user.role === "Admin", daily, tips });
  } catch (e) { fail(res, e); }
};

exports.create = async (req, res) => {
  try { res.status(201).json(await Tip.create(pick(req.body || {}))); }
  catch (e) { fail(res, e); }
};

exports.update = async (req, res) => {
  try {
    const tip = await Tip.findByIdAndUpdate(req.params.id, pick(req.body || {}),
      { returnDocument: "after", runValidators: true });
    if (!tip) return res.status(404).json({ message: "Tip not found" });
    res.json(tip);
  } catch (e) { fail(res, e); }
};

exports.remove = async (req, res) => {
  try {
    const tip = await Tip.findByIdAndDelete(req.params.id);
    if (!tip) return res.status(404).json({ message: "Tip not found" });
    res.json({ message: "Tip deleted" });
  } catch (e) { fail(res, e); }
};
