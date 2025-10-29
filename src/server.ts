import express from "express";
import dotenv from "dotenv";
import { connectDB } from "./db/connection";
import taskRoutes from "./routes/taskRoutes";
import syncRoutes from "./routes/syncRoutes";
import cors from "cors";

dotenv.config();

const app = express();
app.use(express.json());
app.use(cors());
// Connect DB (await not required here - it logs)
connectDB();

// Register routes
app.use("/api/tasks", taskRoutes);
app.use("/api/sync", syncRoutes);

// Fallback health
app.get("/", (_req, res) => res.send("OK"));

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
export default app;