import { Schema, model, Document } from "mongoose";

export interface ISyncQueue extends Document {
  operation: "create" | "update" | "delete";
  taskId: string;
  taskData: object;
  status?: "pending" | "synced" | "failed";
}

const SyncQueueSchema = new Schema<ISyncQueue>(
  {
    operation: { type: String, required: true },
    taskId: { type: String, required: true },
    taskData: { type: Object, required: true },
    status: { type: String, default: "pending" },
  },
  { timestamps: true }
);

export const SyncQueue = model<ISyncQueue>("SyncQueue", SyncQueueSchema);
