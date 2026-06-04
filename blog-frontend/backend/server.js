const express = require("express");
const cors = require("cors");
const sequelize = require("./config/db");

require("./models/associations");

const authRoutes = require("./routes/auth");
const blogRoutes = require("./routes/blogs");
const commentRoutes = require("./routes/comments");

const app = express();

app.use(cors({
  origin: "http://localhost:5173",
  credentials: true
}));

app.use(express.json());

app.use("/api/auth", authRoutes);
app.use("/api/blogs", blogRoutes);
app.use("/api/comments", commentRoutes);

(async () => {
  try {
    await sequelize.authenticate();
    console.log("DB Connected");

    await sequelize.sync();

    console.log("Tables ready");

    app.listen(5000, () => {
      console.log("Server running on port 5000");
    });

  } catch (err) {
    console.error("DB Error:", err);
  }
})();