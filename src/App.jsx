import React, { useState, useMemo, useEffect, useRef } from 'react';
import {
  mapNotificationFromDb,
  mapNotificationToDb,
  mapShipmentFromDb,
  mapShipmentPatchToDb,
  SHIPMENT_PROOFS_BUCKET,
  supabase,
  supabaseConfigured,
  uploadShipmentProof
} from './lib/supabase.js';
import {
  getPushPermission,
  subscribeToWebPush,
  sendWebPushNotification
} from './lib/push.js';

// ============================================================================
// KOMPONEN IKON SVG MANDIRI (Mencegah error import eksternal / layar putih)
// ============================================================================
const Icon = ({ name, className = 'w-4 h-4' }) => {
  const props = {
    className,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 2,
    strokeLinecap: 'round',
    strokeLinejoin: 'round'
  };

  switch (name) {
    case 'truck':
      return (
        <svg {...props}>
          <path d="M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2" />
          <path d="M15 18H9" />
          <path d="M19 18h2a1 1 0 0 0 1-1v-3.65a1 1 0 0 0-.22-.624l-3.48-4.35A1 1 0 0 0 17.52 8H14" />
          <circle cx="17" cy="18" r="2" />
          <circle cx="7" cy="18" r="2" />
        </svg>
      );
    case 'smartphone':
      return (
        <svg {...props}>
          <rect width="14" height="20" x="5" y="2" rx="2" ry="2" />
          <path d="M12 18h.01" />
        </svg>
      );
    case 'building':
      return (
        <svg {...props}>
          <path d="M6 22V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v18Z" />
          <path d="M6 12H4a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h2" />
          <path d="M18 9h2a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-2" />
          <path d="M10 6h4" />
          <path d="M10 10h4" />
          <path d="M10 14h4" />
          <path d="M10 18h4" />
        </svg>
      );
    case 'bell':
      return (
        <svg {...props}>
          <path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" />
          <path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" />
        </svg>
      );
    case 'wallet':
      return (
        <svg {...props}>
          <path d="M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1" />
          <path d="M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4" />
        </svg>
      );
    case 'scale':
      return (
        <svg {...props}>
          <path d="m16 16 3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1Z" />
          <path d="m2 16 3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1Z" />
          <path d="M7 21h10" />
          <path d="M12 3v18" />
          <path d="M3 7h2c2 0 5-1 7-2 2 1 5 2 7 2h2" />
        </svg>
      );
    case 'receipt':
      return (
        <svg {...props}>
          <path d="M4 2v20l2-1 2 1 2-1 2 1 2-1 2 1 2-1 2 1V2l-2 1-2-1-2 1-2-1-2 1-2-1-2 1Z" />
          <path d="M16 8h-6a2 2 0 1 0 0 4h4a2 2 0 1 1 0 4H8" />
          <path d="M12 17.5v-11" />
        </svg>
      );
    case 'alert':
      return (
        <svg {...props}>
          <path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z" />
          <path d="M12 9v4" />
          <path d="M12 17h.01" />
        </svg>
      );
    case 'check':
      return (
        <svg {...props}>
          <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
          <path d="m9 11 3 3L22 4" />
        </svg>
      );
    case 'clock':
      return (
        <svg {...props}>
          <circle cx="12" cy="12" r="10" />
          <polyline points="12 6 12 12 16 14" />
        </svg>
      );
    case 'camera':
      return (
        <svg {...props}>
          <path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z" />
          <circle cx="12" cy="13" r="3" />
        </svg>
      );
    case 'send':
      return (
        <svg {...props}>
          <path d="m22 2-7 20-4-9-9-4Z" />
          <path d="M22 2 11 13" />
        </svg>
      );
    case 'arrowRight':
      return (
        <svg {...props}>
          <path d="M5 12h14" />
          <path d="m12 5 7 7-7 7" />
        </svg>
      );
    case 'plus':
      return (
        <svg {...props}>
          <circle cx="12" cy="12" r="10" />
          <path d="M8 12h8" />
          <path d="M12 8v8" />
        </svg>
      );
    case 'x':
      return (
        <svg {...props}>
          <path d="M18 6 6 18" />
          <path d="m6 6 12 12" />
        </svg>
      );
    case 'printer':
      return (
        <svg {...props}>
          <path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" />
          <path d="M6 9V3a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v6" />
          <rect x="6" y="14" width="12" height="8" rx="1" />
        </svg>
      );
    case 'eye':
      return (
        <svg {...props}>
          <path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0" />
          <circle cx="12" cy="12" r="3" />
        </svg>
      );
    case 'lock':
      return (
        <svg {...props}>
          <rect x="3" y="11" width="18" height="11" rx="2" />
          <path d="M7 11V7a5 5 0 0 1 10 0v4" />
        </svg>
      );
    case 'logout':
      return (
        <svg {...props}>
          <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
          <path d="m16 17 5-5-5-5" />
          <path d="M21 12H9" />
        </svg>
      );
    case 'wrench':
      return (
        <svg {...props}>
          <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z" />
        </svg>
      );
    case 'shield':
      return (
        <svg {...props}>
          <path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z" />
          <path d="m9 12 2 2 4-4" />
        </svg>
      );
    case 'history':
      return (
        <svg {...props}>
          <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
          <path d="M3 3v5h5" />
          <path d="M12 7v5l4 2" />
        </svg>
      );
    case 'clipboard':
      return (
        <svg {...props}>
          <rect width="8" height="4" x="8" y="2" rx="1" ry="1" />
          <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2" />
          <path d="m9 14 2 2 4-4" />
        </svg>
      );
    default:
      return null;
  }
};

const formatRupiah = (val) => 'Rp ' + Number(val || 0).toLocaleString('id-ID');
const formatNumber = (val) => Number(val || 0).toLocaleString('id-ID');
const toE164IndonesianPhone = (value) => {
  const digits = value.replace(/[^0-9]/g, '');
  if (digits.startsWith('0')) return `+62${digits.slice(1)}`;
  if (digits.startsWith('62')) return `+${digits}`;
  if (digits.startsWith('8')) return `+62${digits}`;
  return `+${digits}`;
};
const normalizePhoneForMatch = (value) => {
  const digits = String(value || '').replace(/[^0-9]/g, '');
  return digits.startsWith('62') ? `0${digits.slice(2)}` : digits;
};
const driverFromAuthUser = (user) => {
  const metadata = user?.app_metadata || {};
  if (metadata.role !== 'driver' || !metadata.driver_profile_id) return null;
  const phone = metadata.phone || user.phone || '';
  return {
    id: metadata.driver_profile_id,
    authUserId: user.id,
    name: metadata.driver_name || 'Supir',
    phone,
    plate: ''
  };
};

// ============================================================================
// KOMPONEN UTAMA APLIKASI
// ============================================================================
export default function App() {
  const [authenticatedDriver, setAuthenticatedDriver] = useState(null);
  const [authLoading, setAuthLoading] = useState(supabaseConfigured);
  const [selectedDriverPlate, setSelectedDriverPlate] = useState('');
  const [loginPhone, setLoginPhone] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [showLoginPassword, setShowLoginPassword] = useState(false);
  const [loginLoading, setLoginLoading] = useState(false);
  const [loginError, setLoginError] = useState('');
  const [driverTab, setDriverTab] = useState('tugas'); // 'tugas' | 'riwayat'

  // Data Transaksi Armada
  const [shipments, setShipments] = useState([]);
  const [shipmentsLoading, setShipmentsLoading] = useState(false);
  const [shipmentsError, setShipmentsError] = useState('');

  // Form inline untuk Mode Supir (keyed by shipment.id)
  const [driverForms, setDriverForms] = useState({});

  // Push Notification Banner (Lockscreen / Heads-Up PWA) & Log Real-Time
  const [pushBannerEnabled, setPushBannerEnabled] = useState(true);
  const [activePushBanner, setActivePushBanner] = useState(null);
  const [showNotificationLog, setShowNotificationLog] = useState(false);
  const [notificationLogs, setNotificationLogs] = useState([]);
  const driverPlatesRef = useRef(new Set());

  // Toast kecil bawah
  const [toast, setToast] = useState(null);

  // PWA Install Prompt & Web Push Permission
  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [isStandalone, setIsStandalone] = useState(false);
  const [pushPermission, setPushPermission] = useState(() => getPushPermission());

  useEffect(() => {
    if (!supabase) return undefined;

    let isMounted = true;
    const loadDriverProfile = async (user) => {
      if (!user) {
        if (isMounted) {
          setAuthenticatedDriver(null);
          setSelectedDriverPlate('');
          setShipments([]);
        }
        return;
      }

      const driver = driverFromAuthUser(user);
      if (!driver) {
        if (isMounted) {
          setLoginError('Akun ini bukan akun driver yang dibuat oleh aplikasi admin.');
          setAuthenticatedDriver(null);
          setSelectedDriverPlate('');
          setShipments([]);
        }
        await supabase.auth.signOut();
        return;
      }

      if (!isMounted) return;
      setAuthenticatedDriver(driver);
      setSelectedDriverPlate(driver.plate);
    };

    supabase.auth.getSession()
      .then(async ({ data, error }) => {
        if (error && isMounted) {
          setLoginError('Sesi Supabase tidak dapat diperiksa. Silakan coba masuk kembali.');
        }
        await loadDriverProfile(data?.session?.user);
      })
      .catch(() => {
        if (isMounted) {
          setLoginError('Supabase tidak dapat dijangkau. Periksa koneksi lalu coba lagi.');
        }
      })
      .finally(() => {
        if (isMounted) setAuthLoading(false);
      });

    const { data: authListener } = supabase.auth.onAuthStateChange((event) => {
      if (event === 'SIGNED_OUT' && isMounted) {
        setAuthenticatedDriver(null);
        setSelectedDriverPlate('');
        setShipments([]);
        setShipmentsError('');
        setShipmentsLoading(false);
        setAuthLoading(false);
      }
    });

    return () => {
      isMounted = false;
      authListener.subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (!supabase || !authenticatedDriver) return undefined;

    if (getPushPermission() === 'granted' && authenticatedDriver.authUserId) {
      subscribeToWebPush({
        supabase,
        userId: authenticatedDriver.authUserId,
        role: 'driver',
        phone: authenticatedDriver.phone,
        requestPermission: false
      }).then((res) => {
        if (res?.ok) setPushPermission('granted');
      });
    }

    let active = true;
    const matchesDriver = (row) =>
      normalizePhoneForMatch(row?.driver_phone) ===
      normalizePhoneForMatch(authenticatedDriver.phone);

    const loadShipments = async () => {
      setShipmentsLoading(true);
      setShipmentsError('');
      const { data, error } = await supabase.rpc('get_driver_shipments');
      if (!active) return;
      if (error) {
        setShipments([]);
        setShipmentsError(
          'Tugas belum dapat dimuat dari Supabase. Pastikan kebijakan akses driver sudah dipasang.'
        );
      } else {
        const rows = (data || []).map(mapShipmentFromDb);
        driverPlatesRef.current = new Set(
          rows.map((r) => r.plateNumber).filter(Boolean)
        );
        setShipments(rows);
        setSelectedDriverPlate(rows[0]?.plateNumber || '');

        const { data: notifData } = await supabase
          .from('notifications')
          .select('*')
          .eq('target_role', 'driver')
          .order('created_at', { ascending: false })
          .limit(50);

        if (active && notifData) {
          const filteredNotifs = notifData
            .map(mapNotificationFromDb)
            .filter(
              (n) =>
                !n.targetPlate || driverPlatesRef.current.has(n.targetPlate)
            );
          setNotificationLogs(filteredNotifs);
        }
      }
      setShipmentsLoading(false);
    };

    loadShipments().catch(() => {
      if (active) {
        setShipmentsLoading(false);
        setShipmentsError('Koneksi ke data tugas Supabase gagal. Coba muat ulang aplikasi.');
      }
    });

    const channel = supabase
      .channel(`driver-shipments-${authenticatedDriver.id}`)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'shipments' }, (payload) => {
        if (payload.eventType === 'DELETE') {
          setShipments((current) => current.filter((row) => row.id !== payload.old.id));
          return;
        }
        if (!matchesDriver(payload.new)) return;
        const row = mapShipmentFromDb(payload.new);
        if (row.plateNumber) driverPlatesRef.current.add(row.plateNumber);
        setShipments((current) => {
          const exists = current.some((item) => item.id === row.id);
          if (payload.eventType === 'INSERT') {
            return exists ? current : [row, ...current];
          }
          return exists
            ? current.map((item) => (item.id === row.id ? row : item))
            : [row, ...current];
        });
        setSelectedDriverPlate((current) => current || row.plateNumber);
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'notifications' }, (payload) => {
        if (payload.eventType === 'INSERT') {
          const row = mapNotificationFromDb(payload.new);
          if (row.targetRole !== 'driver') return;
          if (row.targetPlate && !driverPlatesRef.current.has(row.targetPlate)) {
            return;
          }
          setNotificationLogs((prev) =>
            prev.some((n) => n.id === row.id) ? prev : [row, ...prev]
          );
          setActivePushBanner(row);
        } else if (payload.eventType === 'UPDATE') {
          const row = mapNotificationFromDb(payload.new);
          setNotificationLogs((prev) =>
            prev.map((n) => (n.id === row.id ? row : n))
          );
        }
      })
      .subscribe();

    return () => {
      active = false;
      supabase.removeChannel(channel);
    };
  }, [authenticatedDriver?.id, authenticatedDriver?.phone]);

  useEffect(() => {
    const checkStandalone =
      window.matchMedia('(display-mode: standalone)').matches ||
      window.navigator.standalone === true;
    setIsStandalone(checkStandalone);

    const onBeforeInstallPrompt = (e) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };
    const onAppInstalled = () => {
      setDeferredPrompt(null);
      setIsStandalone(true);
    };

    window.addEventListener('beforeinstallprompt', onBeforeInstallPrompt);
    window.addEventListener('appinstalled', onAppInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', onBeforeInstallPrompt);
      window.removeEventListener('appinstalled', onAppInstalled);
    };
  }, []);

  const handleEnablePush = async () => {
    if (!authenticatedDriver?.authUserId) return;
    const res = await subscribeToWebPush({
      supabase,
      userId: authenticatedDriver.authUserId,
      role: 'driver',
      phone: authenticatedDriver.phone,
      requestPermission: true
    });
    const nextPerm = getPushPermission();
    setPushPermission(nextPerm);
    if (res.ok) {
      triggerToast(
        'Notifikasi HP Aktif',
        'Anda akan menerima pemberitahuan meski aplikasi sedang ditutup.'
      );
    } else if (nextPerm === 'denied') {
      triggerToast(
        'Izin Notifikasi Ditolak',
        'Aktifkan izin Notifikasi di pengaturan browser/HP untuk situs ini.',
        'rose'
      );
    } else {
      triggerToast(
        'Gagal Mengaktifkan Notif',
        res.reason || 'Browser belum mendukung Web Push.',
        'rose'
      );
    }
  };

  const handleInstallPwa = async () => {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      const choice = await deferredPrompt.userChoice;
      if (choice.outcome === 'accepted') {
        setDeferredPrompt(null);
        triggerToast(
          'Aplikasi Diinstall',
          'Hari Logistics sedang dipasang ke perangkat Anda.'
        );
      }
      return;
    }
    triggerToast(
      'Cara Install Aplikasi',
      'Buka menu browser (⋮ di Chrome Android / Share di Safari) lalu pilih "Install app" atau "Tambahkan ke Layar Utama".'
    );
  };

  // Modal Lapor Kendala di Jalan (Pecah Ban / Mogok / Darurat)
  const [incidentModalShipment, setIncidentModalShipment] = useState(null);
  const [incidentForm, setIncidentForm] = useState({
    category: 'Pecah Ban',
    location: 'KM 68 Jalur Lintas Serang',
    handlingType: 'Butuh Transfer Dana Darurat',
    costAmount: 850000,
    notes: 'Ban belakang kanan pecah, sedang bongkar di bengkel ban terdekat.',
    damagePhotoName: '',
    damagePhotoFile: null,
    receiptPhotoName: '',
    receiptPhotoFile: null
  });

  // ==========================================================================
  // HELPER NOTIFIKASI & TOAST
  // ==========================================================================
  const triggerToast = (title, message, tone = 'emerald') => {
    setToast({ title, message, tone });
    setTimeout(() => {
      setToast((prev) => (prev && prev.title === title ? null : prev));
    }, 3600);
  };

  const handleDriverLogin = async (event) => {
    event.preventDefault();
    setLoginError('');
    if (!supabase) {
      setLoginError('Supabase belum dikonfigurasi. Isi VITE_SUPABASE_URL dan VITE_SUPABASE_PUBLISHABLE_KEY di file .env.local.');
      return;
    }

    setLoginLoading(true);
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        phone: toE164IndonesianPhone(loginPhone),
        password: loginPassword
      });
      if (error) throw error;

      const driver = driverFromAuthUser(data.user);
      if (!driver) {
        await supabase.auth.signOut();
        setLoginError('Akun ini bukan akun driver yang dibuat oleh aplikasi admin.');
        return;
      }

      setAuthenticatedDriver(driver);
      setSelectedDriverPlate(driver.plate);
      setDriverTab('tugas');
      setLoginPassword('');
    } catch {
      setLoginError('No. HP atau password salah, atau akun driver belum aktif.');
    } finally {
      setLoginLoading(false);
    }
  };

  const handleDriverLogout = async () => {
    if (supabase) {
      const { error } = await supabase.auth.signOut();
      if (error) {
        triggerToast('Gagal Keluar', 'Koneksi Supabase bermasalah. Coba keluar kembali.', 'rose');
        return;
      }
    }
    setAuthenticatedDriver(null);
    setSelectedDriverPlate('');
    setShipments([]);
    setShipmentsError('');
    setShipmentsLoading(false);
    setDriverTab('tugas');
    setLoginPhone('');
    setLoginPassword('');
    setLoginError('');
  };

  const dispatchPushNotification = ({
    targetRole,
    targetPlate,
    targetLabel,
    title,
    message,
    category = 'INFO'
  }) => {
    const now = new Date();
    const timeStr =
      String(now.getHours()).padStart(2, '0') +
      ':' +
      String(now.getMinutes()).padStart(2, '0') +
      ' WIB';

    const newItem = {
      id: 'NTF-' + Date.now(),
      targetRole,
      targetPlate,
      targetLabel,
      title,
      message,
      timestamp: timeStr,
      category,
      read: false
    };

    setNotificationLogs((prev) => [newItem, ...prev]);
    if (targetRole === 'admin' && supabase) {
      supabase
        .from('notifications')
        .insert(mapNotificationToDb(newItem))
        .then(({ error }) => {
          if (error) {
            triggerToast(
              'Notifikasi Admin Gagal Terkirim',
              'Perubahan tugas sudah disimpan, tetapi pemberitahuan admin gagal dikirim.',
              'rose'
            );
          }
        });
      sendWebPushNotification({
        supabase,
        targetRole: 'admin',
        targetPlate,
        title,
        message
      });
    }
    if (pushBannerEnabled && targetRole === 'driver') {
      setActivePushBanner(newItem);
    }
  };

  const handleNotificationJump = (notif) => {
    setNotificationLogs((prev) =>
      prev.map((n) => (n.id === notif.id ? { ...n, read: true } : n))
    );
    if (supabase && notif?.id) {
      supabase.from('notifications').update({ read: true }).eq('id', notif.id);
    }
    setActivePushBanner(null);
    setShowNotificationLog(false);

    if (shipments.some((shipment) => shipment.plateNumber === notif.targetPlate)) {
      setSelectedDriverPlate(notif.targetPlate);
    }
    setDriverTab('tugas');
  };

  const unreadCount = useMemo(
    () => notificationLogs.filter((n) => !n.read).length,
    [notificationLogs]
  );

  // ==========================================================================
  // DATA DERIVED / KPI CALCULATIONS
  // ==========================================================================
  const activeDriverAccount = authenticatedDriver
    ? { ...authenticatedDriver, plate: selectedDriverPlate || authenticatedDriver.plate }
    : null;

  const driverActiveTasks = useMemo(
    () => shipments.filter((shipment) => shipment.stage < 6),
    [shipments]
  );

  const driverCompletedTasks = useMemo(
    () => shipments.filter((shipment) => shipment.stage === 6),
    [shipments]
  );

  // ==========================================================================
  // HANDLERS OPERASIONAL SUPIR
  // ==========================================================================
  const updateDriverFormField = (shipmentId, field, value) => {
    setDriverForms((prev) => ({
      ...prev,
      [shipmentId]: {
        ...(prev[shipmentId] || {}),
        [field]: value
      }
    }));
  };

  const saveShipmentPatch = async (shipment, patch) => {
    if (!supabase || !authenticatedDriver) return false;
    try {
      const { data, error } = await supabase
        .from('shipments')
        .update(mapShipmentPatchToDb(patch))
        .eq('id', shipment.id)
        .select('*')
        .maybeSingle();

      if (error || !data) throw error || new Error('No shipment row returned');

      const savedShipment = mapShipmentFromDb(data);
      setShipments((current) =>
        current.map((item) => (item.id === savedShipment.id ? savedShipment : item))
      );
      return savedShipment;
    } catch {
      triggerToast(
        'Gagal Menyimpan Tugas',
        'Perubahan belum tersimpan ke server. Periksa koneksi dan hak akses, lalu coba lagi.',
        'rose'
      );
      return false;
    }
  };

  const uploadShipmentProofs = async (shipment, proofs) => {
    const paths = {};
    const newlyUploadedPaths = [];
    const cleanup = async () => {
      if (newlyUploadedPaths.length) {
        await supabase.storage
          .from(SHIPMENT_PROOFS_BUCKET)
          .remove(newlyUploadedPaths);
      }
    };

    try {
      for (const proof of proofs) {
        if (proof.file) {
          const path = await uploadShipmentProof({
            file: proof.file,
            driverProfileId: authenticatedDriver.id,
            shipmentId: shipment.id,
            kind: proof.kind
          });
          paths[proof.key] = path;
          newlyUploadedPaths.push(path);
        } else if (
          proof.existingPath?.startsWith(
            `${authenticatedDriver.id}/${shipment.id}/`
          )
        ) {
          paths[proof.key] = proof.existingPath;
        } else if (proof.required === false) {
          paths[proof.key] = null;
        } else {
          throw new Error(`Pilih ${proof.label} sebelum mengirim data.`);
        }
      }
      return { paths, cleanup };
    } catch (error) {
      await cleanup().catch(() => {});
      triggerToast(
        'Gagal Upload Bukti Foto',
        error?.message || 'Foto tidak berhasil diunggah. Coba pilih ulang.',
        'rose'
      );
      return null;
    }
  };

  // Tahap 1 -> 2: Supir mengajukan Uang Jalan Borongan
  const handleDriverRequestUJ = async (shipmentId) => {
    const target = shipments.find((s) => s.id === shipmentId);
    if (!target) return;

    const saved = await saveShipmentPatch(target, {
      stage: 2,
      ujStatus: 'Menunggu Approval Admin'
    });
    if (!saved) return;

    triggerToast(
      'Pengajuan UJ Terkirim',
      `Klaim UJ ${formatRupiah(target.ujSolar + target.ujSupir)} untuk ${target.plateNumber} diteruskan ke Kasir.`
    );

    dispatchPushNotification({
      targetRole: 'admin',
      targetPlate: target.plateNumber,
      targetLabel: 'Push ke Admin & Kasir',
      title: `Pengajuan UJ Borongan (${target.plateNumber})`,
      message: `${target.driverName} mengajukan UJ ${formatRupiah(
        target.ujSolar + target.ujSupir
      )} untuk tujuan ${target.destination}.`,
      category: 'INFO'
    });
  };

  // Tahap 3 -> 4: Supir input timbang kosong & isi pabrik asal + foto struk
  const handleDriverSubmitOriginScale = async (shipment) => {
    const form = driverForms[shipment.id] || {};
    const tara = Number(form.tara ?? shipment.taraWeight ?? 7400);
    const bruto = Number(form.bruto ?? 22500);

    if (bruto <= tara) {
      triggerToast(
        'Input Timbangan Tidak Valid',
        'Berat Isi (Bruto) harus lebih besar dari Berat Kosong (Tara).',
        'rose'
      );
      return;
    }

    const nettoMuat = bruto - tara;
    const sjNumber = `SJ/EPI/2612/0${Math.floor(90 + Math.random() * 9)}`;
    const uploaded = await uploadShipmentProofs(shipment, [
      {
        key: 'originPhoto',
        kind: 'origin-scale',
        file: form.photoFile,
        existingPath: shipment.originPhoto,
        label: 'foto struk timbang pabrik asal'
      }
    ]);
    if (!uploaded) return;

    const saved = await saveShipmentPatch(shipment, {
      stage: 4,
      taraWeight: tara,
      brutoWeight: bruto,
      nettoMuat,
      sjNumber,
      loadDate: new Date().toISOString().slice(0, 10),
      originPhoto: uploaded.paths.originPhoto
    });
    if (!saved) {
      await uploaded.cleanup().catch(() => {});
      return;
    }

    triggerToast(
      'Surat Jalan Terbit & Berangkat',
      `Netto Muat ${formatNumber(nettoMuat)} Kg (${sjNumber}). Armada menuju ${shipment.destination}.`
    );

    dispatchPushNotification({
      targetRole: 'admin',
      targetPlate: shipment.plateNumber,
      targetLabel: 'Push ke Admin Operasional',
      title: `Armada Berangkat — ${sjNumber}`,
      message: `${shipment.driverName} (${shipment.plateNumber}) selesai muat Netto ${formatNumber(
        nettoMuat
      )} Kg menuju ${shipment.destination}.`,
      category: 'INFO'
    });
  };

  // Tahap 4 -> 5: Supir input timbang bongkar tujuan + foto struk
  const handleDriverSubmitDestinationScale = async (shipment) => {
    const form = driverForms[shipment.id] || {};
    const nettoBongkar = Number(
      form.bongkar ?? Math.round((shipment.nettoMuat || 14000) * 0.95)
    );
    const uploaded = await uploadShipmentProofs(shipment, [
      {
        key: 'unloadPhoto',
        kind: 'destination-scale',
        file: form.unloadPhotoFile,
        existingPath: shipment.unloadPhoto,
        label: 'foto struk timbang tujuan'
      }
    ]);
    if (!uploaded) return;

    const saved = await saveShipmentPatch(shipment, {
      stage: 5,
      nettoBongkar,
      unloadDate: new Date().toISOString().slice(0, 10),
      unloadPhoto: uploaded.paths.unloadPhoto
    });
    if (!saved) {
      await uploaded.cleanup().catch(() => {});
      return;
    }

    triggerToast(
      'Bukti Bongkar Terkirim',
      `Netto Bongkar ${formatNumber(nettoBongkar)} Kg dikirim ke Admin untuk verifikasi invoice.`
    );

    dispatchPushNotification({
      targetRole: 'admin',
      targetPlate: shipment.plateNumber,
      targetLabel: 'Push ke Admin Billing',
      title: `Bukti Bongkar Masuk (${shipment.plateNumber})`,
      message: `${shipment.driverName} mengunggah struk bongkar ${shipment.destination} (Netto: ${formatNumber(
        nettoBongkar
      )} Kg). Siap verifikasi invoice.`,
      category: 'SUCCESS'
    });
  };

  // ==========================================================================
  // HANDLERS KENDALA DI JALAN (PECAH BAN / MOGOK / DANA DARURAT)
  // ==========================================================================
  const openIncidentModal = (shipment) => {
    setIncidentForm({
      category: shipment.incident?.category || 'Pecah Ban',
      location: shipment.incident?.location || 'KM 68 Jalur Lintas Serang',
      handlingType:
        shipment.incident?.handlingType || 'Butuh Transfer Dana Darurat',
      costAmount: shipment.incident?.costAmount ?? 850000,
      notes:
        shipment.incident?.notes ||
        'Ban belakang kanan pecah, sedang bongkar di bengkel ban terdekat.',
      damagePhotoName: shipment.incident?.damagePhoto?.split('/').pop() || '',
      damagePhotoFile: null,
      receiptPhotoName: shipment.incident?.receiptPhoto?.split('/').pop() || '',
      receiptPhotoFile: null
    });
    setIncidentModalShipment(shipment);
  };

  const handleSubmitIncident = async (e) => {
    e.preventDefault();
    if (!incidentModalShipment) return;

    const costAmount =
      incidentForm.handlingType === 'Laporan Delay Saja (Tanpa Biaya)'
        ? 0
        : Math.max(0, Number(incidentForm.costAmount) || 0);

    const uploaded = await uploadShipmentProofs(incidentModalShipment, [
      {
        key: 'damagePhoto',
        kind: 'incident-damage',
        file: incidentForm.damagePhotoFile,
        existingPath: incidentModalShipment.incident?.damagePhoto,
        label: 'foto kerusakan',
        required: true
      },
      {
        key: 'receiptPhoto',
        kind: 'incident-receipt',
        file: incidentForm.receiptPhotoFile,
        existingPath: incidentModalShipment.incident?.receiptPhoto,
        label: 'foto nota atau bon bengkel',
        required: costAmount > 0
      }
    ]);
    if (!uploaded) return;

    const newIncident = {
      status: 'active',
      category: incidentForm.category,
      location: incidentForm.location.trim() || 'KM 68 Jalur Lintas Serang',
      handlingType: incidentForm.handlingType,
      costAmount,
      notes: incidentForm.notes.trim() || 'Kendala operasional di perjalanan.',
      damagePhoto: uploaded.paths.damagePhoto,
      receiptPhoto: uploaded.paths.receiptPhoto,
      reportedAt: 'Baru saja',
      fundStatus:
        costAmount > 0 ? 'Menunggu Approval Admin' : 'Tanpa Biaya Tambahan'
    };

    const saved = await saveShipmentPatch(incidentModalShipment, {
      incident: newIncident
    });
    if (!saved) {
      await uploaded.cleanup().catch(() => {});
      return;
    }

    const plate = incidentModalShipment.plateNumber;
    const driverName = incidentModalShipment.driverName;
    setIncidentModalShipment(null);

    triggerToast(
      `Laporan Kendala Terkirim (${plate})`,
      `${newIncident.category} di ${newIncident.location}. Status armada ditandai Darurat.`,
      'rose'
    );

    dispatchPushNotification({
      targetRole: 'admin',
      targetPlate: plate,
      targetLabel: 'ALERT DARURAT → Push ke Admin & Kasir',
      title: `DARURAT: ${newIncident.category} (${plate})`,
      message: `${driverName} melapor di ${newIncident.location}. ${
        costAmount > 0
          ? `Pengajuan dana darurat: ${formatRupiah(costAmount)}.`
          : 'Laporan delay perjalanan tanpa biaya.'
      }`,
      category: 'EMERGENCY'
    });
  };

  const handleResolveIncident = async (shipmentId) => {
    const shipment = shipments.find((item) => item.id === shipmentId);
    if (!shipment?.incident) return;

    const saved = await saveShipmentPatch(shipment, {
      incident: {
        ...shipment.incident,
        status: 'resolved',
        resolvedAt: new Date().toISOString()
      }
    });
    if (!saved) return;

    triggerToast(
      'Kendala Ditutup',
      `${shipment.incident.category} ditandai selesai dan tersimpan ke tugas.`
    );
  };

  // ==========================================================================
  // RENDER UI
  // ==========================================================================
  const toastBanner = toast ? (
    <div className="fixed bottom-4 left-4 right-4 sm:left-auto sm:right-5 sm:bottom-5 z-[105] sm:max-w-sm bg-slate-900 text-white rounded-2xl shadow-xl border border-slate-700 p-3.5 flex items-start gap-3">
      <div
        className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 mt-0.5 ${
          toast.tone === 'rose'
            ? 'bg-rose-500/20 text-rose-400'
            : 'bg-emerald-500/20 text-emerald-400'
        }`}
      >
        <Icon
          name={toast.tone === 'rose' ? 'alert' : 'check'}
          className="w-4 h-4"
        />
      </div>
      <div className="text-xs">
        <p className="font-bold text-white">{toast.title}</p>
        <p className="text-slate-300 mt-0.5 leading-relaxed">{toast.message}</p>
      </div>
    </div>
  ) : null;

  if (authLoading) {
    return (
      <div className="min-h-screen bg-slate-950 text-white flex items-center justify-center font-sans">
        <div className="flex items-center gap-3 text-sm text-slate-300" role="status">
          <span className="w-5 h-5 rounded-full border-2 border-slate-600 border-t-amber-400 animate-spin" />
          Memeriksa sesi driver…
        </div>
      </div>
    );
  }

  if (!authenticatedDriver) {
    return (
      <div className="min-h-screen bg-slate-950 text-white font-sans antialiased relative overflow-hidden">
        <div className="absolute -top-32 -right-24 w-[28rem] h-[28rem] rounded-full bg-emerald-500/10 blur-3xl" />
        <div className="absolute -bottom-40 -left-24 w-[32rem] h-[32rem] rounded-full bg-amber-400/10 blur-3xl" />
        <div className="relative min-h-screen max-w-7xl mx-auto px-5 py-8 sm:px-8 lg:px-12 flex flex-col">
          <header className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-amber-400 text-slate-950 flex items-center justify-center shadow-lg shadow-amber-400/10">
              <Icon name="truck" className="w-6 h-6" />
            </div>
            <div className="leading-tight">
              <span className="block font-black tracking-wide text-sm">HARI LOGISTICS</span>
              <span className="block mt-1 text-[10px] text-slate-400 uppercase tracking-[0.22em]">Driver portal</span>
            </div>
          </header>

          <main className="flex-1 grid lg:grid-cols-2 items-center gap-12 lg:gap-20 py-12 lg:py-16">
            <section className="max-w-xl">
              <div className="inline-flex items-center gap-2 rounded-full border border-emerald-400/20 bg-emerald-400/10 px-3 py-1.5 text-xs font-bold text-emerald-300">
                <span className="w-2 h-2 rounded-full bg-emerald-400" />
                Portal khusus pengemudi
              </div>
              <h1 className="mt-6 text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight leading-[1.08]">
                Perjalanan kerja,
                <span className="block text-amber-400">lebih terkendali.</span>
              </h1>
              <p className="mt-5 max-w-lg text-slate-400 text-base sm:text-lg leading-relaxed">
                Masuk untuk melihat tugas pengiriman, memperbarui status perjalanan, dan mengirim bukti timbang langsung dari ponsel.
              </p>
              <div className="mt-9 hidden sm:flex items-center gap-4 text-sm text-slate-300">
                <div className="flex -space-x-2">
                  {['D', 'H', 'B'].map((initial, index) => (
                    <span key={initial} className={`w-9 h-9 rounded-full border-2 border-slate-950 flex items-center justify-center text-xs font-extrabold ${index === 1 ? 'bg-emerald-500 text-slate-950' : 'bg-slate-700 text-white'}`}>{initial}</span>
                  ))}
                </div>
                <span><strong className="text-white">Aman & mudah</strong><br />di setiap ritase</span>
              </div>
            </section>

            <section className="w-full max-w-md mx-auto lg:mx-0 lg:justify-self-end">
              <div className="rounded-[2rem] border border-white/10 bg-white/[0.06] p-6 sm:p-8 shadow-2xl shadow-black/30 backdrop-blur-xl">
                <div className="mb-7">
                  <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-amber-400">Selamat datang</p>
                  <h2 className="mt-2 text-2xl font-extrabold">Masuk ke akun driver</h2>
                  <p className="mt-2 text-sm text-slate-400">Gunakan nomor HP dan password yang terdaftar.</p>
                </div>

                <form onSubmit={handleDriverLogin} className="space-y-5">
                  <div>
                    <label htmlFor="driver-phone" className="mb-2 block text-sm font-semibold text-slate-200">No. HP</label>
                    <div className="flex items-center rounded-xl border border-white/10 bg-slate-900/80 transition focus-within:border-emerald-400 focus-within:ring-2 focus-within:ring-emerald-400/20">
                      <input
                        id="driver-phone"
                        type="tel"
                        inputMode="tel"
                        autoComplete="username"
                        value={loginPhone}
                        onChange={(event) => { setLoginPhone(event.target.value); setLoginError(''); }}
                        placeholder="08xx xxxx xxxx"
                        className="w-full bg-transparent px-3 py-3.5 text-sm text-white placeholder:text-slate-600 outline-none"
                        required
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="driver-password" className="mb-2 block text-sm font-semibold text-slate-200">Password</label>
                    <div className="flex items-center rounded-xl border border-white/10 bg-slate-900/80 transition focus-within:border-emerald-400 focus-within:ring-2 focus-within:ring-emerald-400/20">
                      <Icon name="lock" className="ml-4 w-4 h-4 shrink-0 text-slate-500" />
                      <input
                        id="driver-password"
                        type={showLoginPassword ? 'text' : 'password'}
                        autoComplete="current-password"
                        value={loginPassword}
                        onChange={(event) => { setLoginPassword(event.target.value); setLoginError(''); }}
                        placeholder="Masukkan password"
                        className="w-full bg-transparent px-3 py-3.5 text-sm text-white placeholder:text-slate-600 outline-none"
                        required
                      />
                      <button type="button" onClick={() => setShowLoginPassword((visible) => !visible)} className="mr-3 rounded-lg p-1.5 text-slate-400 hover:text-white" aria-label={showLoginPassword ? 'Sembunyikan password' : 'Tampilkan password'}>
                        <Icon name="eye" className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {!supabaseConfigured && (
                    <p role="status" className="rounded-xl border border-amber-400/20 bg-amber-400/10 px-3.5 py-3 text-xs leading-relaxed text-amber-200">
                      Supabase belum dikonfigurasi. Isi URL proyek dan publishable key di <code className="font-mono">.env.local</code>, lalu jalankan ulang aplikasi.
                    </p>
                  )}
                  {loginError && <p role="alert" className="rounded-xl border border-rose-400/20 bg-rose-400/10 px-3.5 py-3 text-sm text-rose-300">{loginError}</p>}

                  <button type="submit" disabled={loginLoading} className="w-full rounded-xl bg-amber-400 px-4 py-3.5 text-sm font-extrabold text-slate-950 shadow-lg shadow-amber-400/10 transition hover:bg-amber-300 disabled:cursor-wait disabled:opacity-60 focus:outline-none focus:ring-2 focus:ring-amber-200 focus:ring-offset-2 focus:ring-offset-slate-900">
                    {loginLoading ? 'Memeriksa…' : <>Masuk <span className="ml-1" aria-hidden="true">→</span></>}
                  </button>

                  {!isStandalone && (
                    <button
                      type="button"
                      onClick={handleInstallPwa}
                      className="w-full py-4 px-5 rounded-2xl border-2 border-amber-400/60 bg-amber-400/15 hover:bg-amber-400/25 text-white flex items-center justify-center gap-3.5 shadow-lg shadow-amber-400/10 transition cursor-pointer"
                    >
                      <span className="w-10 h-10 rounded-xl bg-amber-400 text-slate-950 flex items-center justify-center shrink-0">
                        <Icon name="smartphone" className="w-5 h-5" />
                      </span>
                      <span className="text-left">
                        <span className="block text-base font-extrabold leading-tight">
                          Install Aplikasi Driver
                        </span>
                        <span className="block text-xs font-medium text-amber-200/80 mt-0.5">
                          Pasang di layar utama HP (PWA)
                        </span>
                      </span>
                    </button>
                  )}
                </form>

                <div className="mt-6 flex items-start gap-2.5 rounded-xl border border-white/10 bg-slate-900/50 p-3.5 text-xs leading-relaxed text-slate-400">
                  <Icon name="shield" className="mt-0.5 w-4 h-4 shrink-0 text-emerald-400" />
                  <span>Akses aman untuk akun driver terdaftar. Hubungi admin kantor jika Anda lupa password.</span>
                </div>
                <p className="mt-4 text-center text-[11px] text-slate-500">Dilindungi Supabase Auth</p>
              </div>
              <p className="mt-5 text-center text-xs text-slate-500">© Hari Logistics • Driver App</p>
            </section>
          </main>
        </div>
        {toastBanner}
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-100 text-slate-800 font-sans antialiased">
      {/* ==================================================================== */}
      {/* FLOATING HEADS-UP PWA PUSH NOTIFICATION BANNER (LOCKSCREEN STYLE)    */}
      {/* ==================================================================== */}
      {activePushBanner && (
        <div className="fixed top-4 inset-x-0 z-[110] flex justify-center px-4 pointer-events-none">
          <div
            className={`pointer-events-auto w-full max-w-md rounded-2xl shadow-2xl border p-4 backdrop-blur-md transition-all ${
              activePushBanner.category === 'EMERGENCY'
                ? 'bg-rose-950/95 border-rose-500 text-white'
                : 'bg-slate-900/95 border-slate-700 text-white'
            }`}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-3">
                <div
                  className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 mt-0.5 ${
                    activePushBanner.category === 'EMERGENCY'
                      ? 'bg-rose-600 text-white'
                      : 'bg-emerald-500 text-slate-950'
                  }`}
                >
                  <Icon
                    name={
                      activePushBanner.category === 'EMERGENCY' ? 'alert' : 'bell'
                    }
                    className="w-5 h-5"
                  />
                </div>
                <div className="text-xs space-y-1">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="font-extrabold uppercase tracking-wider text-[10px] text-emerald-400">
                      HARI LOGISTICS PWA
                    </span>
                    <span className="text-slate-400">•</span>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-white/10 text-amber-300">
                      {activePushBanner.targetLabel}
                    </span>
                  </div>
                  <p className="font-extrabold text-sm text-white">
                    {activePushBanner.title}
                  </p>
                  <p className="text-slate-200 leading-relaxed">
                    {activePushBanner.message}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setActivePushBanner(null)}
                className="text-slate-400 hover:text-white cursor-pointer"
              >
                <Icon name="x" className="w-4 h-4" />
              </button>
            </div>

            <div className="mt-3 pt-2.5 border-t border-white/10 flex items-center justify-end gap-2 text-xs">
              <button
                type="button"
                onClick={() => setActivePushBanner(null)}
                className="px-3 py-1 rounded-lg text-slate-300 hover:text-white cursor-pointer"
              >
                Tutup
              </button>
              {activePushBanner.targetRole === 'driver' && (
                <button
                  type="button"
                  onClick={() => handleNotificationJump(activePushBanner)}
                  className="px-3.5 py-1 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold cursor-pointer"
                >
                  Buka Sekarang
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* TOAST STATUS KONFIRMASI BAWAH                                        */}
      {/* ==================================================================== */}
      {toastBanner}

      {/* ==================================================================== */}
      {/* TOP BAR: APLIKASI KHUSUS SUPIR & NOTIFICATION BELL                   */}
      {/* ==================================================================== */}
      <header className="bg-slate-950 text-white sticky top-0 z-40 shadow-md print:hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2.5 flex flex-wrap items-center justify-between gap-3 border-b border-slate-800">
          {/* Brand Aplikasi Supir & Pemilih Akun Supir */}
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="flex items-center gap-2 bg-slate-900 px-3 py-1.5 rounded-xl border border-slate-700">
              <div className="w-6 h-6 rounded-lg bg-amber-400 text-slate-950 flex items-center justify-center">
                <Icon name="truck" className="w-4 h-4" />
              </div>
              <div className="leading-tight">
                <span className="text-xs font-extrabold tracking-tight text-white block">
                  HARI LOGISTICS
                </span>
                <span className="text-[10px] text-amber-400 font-bold block">
                  Aplikasi Supir
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2 bg-slate-800 border border-slate-700 rounded-xl px-3 py-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-400" />
              <div className="leading-tight">
                <span className="block text-xs font-bold text-white">{activeDriverAccount.name}</span>
                <span className="block text-[10px] text-slate-400">{activeDriverAccount.plate || 'Armada belum ditetapkan'}</span>
              </div>
            </div>
          </div>

          {/* Notification Bell & Status */}
          <div className="flex items-center gap-2.5">
            <span className="hidden md:inline-flex items-center gap-1.5 text-[11px] text-slate-400">
              <span className="w-2 h-2 rounded-full bg-emerald-400" />
              Sinkronisasi Real-Time Aktif
            </span>

            {pushPermission !== 'granted' && pushPermission !== 'unsupported' && (
              <button
                type="button"
                onClick={handleEnablePush}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-extrabold transition-all cursor-pointer"
              >
                <Icon name="bell" className="w-3.5 h-3.5" />
                <span>Aktifkan Notif</span>
              </button>
            )}

            {!isStandalone && (
              <button
                type="button"
                onClick={handleInstallPwa}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-extrabold transition-all cursor-pointer"
              >
                <Icon name="smartphone" className="w-3.5 h-3.5" />
                <span>Install App</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => setShowNotificationLog(true)}
              className="relative flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-bold text-white transition-all cursor-pointer"
            >
              <Icon name="bell" className="w-4 h-4 text-amber-400" />
              <span>Log Push</span>
              {unreadCount > 0 && (
                <span className="px-1.5 py-0.2 rounded-full bg-rose-600 text-white text-[10px] font-extrabold">
                  {unreadCount}
                </span>
              )}
            </button>
            <button
              type="button"
              onClick={handleDriverLogout}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-700 text-xs font-bold text-slate-300 hover:bg-slate-800 hover:text-white transition cursor-pointer"
              aria-label="Keluar dari akun"
            >
              <Icon name="logout" className="w-4 h-4" />
              <span className="hidden sm:inline">Keluar</span>
            </button>
          </div>
        </div>
      </header>

      {/* ==================================================================== */}
      {/* REAL-TIME PUSH NOTIFICATION LOG DRAWER (SLIDE-OVER)                  */}
      {/* ==================================================================== */}
      {showNotificationLog && (
        <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs z-[90] flex justify-end">
          <div className="w-full max-w-md bg-white h-full shadow-2xl border-l border-slate-200 flex flex-col">
            <div className="bg-slate-900 text-white p-4 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <Icon name="bell" className="w-5 h-5 text-amber-400" />
                <div>
                  <h3 className="font-extrabold text-sm">
                    Log Push Notification Real-Time
                  </h3>
                  <p className="text-[11px] text-slate-400">
                    Notifikasi masuk & status laporan ke Admin Kantor
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowNotificationLog(false)}
                className="text-slate-400 hover:text-white cursor-pointer"
              >
                <Icon name="x" className="w-5 h-5" />
              </button>
            </div>

            {/* Pengaturan Simulasi Banner & Tombol Tes */}
            <div className="p-3.5 bg-slate-50 border-b border-slate-200 space-y-2.5 text-xs">
              <div className="flex items-center justify-between">
                <span className="font-bold text-slate-700">
                  Banner Push Layar Kunci (Heads-Up)
                </span>
                <button
                  type="button"
                  onClick={() => setPushBannerEnabled((v) => !v)}
                  className={`px-3 py-1 rounded-full font-extrabold text-[11px] cursor-pointer ${
                    pushBannerEnabled
                      ? 'bg-emerald-600 text-white'
                      : 'bg-slate-300 text-slate-700'
                  }`}
                >
                  {pushBannerEnabled ? 'AKTIF' : 'NONAKTIF'}
                </button>
              </div>

              <button
                type="button"
                onClick={() =>
                  dispatchPushNotification({
                    targetRole: 'driver',
                    targetPlate: selectedDriverPlate,
                    targetLabel: `Push ke HP Supir (${selectedDriverPlate})`,
                    title: 'Tes Koneksi Push Notification PWA',
                    message:
                      'Notifikasi latar belakang aktif meski aplikasi sedang tidak dibuka di layar.',
                    category: 'SUCCESS'
                  })
                }
                className="w-full py-2 px-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Icon name="send" className="w-3.5 h-3.5 text-amber-400" />
                <span>Tes Kirim Push Notifikasi</span>
              </button>
            </div>

            {/* Daftar Riwayat Notifikasi */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {notificationLogs.map((notif) => (
                <div
                  key={notif.id}
                  onClick={() => handleNotificationJump(notif)}
                  className={`rounded-2xl p-3.5 border transition-all cursor-pointer ${
                    notif.category === 'EMERGENCY'
                      ? 'bg-rose-50 border-rose-300 hover:border-rose-500'
                      : !notif.read
                      ? 'bg-amber-50/70 border-amber-300 hover:border-amber-500'
                      : 'bg-white border-slate-200 hover:border-slate-400'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span
                      className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full ${
                        notif.category === 'EMERGENCY'
                          ? 'bg-rose-600 text-white'
                          : notif.targetRole === 'driver'
                          ? 'bg-amber-200 text-amber-950'
                          : 'bg-emerald-100 text-emerald-900'
                      }`}
                    >
                      {notif.targetLabel}
                    </span>
                    <span className="text-[10px] text-slate-400">
                      {notif.timestamp}
                    </span>
                  </div>
                  <p className="text-xs font-extrabold text-slate-900">
                    {notif.title}
                  </p>
                  <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                    {notif.message}
                  </p>
                  <div className="mt-2 pt-1.5 border-t border-slate-200/70 flex items-center justify-between text-[11px] font-bold text-blue-700">
                    <span>Klik untuk buka halaman terkait</span>
                    <Icon name="arrowRight" className="w-3 h-3" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* KONTEN UTAMA: APLIKASI KHUSUS SUPIR (MOBILE APP)                     */}
      {/* ==================================================================== */}
      <main className="py-6 px-4 flex flex-col items-center">
          {/* Info Hak Akses Supir */}
          <div className="w-full max-w-md mb-4 bg-white border border-slate-300 rounded-2xl p-3.5 flex items-center gap-3 shadow-xs">
            <div className="w-9 h-9 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center shrink-0">
              <Icon name="shield" className="w-5 h-5" />
            </div>
            <div className="text-xs text-slate-600">
              <p className="font-bold text-slate-900">
                Aplikasi Khusus Supir (Mobile View)
              </p>
              <p className="mt-0.5">
                Tarif customer & tagihan disembunyikan. Gunakan tombol merah di bawah untuk melapor kendala seperti <strong>Pecah Ban</strong>.
              </p>
            </div>
          </div>

          {/* Bingkai Smartphone */}
          <div className="w-full max-w-md bg-slate-50 rounded-[2.5rem] border-[8px] border-slate-900 shadow-2xl overflow-hidden flex flex-col min-h-[700px] relative">
            {/* Status Bar HP */}
            <div className="bg-slate-950 text-white px-6 pt-2.5 pb-2 flex items-center justify-between text-[11px] font-semibold">
              <span>09:41</span>
              <div className="w-20 h-4 bg-black rounded-full" />
              <span className="text-emerald-400 font-bold">5G • 98%</span>
            </div>

            {/* Header Profil Supir */}
            <div className="bg-slate-900 text-white px-5 pt-2 pb-5 rounded-b-3xl shadow-md">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-2xl bg-amber-400 text-slate-950 font-extrabold flex items-center justify-center">
                    <Icon name="truck" className="w-6 h-6" />
                  </div>
                  <div>
                    <span className="text-[10px] uppercase tracking-wider text-amber-400 font-bold">
                      Hari Logistics Driver
                    </span>
                    <h2 className="text-base font-bold leading-tight">
                      {activeDriverAccount.name}
                    </h2>
                    <p className="text-xs font-mono text-slate-300">
                      Armada: {activeDriverAccount.plate || 'Belum ditetapkan'}
                    </p>
                  </div>
                </div>
                <span className="px-2.5 py-1 rounded-full bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 text-[11px] font-semibold">
                  ● Online
                </span>
              </div>
            </div>

            {/* Isi Konten HP Supir */}
            <div className="flex-1 p-4 space-y-4 overflow-y-auto pb-24">
              {shipmentsError ? (
                <div className="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-xs text-rose-800">
                  <p className="font-bold">Data tugas belum tersambung</p>
                  <p className="mt-1">{shipmentsError}</p>
                  <button
                    type="button"
                    onClick={() => window.location.reload()}
                    className="mt-3 rounded-lg bg-rose-700 px-3 py-2 font-bold text-white"
                  >
                    Coba Lagi
                  </button>
                </div>
              ) : shipmentsLoading ? (
                <div className="rounded-2xl border border-slate-200 bg-white p-6 text-center text-xs text-slate-500">
                  Memuat tugas dari server…
                </div>
              ) : driverTab === 'riwayat' ? (
                <>
                  <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
                    Riwayat Ritase Selesai ({driverCompletedTasks.length})
                  </h3>
                  {driverCompletedTasks.length === 0 ? (
                    <div className="bg-white rounded-2xl p-6 text-center border border-slate-200 text-xs text-slate-500">
                      Belum ada ritase selesai untuk armada {activeDriverAccount.plate || 'Anda'}.
                    </div>
                  ) : (
                    driverCompletedTasks.map((t) => (
                      <div
                        key={t.id}
                        className="bg-white rounded-2xl p-4 border border-slate-200 shadow-xs space-y-2 text-xs"
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-mono font-bold text-slate-900">
                            {t.sjNumber || t.id}
                          </span>
                          <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-bold text-[10px]">
                            ✓ Terverifikasi
                          </span>
                        </div>
                        <div className="flex justify-between text-slate-600">
                          <span>Tujuan Bongkar:</span>
                          <span className="font-bold text-slate-900">
                            {t.destination} ({t.unloadDate})
                          </span>
                        </div>
                        <div className="flex justify-between text-slate-600">
                          <span>Netto Muat → Bongkar:</span>
                          <span className="font-mono font-bold text-slate-900">
                            {formatNumber(t.nettoMuat)} → {formatNumber(t.nettoBongkar)} Kg
                          </span>
                        </div>
                        <div className="flex justify-between pt-2 border-t border-slate-100">
                          <span className="text-slate-500">UJ Borongan Diterima:</span>
                          <span className="font-bold text-amber-700">
                            {formatRupiah(t.ujSolar + t.ujSupir)}
                          </span>
                        </div>
                      </div>
                    ))
                  )}
                </>
              ) : driverActiveTasks.length === 0 ? (
                <div className="bg-white rounded-3xl p-6 text-center border border-slate-200 shadow-xs space-y-3">
                  <div className="w-12 h-12 rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto">
                    <Icon name="check" className="w-6 h-6" />
                  </div>
                  <h3 className="font-bold text-sm text-slate-900">
                    Semua Tugas Selesai!
                  </h3>
                  <p className="text-xs text-slate-500 leading-relaxed">
                    Tidak ada antrean muat aktif untuk unit{' '}
                    <strong>{activeDriverAccount.plate || 'akun Anda'}</strong>. Silakan tunggu jadwal order baru dari Admin Kantor.
                  </p>
                </div>
              ) : (
                driverActiveTasks.map((s) => {
                  const totalUJ = s.ujSolar + s.ujSupir;
                  const scaleForm = driverForms[s.id] || {
                    tara: s.taraWeight || 7400,
                    bruto: 22500,
                    photoName: s.originPhoto?.split('/').pop() || '',
                    photoFile: null,
                    bongkar: Math.round((s.nettoMuat || 14000) * 0.95),
                    unloadPhotoName: s.unloadPhoto?.split('/').pop() || '',
                    unloadPhotoFile: null
                  };
                  const liveNettoMuat = Math.max(
                    0,
                    (Number(scaleForm.bruto) || 0) - (Number(scaleForm.tara) || 0)
                  );
                  const hasActiveIncident =
                    s.incident && s.incident.status === 'active';

                  return (
                    <div
                      key={s.id}
                      className="bg-white rounded-3xl p-4 border border-slate-200 shadow-sm space-y-3.5"
                    >
                      {/* TOMBOL DARURAT / KENDALA DI JALAN (PECAH BAN / MOGOK) */}
                      {hasActiveIncident ? (
                        <div className="bg-rose-600 text-white rounded-2xl p-3.5 space-y-2.5 shadow-sm">
                          <div className="flex items-start justify-between gap-2">
                            <div className="flex items-center gap-2">
                              <Icon
                                name="alert"
                                className="w-5 h-5 text-amber-300 shrink-0"
                              />
                              <div>
                                <p className="text-xs font-extrabold uppercase">
                                  Kendala Aktif: {s.incident.category}
                                </p>
                                <p className="text-[11px] text-rose-100">
                                  Lokasi: {s.incident.location}
                                </p>
                              </div>
                            </div>
                            <span className="px-2 py-0.5 rounded-full bg-white/20 text-[10px] font-bold">
                              Darurat
                            </span>
                          </div>

                          <div className="bg-rose-950/40 rounded-xl p-2.5 text-[11px] space-y-1">
                            <div className="flex justify-between">
                              <span className="text-rose-200">Penanganan:</span>
                              <span className="font-bold">
                                {s.incident.handlingType}
                              </span>
                            </div>
                            {s.incident.costAmount > 0 && (
                              <div className="flex justify-between">
                                <span className="text-rose-200">Dana Darurat:</span>
                                <span className="font-bold text-amber-300">
                                  {formatRupiah(s.incident.costAmount)} (
                                  {s.incident.fundStatus})
                                </span>
                              </div>
                            )}
                          </div>

                          <button
                            type="button"
                            onClick={() => handleResolveIncident(s.id)}
                            className="w-full py-2.5 px-3 rounded-xl bg-white hover:bg-rose-50 text-rose-700 font-extrabold text-xs flex items-center justify-center gap-1.5 cursor-pointer"
                          >
                            <Icon
                              name="check"
                              className="w-4 h-4 text-emerald-600"
                            />
                            <span>Kendala Selesai & Lanjut Jalan</span>
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => openIncidentModal(s)}
                          className="w-full py-2.5 px-3.5 rounded-2xl bg-gradient-to-r from-rose-600 to-orange-600 hover:from-rose-500 hover:to-orange-500 text-white font-extrabold text-xs flex items-center justify-center gap-2 shadow-sm cursor-pointer"
                        >
                          <Icon
                            name="alert"
                            className="w-4 h-4 text-amber-200 shrink-0"
                          />
                          <span>Lapor Kendala di Jalan (Pecah Ban / Mogok)</span>
                        </button>
                      )}

                      {/* Info Order */}
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <span className="text-[10px] font-bold uppercase text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200">
                            Order #{s.orderCode}
                          </span>
                          <h4 className="font-extrabold text-sm text-slate-900 mt-1.5">
                            {s.customer}
                          </h4>
                          <p className="text-xs text-slate-500">
                            Muatan: <strong>{s.cargo}</strong> • {s.scheduleDate}
                          </p>
                        </div>
                        <span className="px-2.5 py-1 rounded-full bg-slate-900 text-white font-bold text-[11px]">
                          Tahap {s.stage}/5
                        </span>
                      </div>

                      {/* Rute */}
                      <div className="bg-slate-50 rounded-2xl p-3 border border-slate-200 flex items-center justify-between text-xs">
                        <div>
                          <span className="text-[10px] text-slate-400 block">
                            Asal Muat
                          </span>
                          <span className="font-bold text-slate-800">
                            Pabrik Carita
                          </span>
                        </div>
                        <Icon
                          name="arrowRight"
                          className="w-4 h-4 text-emerald-600"
                        />
                        <div className="text-right">
                          <span className="text-[10px] text-slate-400 block">
                            Tujuan Bongkar
                          </span>
                          <span className="font-extrabold text-emerald-700">
                            {s.destination}
                          </span>
                        </div>
                      </div>

                      {/* TAHAP 1: PENGAJUAN UANG JALAN BORONGAN */}
                      {s.stage === 1 && (
                        <div className="space-y-3">
                          <div className="bg-amber-50 border border-amber-200 rounded-2xl p-3.5 space-y-2 text-xs">
                            <p className="font-bold text-amber-950">
                              Rincian UJ Borongan Rute {s.destination}:
                            </p>
                            <div className="flex justify-between">
                              <span className="text-amber-900/75">
                                Jatah Solar (PP):
                              </span>
                              <span className="font-mono font-bold text-slate-900">
                                {formatRupiah(s.ujSolar)}
                              </span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-amber-900/75">
                                Uang Jalan & Makan Supir:
                              </span>
                              <span className="font-mono font-bold text-slate-900">
                                {formatRupiah(s.ujSupir)}
                              </span>
                            </div>
                            <div className="flex justify-between pt-2 border-t border-amber-200 font-extrabold text-amber-950">
                              <span>Total Pengajuan UJ:</span>
                              <span>{formatRupiah(totalUJ)}</span>
                            </div>
                          </div>

                          <button
                            type="button"
                            onClick={() => handleDriverRequestUJ(s.id)}
                            className="w-full py-3 px-4 rounded-2xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-extrabold text-xs flex items-center justify-center gap-2 shadow-sm cursor-pointer"
                          >
                            <Icon name="wallet" className="w-4 h-4" />
                            <span>Ajukan Uang Jalan Borongan</span>
                          </button>
                        </div>
                      )}

                      {/* TAHAP 2: MENUNGGU APPROVAL KASIR */}
                      {s.stage === 2 && (
                        <div className="bg-amber-50 border border-amber-300 rounded-2xl p-3.5 text-xs space-y-1.5">
                          <div className="flex items-center gap-2 font-bold text-amber-900">
                            <Icon
                              name="clock"
                              className="w-4 h-4 text-amber-600"
                            />
                            <span>Menunggu Pencairan UJ oleh Admin / Kasir</span>
                          </div>
                          <p className="text-amber-800/85 leading-relaxed">
                            Pengajuan <strong>{formatRupiah(totalUJ)}</strong> sudah masuk ke kantor. Setelah cair, form timbang pabrik terbuka otomatis.
                          </p>
                        </div>
                      )}

                      {/* TAHAP 3: INPUT TIMBANG PABRIK ASAL (TARA & BRUTO) */}
                      {s.stage === 3 && (
                        <div className="space-y-3 text-xs">
                          <div className="bg-blue-50 border border-blue-200 rounded-2xl p-3 space-y-1">
                            <div className="flex items-center justify-between font-bold text-blue-900">
                              <span>✓ UJ Cair ({formatRupiah(totalUJ)})</span>
                              <span className="px-2 py-0.5 rounded-full bg-blue-600 text-white text-[10px]">
                                Timbang Pabrik
                              </span>
                            </div>
                            <p className="text-blue-800/80">
                              Isi berat kosong (Tara) & berat isi (Bruto) lalu unggah foto struk timbangan.
                            </p>
                          </div>

                          <div className="grid grid-cols-2 gap-2.5">
                            <div>
                              <label className="block font-bold text-slate-700 mb-1">
                                Berat Kosong / Tara (Kg)
                              </label>
                              <input
                                type="number"
                                value={scaleForm.tara ?? 7400}
                                onChange={(e) =>
                                  updateDriverFormField(
                                    s.id,
                                    'tara',
                                    e.target.value
                                  )
                                }
                                className="w-full px-3 py-2 rounded-xl border border-slate-300 font-mono font-bold text-slate-900"
                              />
                            </div>
                            <div>
                              <label className="block font-bold text-slate-700 mb-1">
                                Berat Isi / Bruto (Kg)
                              </label>
                              <input
                                type="number"
                                value={scaleForm.bruto ?? 22500}
                                onChange={(e) =>
                                  updateDriverFormField(
                                    s.id,
                                    'bruto',
                                    e.target.value
                                  )
                                }
                                className="w-full px-3 py-2 rounded-xl border border-slate-300 font-mono font-bold text-slate-900"
                              />
                            </div>
                          </div>

                          <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-2.5 flex items-center justify-between">
                            <span className="font-bold text-emerald-900">
                              Netto Muat Pabrik:
                            </span>
                            <span className="font-mono font-extrabold text-sm text-emerald-800">
                              {formatNumber(liveNettoMuat)} Kg
                            </span>
                          </div>

                          <div>
                            <label className="block font-bold text-slate-700 mb-1">
                              Foto Struk Timbang Pabrik Asal
                            </label>
                            <div className="flex items-center justify-between px-3 py-2 rounded-xl border border-dashed border-blue-400 bg-blue-50/40">
                              <span className="font-mono text-[11px] text-slate-700 truncate">
                                {scaleForm.photoName || 'Belum pilih foto'}
                              </span>
                              <label className="text-blue-700 font-bold cursor-pointer shrink-0 ml-2 flex items-center gap-1">
                                <Icon name="camera" className="w-3.5 h-3.5" />
                                <span>Ganti Foto</span>
                                <input
                                  type="file"
                                  accept="image/*"
                                  className="hidden"
                                  onChange={(e) => {
                                    const file = e.target.files?.[0];
                                    if (!file) return;
                                    updateDriverFormField(s.id, 'photoFile', file);
                                    updateDriverFormField(s.id, 'photoName', file.name);
                                    e.currentTarget.value = '';
                                  }}
                                />
                              </label>
                            </div>
                          </div>

                          <button
                            type="button"
                            onClick={() => handleDriverSubmitOriginScale(s)}
                            className="w-full py-3 px-4 rounded-2xl bg-blue-600 hover:bg-blue-500 text-white font-extrabold text-xs flex items-center justify-center gap-2 shadow-sm cursor-pointer"
                          >
                            <Icon name="send" className="w-4 h-4" />
                            <span>Kirim Data Timbang & Mulai Jalan</span>
                          </button>
                        </div>
                      )}

                      {/* TAHAP 4: PENGIRIMAN & TIMBANG BONGKAR TUJUAN */}
                      {s.stage === 4 && (
                        <div className="space-y-3 text-xs">
                          <div className="bg-indigo-50 border border-indigo-200 rounded-2xl p-3 space-y-1">
                            <div className="flex justify-between">
                              <span className="text-indigo-900/75">
                                No. Surat Jalan:
                              </span>
                              <span className="font-mono font-bold text-indigo-950">
                                {s.sjNumber}
                              </span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-indigo-900/75">
                                Netto Muat Pabrik:
                              </span>
                              <span className="font-mono font-bold text-slate-900">
                                {formatNumber(s.nettoMuat)} Kg
                              </span>
                            </div>
                          </div>

                          <div>
                            <label className="block font-bold text-slate-700 mb-1">
                              Netto Bongkar Tujuan (Kg)
                            </label>
                            <input
                              type="number"
                              value={
                                scaleForm.bongkar ??
                                Math.round((s.nettoMuat || 14000) * 0.95)
                              }
                              onChange={(e) =>
                                updateDriverFormField(
                                  s.id,
                                  'bongkar',
                                  e.target.value
                                )
                              }
                              className="w-full px-3 py-2 rounded-xl border border-slate-300 font-mono font-bold text-emerald-800"
                            />
                          </div>

                          <div>
                            <label className="block font-bold text-slate-700 mb-1">
                              Foto Struk Timbang Tujuan & SJ TTD
                            </label>
                            <div className="flex items-center justify-between px-3 py-2 rounded-xl border border-dashed border-emerald-400 bg-emerald-50/40">
                              <span className="font-mono text-[11px] text-slate-700 truncate">
                                {scaleForm.unloadPhotoName || 'Belum pilih foto'}
                              </span>
                              <label className="text-emerald-700 font-bold cursor-pointer shrink-0 ml-2 flex items-center gap-1">
                                <Icon name="camera" className="w-3.5 h-3.5" />
                                <span>Upload Foto</span>
                                <input
                                  type="file"
                                  accept="image/*"
                                  className="hidden"
                                  onChange={(e) => {
                                    const file = e.target.files?.[0];
                                    if (!file) return;
                                    updateDriverFormField(s.id, 'unloadPhotoFile', file);
                                    updateDriverFormField(s.id, 'unloadPhotoName', file.name);
                                    e.currentTarget.value = '';
                                  }}
                                />
                              </label>
                            </div>
                          </div>

                          <button
                            type="button"
                            onClick={() =>
                              handleDriverSubmitDestinationScale(s)
                            }
                            className="w-full py-3 px-4 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold text-xs flex items-center justify-center gap-2 shadow-sm cursor-pointer"
                          >
                            <Icon name="check" className="w-4 h-4" />
                            <span>Upload Bukti Bongkar Tujuan</span>
                          </button>
                        </div>
                      )}

                      {/* TAHAP 5: MENUNGGU VERIFIKASI ADMIN */}
                      {s.stage === 5 && (
                        <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-3.5 text-xs space-y-1.5">
                          <div className="flex items-center gap-2 font-bold text-emerald-900">
                            <Icon
                              name="check"
                              className="w-4 h-4 text-emerald-600"
                            />
                            <span>
                              Bukti Bongkar Terkirim (
                              {formatNumber(s.nettoBongkar)} Kg)
                            </span>
                          </div>
                          <p className="text-emerald-800/85">
                            Menunggu verifikasi Admin Kantor untuk masuk ke rekap tagihan customer.
                          </p>
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </div>

            {/* Navigasi Bawah Smartphone */}
            <div className="bg-white border-t border-slate-200 px-6 py-2.5 flex items-center justify-around absolute bottom-0 inset-x-0">
              <button
                type="button"
                onClick={() => setDriverTab('tugas')}
                className={`flex flex-col items-center gap-1 text-[11px] cursor-pointer ${
                  driverTab === 'tugas'
                    ? 'text-emerald-600 font-extrabold'
                    : 'text-slate-400 hover:text-slate-700 font-medium'
                }`}
              >
                <Icon name="clipboard" className="w-5 h-5" />
                <span>Tugas Aktif</span>
              </button>

              <button
                type="button"
                onClick={() => setDriverTab('riwayat')}
                className={`flex flex-col items-center gap-1 text-[11px] cursor-pointer ${
                  driverTab === 'riwayat'
                    ? 'text-emerald-600 font-extrabold'
                    : 'text-slate-400 hover:text-slate-700 font-medium'
                }`}
              >
                <Icon name="history" className="w-5 h-5" />
                <span>Riwayat & UJ</span>
              </button>
            </div>
          </div>
        </main>

      {/* ==================================================================== */}
      {/* MODAL 4: FORM LAPOR KENDALA DI JALAN (PECAH BAN / MOGOK / DARURAT)   */}
      {/* ==================================================================== */}
      {incidentModalShipment && (
        <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-xs z-[100] flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-md overflow-hidden my-6">
            <div className="bg-gradient-to-r from-rose-600 to-orange-600 text-white px-5 py-4 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <Icon name="wrench" className="w-5 h-5 shrink-0" />
                <div>
                  <h3 className="font-extrabold text-sm">
                    Lapor Kendala di Jalan —{' '}
                    {incidentModalShipment.plateNumber}
                  </h3>
                  <p className="text-[11px] text-rose-100">
                    Supir: {incidentModalShipment.driverName} • Rute{' '}
                    {incidentModalShipment.destination}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIncidentModalShipment(null)}
                className="text-rose-100 hover:text-white cursor-pointer"
              >
                <Icon name="x" className="w-5 h-5" />
              </button>
            </div>

            <form
              onSubmit={handleSubmitIncident}
              className="p-5 space-y-3.5 text-xs"
            >
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 uppercase mb-1">
                    Kategori Kendala
                  </label>
                  <select
                    value={incidentForm.category}
                    onChange={(e) =>
                      setIncidentForm((prev) => ({
                        ...prev,
                        category: e.target.value
                      }))
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white font-bold text-slate-900"
                  >
                    <option value="Pecah Ban">Pecah Ban</option>
                    <option value="Ban Bocor / Tambal">
                      Ban Bocor / Tambal
                    </option>
                    <option value="Mesin / Mogok">Mesin / Mogok</option>
                    <option value="Laka / Macet Total">
                      Laka / Macet Total
                    </option>
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 uppercase mb-1">
                    Lokasi / Posisi KM
                  </label>
                  <input
                    type="text"
                    value={incidentForm.location}
                    onChange={(e) =>
                      setIncidentForm((prev) => ({
                        ...prev,
                        location: e.target.value
                      }))
                    }
                    placeholder="Contoh: KM 68 Tol Serang"
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 font-semibold text-slate-900"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 uppercase mb-1">
                  Opsi Penanganan & Biaya Darurat
                </label>
                <select
                  value={incidentForm.handlingType}
                  onChange={(e) =>
                    setIncidentForm((prev) => ({
                      ...prev,
                      handlingType: e.target.value,
                      costAmount:
                        e.target.value === 'Laporan Delay Saja (Tanpa Biaya)'
                          ? 0
                          : prev.costAmount || 850000
                    }))
                  }
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white font-semibold text-slate-900"
                >
                  <option value="Gunakan Ban Serep / Tambal">
                    Gunakan Ban Serep / Reimburse Tambal Ban
                  </option>
                  <option value="Butuh Transfer Dana Darurat">
                    Butuh Transfer Dana Darurat (Beli Ban / Bengkel)
                  </option>
                  <option value="Laporan Delay Saja (Tanpa Biaya)">
                    Laporan Delay Saja (Tanpa Biaya Tambahan)
                  </option>
                </select>
              </div>

              {incidentForm.handlingType !==
                'Laporan Delay Saja (Tanpa Biaya)' && (
                <div>
                  <label className="block font-bold text-slate-700 uppercase mb-1">
                    Nominal Biaya Perbaikan / Ban (Rp)
                  </label>
                  <input
                    type="number"
                    inputMode="numeric"
                    placeholder="0"
                    value={incidentForm.costAmount}
                    onChange={(e) => {
                      const raw = e.target.value;
                      setIncidentForm((prev) => ({
                        ...prev,
                        costAmount: raw === '' ? '' : raw.replace(/^0+(?=\d)/, '')
                      }));
                    }}
                    min={0}
                    step={5000}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 font-mono font-extrabold text-rose-700"
                  />
                  <span className="text-[11px] text-slate-500 mt-0.5 block">
                    Dicatat terpisah dari Uang Jalan (UJ) Borongan rutin.
                  </span>
                </div>
              )}

              <div>
                <label className="block font-bold text-slate-700 uppercase mb-1">
                  Keterangan Tambahan
                </label>
                <input
                  type="text"
                  value={incidentForm.notes}
                  onChange={(e) =>
                    setIncidentForm((prev) => ({
                      ...prev,
                      notes: e.target.value
                    }))
                  }
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-slate-800"
                />
              </div>

              <div className="grid grid-cols-2 gap-2.5 pt-1">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    Foto Ban / Kerusakan
                  </label>
                  <div className="flex items-center justify-between px-2.5 py-2 rounded-xl border border-dashed border-rose-400 bg-rose-50/60">
                    <span className="font-mono text-[10px] text-rose-900 truncate">
                      {incidentForm.damagePhotoName || 'Belum pilih foto'}
                    </span>
                    <label className="text-rose-700 font-extrabold cursor-pointer shrink-0 ml-1">
                      Pilih
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (!file) return;
                          setIncidentForm((prev) => ({
                            ...prev,
                            damagePhotoName: file.name,
                            damagePhotoFile: file
                          }));
                          e.currentTarget.value = '';
                        }}
                      />
                    </label>
                  </div>
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    Foto Nota / Bon Bengkel
                  </label>
                  <div className="flex items-center justify-between px-2.5 py-2 rounded-xl border border-dashed border-amber-400 bg-amber-50/60">
                    <span className="font-mono text-[10px] text-amber-900 truncate">
                      {incidentForm.receiptPhotoName || 'Belum pilih foto'}
                    </span>
                    <label className="text-amber-700 font-extrabold cursor-pointer shrink-0 ml-1">
                      Pilih
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (!file) return;
                          setIncidentForm((prev) => ({
                            ...prev,
                            receiptPhotoName: file.name,
                            receiptPhotoFile: file
                          }));
                          e.currentTarget.value = '';
                        }}
                      />
                    </label>
                  </div>
                </div>
              </div>

              <div className="pt-3 flex justify-end gap-2 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setIncidentModalShipment(null)}
                  className="px-4 py-2 rounded-xl border border-slate-300 font-bold text-slate-700 cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-extrabold flex items-center gap-1.5 shadow-sm cursor-pointer"
                >
                  <Icon name="alert" className="w-4 h-4" />
                  <span>Kirim Laporan Darurat</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}