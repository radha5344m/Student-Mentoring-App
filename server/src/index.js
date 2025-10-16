// Load environment variables first
const dotenv = require("dotenv");
dotenv.config(); // Make sure this is at the very top

// Core dependencies
const express = require("express");
const cors = require("cors");
const fs = require("fs");
const path = require("path");
const morgan = require("morgan");
const { Server } = require("socket.io");

// Socket & models
const socket = require("./socket/socket");
const Chat = require("./models/Chat");

// Middleware
const { rateLimiter } = require("./middlewares/rateLimiter");

// Mongoose config
require("./config/mongoose"); // process.env.MONGO_URI now works

// Initialize Express
const app = express();
const PORT = process.env.PORT || 5000;

// Middlewares
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.set("trust proxy", true);
app.set("view engine", "hbs");

// Logging
app.use(morgan("dev"));

// Serve public folder
const publicDirPath = path.join(__dirname, "../public");
app.use(express.static(publicDirPath));

// Routes
const adminRoutes = require("./routes/admin");
const mentorRoutes = require("./routes/mentor");
const studentRoutes = require("./routes/student");
const indexRoutes = require("./routes/index");
const postRoutes = require("./routes/post");
const chatRoutes = require("./routes/chat");
const messageRoutes = require("./routes/message");
const notificationRoutes = require("./routes/notification");
const meetingRoutes = require("./routes/meeting");

// Set routes
app.use("/", indexRoutes);
app.use("/admin", adminRoutes);
app.use("/mentor", mentorRoutes);
app.use("/student", studentRoutes);
app.use("/posts", postRoutes);
app.use("/chats", chatRoutes);
app.use("/messages", messageRoutes);
app.use("/notifications", notificationRoutes);
app.use("/meetings", meetingRoutes);

// Optional: 404 route
// app.get("*", (req, res) => res.render("notFound"));

// Start server
const server = app.listen(PORT, () => console.log(`Server running on port ${PORT}`));

// Socket.IO setup
const io = new Server(server, {
  pingTimeout: 60000,
  cors: {
    origin: "*",
  },
});

global.msgSocketMap = {};
global.notifySocketMap = {};

// Start socket connections
socket.start(io);

// Cron jobs
require("./crons/interaction.cron");
