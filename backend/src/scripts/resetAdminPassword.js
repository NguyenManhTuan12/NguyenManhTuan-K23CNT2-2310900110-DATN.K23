const path = require("path");
require("dotenv").config({ path: path.resolve(__dirname, "../../.env") });
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const User = require("../models/user.model");

async function main() {
  const uri = process.env.MONGODB_URI || process.env.MONGO_URI;
  if (!uri) {
    throw new Error("Thiếu MONGODB_URI hoặc MONGO_URI trong .env");
  }

  await mongoose.connect(uri);
  const passwordHash = await bcrypt.hash("manhtuan2011", 12);
  const res = await User.updateOne(
    { email: "nguyenmanhtuantuan58@gmail.com" },
    { $set: { password: passwordHash, isActive: true, isEmailVerified: true } }
  );
  console.log(res);
  await mongoose.disconnect();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
