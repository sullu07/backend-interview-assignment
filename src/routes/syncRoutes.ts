import { Router } from "express";
import { SyncController } from "../controllers/syncController";

const router = Router();

// Get all pending sync tasks
router.get("/pending", SyncController.getPending);

// Process (sync) all pending tasks
router.post("/process", SyncController.processSync);

// Clear all synced entries
router.delete("/clear", SyncController.clearSynced);

export default router;
