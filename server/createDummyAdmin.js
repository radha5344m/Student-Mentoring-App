const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const Admin = require("./src/models/Admin");

mongoose.connect("mongodb://localhost:27017/student_mentoring_dummy", {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
.then(async () => {
  console.log("Connected to dummy DB");

  const email = "dummyadmin@example.com";
  const password = "dummy123";

  const existing = await Admin.findOne({ email });
  if (existing) {
    console.log("Dummy admin already exists!");
    return process.exit();
  }

  const hashedPassword = await bcrypt.hash(password, 10);
  const admin = new Admin({
    firstname: "Dummy",
    lastname: "Admin",
    email,
    password: hashedPassword,
  });

  await admin.save();
  console.log(`Dummy admin created! Email: ${email} | Password: ${password}`);
  process.exit();
})
.catch(console.error);
