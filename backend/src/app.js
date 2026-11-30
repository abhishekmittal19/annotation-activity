const express = require("express");
const cors = require("cors");
const cookieParser = require("cookie-parser");


const authRoutes = require("./routes/auth.routes");
const taskRoutes = require("./routes/task.routes");
const notificationRoutes = require("./routes/notification.routes");
const userRoutes = require("./routes/user.routes");
const analyticsRoutes = require("./routes/analytics.routes");
const annotationRoutes = require("./routes/annotation.routes");
const projectRoutes = require("./routes/project.routes");
const datasetRoutes = require("./routes/dataset.routes");

const app = express();

// Middlewares
app.use(
  cors({
    origin: process.env.CLIENT_URL,
    credentials: true,
  }),
);

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use(cookieParser());

// Routes
app.use("/api/auth", authRoutes);
app.use("/api/tasks", taskRoutes);
app.use("/api/notifications", notificationRoutes);
app.use("/api/users", userRoutes);
app.use("/api/analytics", analyticsRoutes);
app.use("/api", annotationRoutes);
app.use("/api/projects", projectRoutes);
app.use("/api/datasets", datasetRoutes);
// Health check
app.get("/", (req, res) => {
  res.status(200).json({
    message: "Annotation Activity Platform API is running",
  });
});

module.exports = app;
