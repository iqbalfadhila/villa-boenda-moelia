import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const DATA_DIR = process.env.VERCEL
  ? path.join(os.tmpdir(), 'villa-boenda-moelia')
  : path.resolve(process.cwd(), 'server', 'data');
const BOOKINGS_FILE = path.join(DATA_DIR, 'bookings.json');

export function isSupabaseConfigured() {
  const url = (process.env.SUPABASE_URL || '').trim();
  const key = (process.env.SUPABASE_SERVICE_ROLE_KEY || '').trim();
  return Boolean(url && key);
}

export function getStorageMode() {
  return isSupabaseConfigured() ? 'supabase' : 'local';
}

function readLocalBookings() {
  try {
    if (!fs.existsSync(BOOKINGS_FILE)) {
      return [];
    }
    const raw = fs.readFileSync(BOOKINGS_FILE, 'utf8');
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeLocalBookings(bookings) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  fs.writeFileSync(BOOKINGS_FILE, JSON.stringify(bookings, null, 2), 'utf8');
}

function toSupabaseRow(booking) {
  return {
    invoice_number: booking.invoiceNumber,
    villa_id: booking.villaId,
    villa_name: booking.villaName,
    price_per_night: booking.pricePerNight,
    nights: booking.nights,
    weekday_nights: booking.weekdayNights ?? 0,
    weekend_nights: booking.weekendNights ?? 0,
    guests: booking.guests,
    check_in_date: booking.checkInDate,
    check_out_date: booking.checkOutDate,
    room_total: booking.roomTotal ?? booking.amount,
    addons_total: booking.addonsTotal ?? 0,
    addons: booking.addons ?? [],
    amount: booking.amount,
    customer: booking.customer,
    status: booking.status,
    mode: booking.mode,
    payment_method: booking.paymentMethod ?? null,
    created_at: booking.createdAt,
    paid_at: booking.paidAt ?? null,
  };
}

function fromSupabaseRow(row) {
  return {
    invoiceNumber: row.invoice_number,
    villaId: row.villa_id,
    villaName: row.villa_name,
    pricePerNight: Number(row.price_per_night),
    nights: Number(row.nights),
    weekdayNights: Number(row.weekday_nights || 0),
    weekendNights: Number(row.weekend_nights || 0),
    guests: Number(row.guests),
    checkInDate: row.check_in_date,
    checkOutDate: row.check_out_date,
    roomTotal: Number(row.room_total ?? row.amount),
    addonsTotal: Number(row.addons_total || 0),
    addons: Array.isArray(row.addons) ? row.addons : [],
    amount: Number(row.amount),
    customer: row.customer,
    status: row.status,
    mode: row.mode,
    paymentMethod: row.payment_method ?? null,
    createdAt: row.created_at,
    paidAt: row.paid_at ?? null,
  };
}

async function supabaseFetch(endpoint, options = {}) {
  const baseUrl = (process.env.SUPABASE_URL || '').trim().replace(/\/$/, '');
  const serviceKey = (process.env.SUPABASE_SERVICE_ROLE_KEY || '').trim();
  const res = await fetch(`${baseUrl}/rest/v1/${endpoint}`, {
    ...options,
    headers: {
      apikey: serviceKey,
      Authorization: `Bearer ${serviceKey}`,
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
  });

  if (!res.ok) {
    const text = await res.text().catch(() => '');
    throw new Error(`Supabase error (${res.status}): ${text}`);
  }

  const text = await res.text();
  return text ? JSON.parse(text) : null;
}

export function datesOverlap(startA, endA, startB, endB) {
  return startA < endB && endA > startB;
}

export function expandDateRange(checkInDate, nights) {
  const [y, m, d] = checkInDate.split('-').map(Number);
  const dates = [];
  for (let i = 0; i < nights; i += 1) {
    const dt = new Date(Date.UTC(y, m - 1, d + i));
    dates.push(dt.toISOString().slice(0, 10));
  }
  return dates;
}

export async function saveBooking(booking) {
  if (isSupabaseConfigured()) {
    const rows = await supabaseFetch('bookings', {
      method: 'POST',
      headers: { Prefer: 'return=representation' },
      body: JSON.stringify(toSupabaseRow(booking)),
    });
    return rows?.[0] ? fromSupabaseRow(rows[0]) : booking;
  }

  const bookings = readLocalBookings();
  bookings.unshift(booking);
  writeLocalBookings(bookings);
  return booking;
}

export async function findBookingByInvoice(invoiceNumber) {
  if (isSupabaseConfigured()) {
    const rows = await supabaseFetch(
      `bookings?invoice_number=eq.${encodeURIComponent(invoiceNumber)}&limit=1`
    );
    return rows?.[0] ? fromSupabaseRow(rows[0]) : null;
  }

  const bookings = readLocalBookings();
  return bookings.find((b) => b.invoiceNumber === invoiceNumber) ?? null;
}

export async function updateBooking(invoiceNumber, updates) {
  if (isSupabaseConfigured()) {
    const patch = {};
    if (updates.status !== undefined) patch.status = updates.status;
    if (updates.paymentMethod !== undefined) patch.payment_method = updates.paymentMethod;
    if (updates.paidAt !== undefined) patch.paid_at = updates.paidAt;

    const rows = await supabaseFetch(
      `bookings?invoice_number=eq.${encodeURIComponent(invoiceNumber)}`,
      {
        method: 'PATCH',
        headers: { Prefer: 'return=representation' },
        body: JSON.stringify(patch),
      }
    );
    return rows?.[0] ? fromSupabaseRow(rows[0]) : null;
  }

  const bookings = readLocalBookings();
  const idx = bookings.findIndex((b) => b.invoiceNumber === invoiceNumber);
  if (idx === -1) return null;

  bookings[idx] = { ...bookings[idx], ...updates };
  writeLocalBookings(bookings);
  return bookings[idx];
}

export async function getPaidBookingsByVilla(villaId) {
  if (isSupabaseConfigured()) {
    const rows = await supabaseFetch(
      `bookings?villa_id=eq.${encodeURIComponent(villaId)}&status=eq.PAID&select=invoice_number,villa_id,check_in_date,check_out_date,nights,status`
    );
    return Array.isArray(rows) ? rows.map(fromSupabaseRow) : [];
  }

  const bookings = readLocalBookings();
  return bookings.filter((b) => b.villaId === villaId && b.status === 'PAID');
}
