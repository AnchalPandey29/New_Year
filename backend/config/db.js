const mongoose = require("mongoose");

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URL || "mongodb://127.0.0.1:27017/chatapp", {
        serverSelectionTimeoutMS: 5000
    });
    console.log("MongoDB Connected");
  } catch (err) {
    console.error("MongoDB Error:", err.message);
    // process.exit(1);
    console.log("Continuing without database connection for verification purposes.");
  }
};

module.exports = connectDB;
