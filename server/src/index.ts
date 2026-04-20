import app from './app';
import connectDB from './db';

const startServer = async () => {
  try {
    console.log('Connecting to MongoDB...');
    await connectDB();
    console.log('MongoDB Connected');

    const PORT = process.env.PORT ? parseInt(process.env.PORT, 10) : 7000;
    app.listen(PORT, () => {
      console.log(`🚀 Server running on http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error('Failed to start server:', err);
    process.exit(1);
  }
};

startServer();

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