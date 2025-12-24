import { supabase } from '../lib/supabase';

export type NotificationType = 'whatsapp' | 'sms' | 'email';

export interface NotificationPayload {
  queueCustomerId: string;
  type: NotificationType;
  recipient: string;
  message: string;
}

export const queueNotification = async (payload: NotificationPayload) => {
  try {
    const { data, error } = await supabase
      .from('notifications')
      .insert({
        queue_customer_id: payload.queueCustomerId,
        type: payload.type,
        recipient: payload.recipient,
        message: payload.message,
        status: 'pending',
      })
      .select()
      .single();

    if (error) throw error;
    return { data, error: null };
  } catch (error) {
    console.error('Error queuing notification:', error);
    return { data: null, error };
  }
};

export const sendWhatsAppNotification = async (
  phone: string,
  message: string,
  queueCustomerId: string
) => {
  const formattedPhone = phone.replace(/\D/g, '');

  await queueNotification({
    queueCustomerId,
    type: 'whatsapp',
    recipient: formattedPhone,
    message,
  });

  const whatsappUrl = `https://wa.me/${formattedPhone}?text=${encodeURIComponent(message)}`;
  window.open(whatsappUrl, '_blank');
};

export const generateWhatsAppJoinMessage = (
  customerName: string,
  queueName: string,
  position: number,
  estimatedWait: number
) => {
  return `Hello ${customerName}! 👋\n\nYou've joined the ${queueName} queue.\n\n📍 Position: ${position}\n⏱️ Estimated wait: ${estimatedWait} minutes\n\nWe'll notify you when it's almost your turn. Thank you for your patience!`;
};

export const generateWhatsAppNextMessage = (
  customerName: string,
  queueName: string,
  positionsAhead: number
) => {
  return `Hi ${customerName}! 🔔\n\nYou're getting close in the ${queueName} queue.\n\n📍 Only ${positionsAhead} ${positionsAhead === 1 ? 'person' : 'people'} ahead of you.\n\nPlease be ready!`;
};

export const generateWhatsAppReadyMessage = (
  customerName: string,
  queueName: string
) => {
  return `${customerName}, it's your turn! ✨\n\nPlease proceed to ${queueName} now.\n\nThank you for waiting!`;
};

export const sendPositionUpdateNotifications = async (
  customers: {
    id: string;
    name: string;
    phone: string | null;
    email: string | null;
    position: number;
    whatsappOptIn: boolean;
    smsOptIn: boolean;
    emailOptIn: boolean;
  }[],
  queueName: string,
  settings: {
    whatsappEnabled: boolean;
    smsEnabled: boolean;
    emailEnabled: boolean;
    notifyOnNext: boolean;
    notifyOnReady: boolean;
  }
) => {
  for (const customer of customers) {
    if (!customer.phone && !customer.email) continue;

    if (customer.position === 1 && settings.notifyOnReady) {
      const message = generateWhatsAppReadyMessage(customer.name, queueName);

      if (settings.whatsappEnabled && customer.whatsappOptIn && customer.phone) {
        await queueNotification({
          queueCustomerId: customer.id,
          type: 'whatsapp',
          recipient: customer.phone,
          message,
        });
      }

      if (settings.smsEnabled && customer.smsOptIn && customer.phone) {
        await queueNotification({
          queueCustomerId: customer.id,
          type: 'sms',
          recipient: customer.phone,
          message,
        });
      }

      if (settings.emailEnabled && customer.emailOptIn && customer.email) {
        await queueNotification({
          queueCustomerId: customer.id,
          type: 'email',
          recipient: customer.email,
          message,
        });
      }
    } else if (customer.position <= 3 && customer.position > 1 && settings.notifyOnNext) {
      const message = generateWhatsAppNextMessage(customer.name, queueName, customer.position - 1);

      if (settings.whatsappEnabled && customer.whatsappOptIn && customer.phone) {
        await queueNotification({
          queueCustomerId: customer.id,
          type: 'whatsapp',
          recipient: customer.phone,
          message,
        });
      }
    }
  }
};
