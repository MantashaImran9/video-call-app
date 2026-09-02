const express = require("express");
const cors = require("cors");
const http = require("http");
const { Server } = require("socket.io");

require("dotenv").config();

const app = express();

app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:5173",
    methods: ["GET", "POST"],
  })
);

app.use(express.json());

const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: process.env.CLIENT_URL || "http://localhost:5173",
    methods: ["GET", "POST"],
  },
});

app.get("/", (req, res) => {
  res.json({
    message: "Video Call Server is running",
  });
});

/*
|--------------------------------------------------------------------------
| SOCKET.IO SIGNALING
|--------------------------------------------------------------------------
*/

io.on("connection", (socket) => {
  console.log("User connected:", socket.id);

  // User joins a room
  socket.on("join-room", (roomId) => {
    const room = io.sockets.adapter.rooms.get(roomId);
    const numClients = room ? room.size : 0;

    if (numClients >= 2) {
      socket.emit("room-full");
      return;
    }

    socket.join(roomId);
    console.log(`User ${socket.id} joined room ${roomId}`);

    socket.to(roomId).emit("user-joined", {
      socketId: socket.id,
    });
  });

  // WebRTC Offer
  socket.on("offer", ({ roomId, offer }) => {
    socket.to(roomId).emit("offer", {
      offer,
      senderId: socket.id,
    });
  });

  // WebRTC Answer
  socket.on("answer", ({ roomId, answer }) => {
    socket.to(roomId).emit("answer", {
      answer,
      senderId: socket.id,
    });
  });

  // ICE Candidate
  socket.on("ice-candidate", ({ roomId, candidate }) => {
    socket.to(roomId).emit("ice-candidate", {
      candidate,
      senderId: socket.id,
    });
  });

  // User explicitly leaves the room (clicked "Leave Call")
  socket.on("leave-room", (roomId) => {
    socket.to(roomId).emit("user-left", {
      socketId: socket.id,
    });
    socket.leave(roomId);
    console.log(`User ${socket.id} left room ${roomId}`);
  });

  // Fires while the socket is still in its rooms (unlike "disconnect",
  // where rooms have already been cleared) — lets us notify the other peer
  // when a tab is closed/crashes without an explicit "leave-room" event.
  socket.on("disconnecting", () => {
    socket.rooms.forEach((roomId) => {
      if (roomId !== socket.id) {
        socket.to(roomId).emit("user-left", {
          socketId: socket.id,
        });
      }
    });
  });

  // User disconnects
  socket.on("disconnect", () => {
    console.log("User disconnected:", socket.id);
  });
});

const PORT = process.env.PORT || 5000;

server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});