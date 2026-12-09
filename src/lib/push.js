export const VAPID_PUBLIC_KEY =
  'BIyAQQTHVKgaqRKo720G6vlwZ_KdyFKONXc7QrRs9QHXtFF_sG1XdJyS6-o4oVlc2Ck3IMlGFSLq5P8rWpRt1jA';

const urlBase64ToUint8Array = (base64String) => {
  const padding = '='.repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');
  const rawData = window.atob(base64);
  const outputArray = new Uint8Array(rawData.length);
  for (let i = 0; i < rawData.length; i += 1) {
    outputArray[i] = rawData.charCodeAt(i);
  }
  return outputArray;
};

export const normalizePhoneForPush = (raw = '') => {
  const digits = String(raw).replace(/\D+/g, '');
  if (!digits) return '';
  if (digits.startsWith('0')) return `62${digits.slice(1)}`;
  if (digits.startsWith('8')) return `62${digits}`;
  return digits;
};

export const getPushPermission = () => {
  if (
    typeof window === 'undefined' ||
    !('Notification' in window) ||
    !('serviceWorker' in navigator) ||
    !('PushManager' in window)
  ) {
    return 'unsupported';
  }
  return Notification.permission;
};

export const subscribeToWebPush = async ({
  supabase,
  userId,
  role,
  phone = '',
  requestPermission = true
}) => {
  if (!supabase || !userId) return { ok: false, reason: 'no-session' };
  const support = getPushPermission();
  if (support === 'unsupported') {
    return { ok: false, reason: 'unsupported' };
  }

  let permission = Notification.permission;
  if (permission === 'default' && requestPermission) {
    permission = await Notification.requestPermission();
  }
  if (permission !== 'granted') {
    return { ok: false, reason: permission };
  }

  const registration = await navigator.serviceWorker.ready;
  let subscription = await registration.pushManager.getSubscription();
  if (!subscription) {
    subscription = await registration.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: urlBase64ToUint8Array(VAPID_PUBLIC_KEY)
    });
  }

  const subJson = subscription.toJSON();
  const endpoint = subJson?.endpoint;
  const p256dh = subJson?.keys?.p256dh;
  const auth = subJson?.keys?.auth;
  if (!endpoint || !p256dh || !auth) {
    return { ok: false, reason: 'invalid-subscription' };
  }

  const { error } = await supabase.from('push_subscriptions').upsert(
    {
      user_id: userId,
      role,
      phone: role === 'driver' ? normalizePhoneForPush(phone) : null,
      endpoint,
      p256dh,
      auth,
      updated_at: new Date().toISOString()
    },
    { onConflict: 'endpoint' }
  );

  if (error) return { ok: false, reason: error.message };
  return { ok: true, permission };
};

export const sendWebPushNotification = async ({
  supabase,
  targetRole,
  targetPhone = '',
  targetPlate = '',
  title,
  message
}) => {
  if (!supabase) return;
  try {
    await supabase.functions.invoke('send-push', {
      body: {
        targetRole,
        targetPhone,
        targetPlate,
        title,
        message,
        url: '/'
      }
    });
  } catch {
    // Non-blocking background push
  }
};
