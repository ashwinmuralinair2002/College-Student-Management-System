import mongoose, { Schema, type Document } from 'mongoose';
import type { AuditActor, AuditChanges, AuditTarget } from '../../../../domain/entities/AuditLog.js';
import { AuditAction, AuditTargetType } from '../../../../domain/enums/AuditEnums.js';
import { Role } from '../../../../domain/enums/UserEnums.js';

export interface AuditLogDocument extends Document {
  action: AuditAction;
  performedBy: AuditActor;
  target: AuditTarget;
  description: string;
  changes: AuditChanges;
  metadata: Record<string, unknown>;
  createdAt: Date;
}

const performedBySchema = new Schema<AuditActor>(
  {
    userId: { type: String, default: null },
    name: { type: String, required: true },
    role: { type: String, enum: Object.values(Role), required: true },
  },
  { _id: false },
);

const targetSchema = new Schema<AuditTarget>(
  {
    id: { type: String, required: true },
    type: { type: String, enum: Object.values(AuditTargetType), required: true },
    name: { type: String, required: true },
  },
  { _id: false },
);

const auditLogSchema = new Schema<AuditLogDocument>(
  {
    action: {
      type: String,
      enum: Object.values(AuditAction),
      required: true,
    },
    performedBy: {
      type: performedBySchema,
      required: true,
    },
    target: {
      type: targetSchema,
      required: true,
    },
    description: {
      type: String,
      required: true,
    },
    changes: {
      type: Schema.Types.Mixed,
      default: () => ({}),
    },
    metadata: {
      type: Schema.Types.Mixed,
      default: () => ({}),
    },
    createdAt: {
      type: Date,
      default: Date.now,
      immutable: true,
    },
  },
  {
    collection: 'audit_logs',
    timestamps: false,
    versionKey: false,
  },
);

auditLogSchema.index({ createdAt: -1 });
auditLogSchema.index({ action: 1, createdAt: -1 });
auditLogSchema.index({ 'performedBy.userId': 1, createdAt: -1 });
auditLogSchema.index({ 'target.id': 1, 'target.type': 1, createdAt: -1 });

export const AuditLogModel = mongoose.model<AuditLogDocument>('AuditLog', auditLogSchema);
