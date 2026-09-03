import { Schema, model, models } from 'mongoose'

const AuditLogSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User' },
    userName: { type: String, default: 'System' },
    action: {
      type: String,
      enum: ['CREATE', 'UPDATE', 'DELETE', 'LOGIN'],
      required: true,
    },
    resource: { type: String, required: true },
    resourceId: { type: String },
    details: { type: String },
  },
  { timestamps: true },
)

AuditLogSchema.index({ createdAt: -1 })
AuditLogSchema.index({ createdAt: 1 }, { expireAfterSeconds: 60 * 24 * 60 * 60 })

export const AuditLog = models.AuditLog || model('AuditLog', AuditLogSchema)

export async function cleanOldAuditLogs(days = 60) {
  try {
    const cutoffDate = new Date(Date.now() - days * 24 * 60 * 60 * 1000)
    const result = await AuditLog.deleteMany({ createdAt: { $lt: cutoffDate } })
    return result.deletedCount || 0
  } catch (err) {
    console.error('Failed to clean old audit logs:', err)
    return 0
  }
}

export async function logAudit({ userId, userName, action, resource, resourceId, details }) {
  try {
    const log = new AuditLog({
      userId,
      userName: userName || 'System',
      action,
      resource,
      resourceId: resourceId ? resourceId.toString() : undefined,
      details,
    })
    await log.save()
  } catch (err) {
    console.error('Failed to log audit entry:', err)
  }
}
