import { Request, Response } from "express";
import { SyncQueue } from "../models/SyncQueue";
import { Task } from "../models/Task";

export class SyncController {
  // ✅ Get all pending sync items
  static async getPending(req: Request, res: Response) {
    try {
      const pending = await SyncQueue.find({ status: "pending" });
      res.json(pending);
    } catch (error) {
      console.error("❌ Error fetching pending sync items:", error);
      res.status(500).json({ error: "Failed to fetch sync queue" });
    }
  }
  static async processSync(req: Request, res: Response) {
    try {
      const pending = await SyncQueue.find({ status: "pending" });

      if (pending.length === 0)
        return res.json({ message: "No pending syncs found" });

      for (const item of pending) {
        try {
          if (!item.operation || !item.taskData) continue;

          switch (item.operation) {
            case "create": {
              const { _id, ...taskFields } = item.taskData;
              if (!taskFields.title) taskFields.title = "Untitled Task";
              await Task.create(taskFields);
              break;
            }
            case "update":
              if (item.taskId)
                await Task.findByIdAndUpdate(item.taskId, item.taskData);
              break;
            case "delete":
              if (item.taskId)
                await Task.findByIdAndUpdate(item.taskId, { is_deleted: true });
              break;
          }

          item.status = "synced";
          await item.save();
        } catch (innerErr) {
          console.warn("⚠️ Error syncing individual item:", innerErr);
        }
      }

      res.json({
        message: "✅ Sync processed successfully",
        count: pending.length,
      });
    } catch (error) {
      console.error("❌ Error during sync processing:", error);
      res.status(500).json({ error: "Failed to process sync" });
    }
  }

  // ✅ Clear all synced entries (for cleanup)
  static async clearSynced(req: Request, res: Response) {
    try {
      const result = await SyncQueue.deleteMany({ status: "synced" });
      res.json({
        message: "🧹 Cleared synced entries",
        deletedCount: result.deletedCount,
      });
    } catch (error) {
      console.error("❌ Error clearing synced items:", error);
      res.status(500).json({ error: "Failed to clear synced entries" });
    }
  }
}
