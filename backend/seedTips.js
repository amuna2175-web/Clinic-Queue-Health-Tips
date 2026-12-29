require("dns").setServers(["8.8.8.8", "1.1.1.1"]);
require("dotenv").config();
const mongoose = require("mongoose");
const HealthTip = require("./models/HealthTip");

const tips = [
  ["Drink enough water", "Drink water regularly through the day, more when it is hot or you are active.", "Nutrition"],
  ["Eat fruits and vegetables", "Add fruits and vegetables of different colours to your daily meals.", "Nutrition"],
  ["Walk every day", "Adults should aim for at least 150 minutes of moderate activity a week, such as brisk walking.", "Exercise"],
  ["Sit less", "Stand up and stretch often when you study or work for a long time.", "Exercise"],
  ["Wash your hands", "Wash with soap and water for at least 20 seconds, especially before eating.", "Hygiene"],
  ["Brush your teeth", "Brush twice a day with fluoride toothpaste.", "Hygiene"]
];

(async () => {
  await mongoose.connect(process.env.MONGODB_URI);
  for (const [title, content, category] of tips) {
    await HealthTip.updateOne({ title }, { title, content, category }, { upsert: true });
  }
  console.log("Health tips saved");
  await mongoose.disconnect();
})().catch((e) => { console.log(e.message); process.exit(1); });
