import { supabase } from '../lib/supabase';

export interface AuditLogEntry {
  businessId: string;
  action: string;
  resourceType: string;
  resourceId?: string;
  changes?: Record<string, unknown>;
}

export const logAudit = async (entry: AuditLogEntry) => {
  try {
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) return;

    const { error } = await supabase
      .from('audit_logs')
      .insert({
        business_id: entry.businessId,
        user_id: user.id,
        action: entry.action,
        resource_type: entry.resourceType,
        resource_id: entry.resourceId,
        changes: entry.changes || {},
      });

    if (error) {
      console.error('Failed to log audit entry:', error);
    }
  } catch (error) {
    console.error('Error in audit logging:', error);
  }
};

export const logQueueCreated = (businessId: string, queueId: string, queueName: string) => {
  return logAudit({
    businessId,
    action: 'create',
    resourceType: 'queue',
    resourceId: queueId,
    changes: { name: queueName },
  });
};

export const logQueueUpdated = (
  businessId: string,
  queueId: string,
  oldData: Record<string, unknown>,
  newData: Record<string, unknown>
) => {
  return logAudit({
    businessId,
    action: 'update',
    resourceType: 'queue',
    resourceId: queueId,
    changes: { old: oldData, new: newData },
  });
};

export const logQueueDeleted = (businessId: string, queueId: string, queueName: string) => {
  return logAudit({
    businessId,
    action: 'delete',
    resourceType: 'queue',
    resourceId: queueId,
    changes: { name: queueName },
  });
};

export const logCustomerAdded = (
  businessId: string,
  customerId: string,
  customerName: string,
  queueId: string
) => {
  return logAudit({
    businessId,
    action: 'create',
    resourceType: 'customer',
    resourceId: customerId,
    changes: { name: customerName, queueId },
  });
};

export const logCustomerStatusChanged = (
  businessId: string,
  customerId: string,
  oldStatus: string,
  newStatus: string
) => {
  return logAudit({
    businessId,
    action: 'update',
    resourceType: 'customer',
    resourceId: customerId,
    changes: { status: { old: oldStatus, new: newStatus } },
  });
};

export const logCustomerRemoved = (
  businessId: string,
  customerId: string,
  customerName: string
) => {
  return logAudit({
    businessId,
    action: 'delete',
    resourceType: 'customer',
    resourceId: customerId,
    changes: { name: customerName },
  });
};
