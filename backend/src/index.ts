import dotenv from "dotenv";
dotenv.config();

import express, { Request, Response } from "express";
import cors from "cors";
import mongoose from "mongoose";
import connectDB from "./db";

// ---- Routes ----
import authRoutes from "./routes/auth";
import hotelAuthRoutes from "./routes/hotelAuth";
import customerRoutes from "./routes/customer";
import feedbackRoutes from "./routes/feedback";
import hotelRoutes from "./routes/hotel";
import billRoutes from "./routes/bill";
import reportsRoutes from "./routes/reports";
import menuRoutes from "./routes/menu";

console.log("INDEX FILE LOADED");

const app = express();

// ---- Middleware ----
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ---- Routes ----
app.use("/api/auth", authRoutes);
app.use("/api/hotelAuth", hotelAuthRoutes);
app.use("/api/customer", customerRoutes);
app.use("/api/feedback", feedbackRoutes);
app.use("/api/hotels", hotelRoutes);
app.use("/api/bill", billRoutes);
app.use("/api/reports", reportsRoutes);
app.use("/api/menu", menuRoutes);

// ---- Health Check ----
app.get("/api/health", (req: Request, res: Response) => {
  res.json({
    status: "Server Running",
    database: mongoose.connection.readyState === 1 ? "Connected" : "Disconnected",
    dbName: mongoose.connection.name,
    timestamp: new Date().toISOString(),
  });
});

// ---- Root Route ----
app.get("/", (req: Request, res: Response) => {
  res.json({ message: "Welcome to PointzNest API. The server is successfully running." });
});

// ---- 404 ----
app.use((req, res) => {
  res.status(404).json({ error: "Route not found" });
});

// ---- Error Handling ----
process.on("uncaughtException", (err) => {
  console.error("UNCAUGHT EXCEPTION:", err);
  process.exit(1);
});

process.on("unhandledRejection", (reason) => {
  console.error("UNHANDLED REJECTION:", reason);
  process.exit(1);
});

// ---- Start Server ----
const startServer = async () => {
  try {
    console.log("Connecting to MongoDB...");
    await connectDB();
    console.log("MongoDB Connected");

    // ---- Dynamic Port Handling ----
    const DEFAULT_PORT = process.env.PORT ? parseInt(process.env.PORT) : 7000;
    let PORT = DEFAULT_PORT;

    // Check if port is free, otherwise increment until free
    const net = await import("net");
    const isPortFree = (port: number) =>
      new Promise<boolean>((resolve) => {
        const tester = net.createServer()
          .once("error", () => resolve(false))
          .once("listening", () =>
            tester.once("close", () => resolve(true)).close()
          )
          .listen(port);
      });

    while (!(await isPortFree(PORT))) {
      console.warn(`Port ${PORT} is in use. Trying next port...`);
      PORT++;
    }

    app.listen(PORT, () => {
      console.log(`🚀 Server running on http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error("Failed to start server:", err);
    process.exit(1);
  }
};

startServer();