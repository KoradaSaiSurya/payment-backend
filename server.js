const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const bodyParser = require("body-parser");
const paymentsRoute = require("./routes/payments");
require("dotenv").config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(bodyParser.json());

// routes
app.use("/api/payments", paymentsRoute);

// health
app.get("/", (req, res) => res.send("Payment backend running 🚀"));

// connect mongodb
const MONGO =
  process.env.MONGO_URI ||
  "mongodb+srv://suryakorada92_db_user:surya2003@cluster0.eyyjcct.mongodb.net/paymentDB?retryWrites=true&w=majority&appName=Cluster0";

mongoose
  .connect(MONGO, { useNewUrlParser: true, useUnifiedTopology: true })
  .then(() => {
    console.log("✅ MongoDB connected");
    app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));
  })
  .catch((err) => {
    console.error("❌ MongoDB connection error", err);
  });
