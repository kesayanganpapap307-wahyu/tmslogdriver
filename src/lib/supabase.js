import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;

export const SHIPMENT_PROOFS_BUCKET = 'shipment-proofs';
export const MAX_SHIPMENT_PROOF_SIZE = 15 * 1024 * 1024;

export const supabaseConfigured = Boolean(supabaseUrl && supabaseKey);
export const supabase = supabaseConfigured
  ? createClient(supabaseUrl, supabaseKey, {
      auth: {
        storageKey: 'epi-driver-auth-token',
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true
      }
    })
  : null;

export const mapShipmentFromDb = (shipment) => ({
  id: shipment.id,
  orderCode: shipment.order_code,
  customer: shipment.customer,
  plateNumber: shipment.plate_number,
  driverName: shipment.driver_name,
  driverPhone: shipment.driver_phone,
  routeId: shipment.route_id,
  destination: shipment.destination,
  cargo: shipment.cargo,
  ratePerKg: Number(shipment.rate_per_kg || 0),
  stage: Number(shipment.stage || 1),
  scheduleDate: shipment.schedule_date,
  ujSolar: Number(shipment.uj_solar || 0),
  ujSupir: Number(shipment.uj_supir || 0),
  ujStatus: shipment.uj_status,
  taraWeight: shipment.tara_weight,
  brutoWeight: shipment.bruto_weight,
  nettoMuat: shipment.netto_muat,
  sjNumber: shipment.sj_number,
  loadDate: shipment.load_date,
  originPhoto: shipment.origin_photo,
  nettoBongkar: shipment.netto_bongkar,
  unloadDate: shipment.unload_date,
  unloadPhoto: shipment.unload_photo,
  incident: shipment.incident || null
});

const shipmentColumns = {
  orderCode: 'order_code',
  customer: 'customer',
  plateNumber: 'plate_number',
  driverName: 'driver_name',
  driverPhone: 'driver_phone',
  routeId: 'route_id',
  destination: 'destination',
  cargo: 'cargo',
  ratePerKg: 'rate_per_kg',
  stage: 'stage',
  scheduleDate: 'schedule_date',
  ujSolar: 'uj_solar',
  ujSupir: 'uj_supir',
  ujStatus: 'uj_status',
  taraWeight: 'tara_weight',
  brutoWeight: 'bruto_weight',
  nettoMuat: 'netto_muat',
  sjNumber: 'sj_number',
  loadDate: 'load_date',
  originPhoto: 'origin_photo',
  nettoBongkar: 'netto_bongkar',
  unloadDate: 'unload_date',
  unloadPhoto: 'unload_photo',
  incident: 'incident'
};

export const mapShipmentPatchToDb = (patch) => ({
  ...Object.fromEntries(
    Object.entries(patch)
      .filter(([field]) => shipmentColumns[field])
      .map(([field, value]) => [shipmentColumns[field], value])
  ),
  updated_at: new Date().toISOString()
});

export const mapNotificationFromDb = (notification) => ({
  id: notification.id,
  targetRole: notification.target_role,
  targetPlate: notification.target_plate,
  targetLabel: notification.target_label,
  title: notification.title,
  message: notification.message,
  timestamp: notification.timestamp_label,
  category: notification.category || 'INFO',
  read: Boolean(notification.read)
});

export const mapNotificationToDb = (notification) => ({
  id: notification.id,
  target_role: notification.targetRole,
  target_plate: notification.targetPlate ?? null,
  target_label: notification.targetLabel,
  title: notification.title,
  message: notification.message,
  timestamp_label: notification.timestamp,
  category: notification.category || 'INFO',
  read: Boolean(notification.read)
});

export const uploadShipmentProof = async ({ file, driverProfileId, shipmentId, kind }) => {
  if (!supabase) throw new Error('Supabase belum dikonfigurasi.');
  if (!file || !file.type?.startsWith('image/')) {
    throw new Error('Pilih file gambar yang valid untuk bukti foto.');
  }
  if (file.size > MAX_SHIPMENT_PROOF_SIZE) {
    throw new Error('Ukuran foto maksimal 15 MB.');
  }

  const safeName = file.name.replace(/[^a-zA-Z0-9._-]+/g, '-').slice(-100) || 'photo';
  const uniquePart = globalThis.crypto?.randomUUID?.() || `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
  const path = `${driverProfileId}/${shipmentId}/${kind}-${uniquePart}-${safeName}`;
  const { data, error } = await supabase.storage
    .from(SHIPMENT_PROOFS_BUCKET)
    .upload(path, file, {
      cacheControl: '3600',
      contentType: file.type,
      upsert: false
    });

  if (error) throw error;
  return data.path;
};
