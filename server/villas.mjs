export const SERVER_VILLAS = [
  {
    id: 'anggrek-utama',
    name: 'Anggrek Utama',
    pricePerNight: 2400000,
    weekendPricePerNight: 2900000,
    capacity: 15,
  },
  {
    id: 'anggrek-1',
    name: 'Anggrek 1',
    pricePerNight: 800000,
    weekendPricePerNight: 950000,
    capacity: 4,
  },
  {
    id: 'anggrek-2',
    name: 'Anggrek 2',
    pricePerNight: 650000,
    weekendPricePerNight: 800000,
    capacity: 4,
  },
  {
    id: 'anggrek-3',
    name: 'Anggrek 3',
    pricePerNight: 1100000,
    weekendPricePerNight: 1300000,
    capacity: 4,
  },
  {
    id: 'teratai',
    name: 'Teratai',
    pricePerNight: 850000,
    weekendPricePerNight: 1000000,
    capacity: 4,
  },
  {
    id: 'soka-1',
    name: 'Soka 1',
    pricePerNight: 750000,
    weekendPricePerNight: 900000,
    capacity: 4,
  },
  {
    id: 'mawar',
    name: 'Mawar',
    pricePerNight: 750000,
    weekendPricePerNight: 900000,
    capacity: 4,
  },
  {
    id: 'magnolia',
    name: 'Magnolia',
    pricePerNight: 800000,
    weekendPricePerNight: 950000,
    capacity: 3,
  },
];

export const SERVER_ADDONS = [
  {
    id: 'extra-bed',
    name: 'Extra Bed',
    price: 100000,
    pricingType: 'per_night',
    maxQty: 5,
  },
  {
    id: 'bbq-set',
    name: 'Paket BBQ & Arang',
    price: 150000,
    pricingType: 'per_stay',
    maxQty: 1,
  },
  {
    id: 'catering-pack',
    name: 'Katering Prasmanan (10 Pax)',
    price: 550000,
    pricingType: 'per_stay',
    maxQty: 1,
  },
];

export function calculateServerPricing(villa, checkInDate, nights, requestedAddons = []) {
  const [y, m, d] = checkInDate.split('-').map(Number);
  let weekdayNights = 0;
  let weekendNights = 0;

  for (let i = 0; i < nights; i += 1) {
    const dt = new Date(Date.UTC(y, m - 1, d + i));
    const day = dt.getUTCDay();
    if (day === 5 || day === 6) {
      weekendNights += 1;
    } else {
      weekdayNights += 1;
    }
  }

  const weekdayTotal = weekdayNights * villa.pricePerNight;
  const weekendTotal = weekendNights * villa.weekendPricePerNight;
  const roomTotal = weekdayTotal + weekendTotal;

  const deduped = new Map();
  if (Array.isArray(requestedAddons)) {
    for (const reqItem of requestedAddons) {
      const def = SERVER_ADDONS.find((a) => a.id === reqItem?.id);
      if (!def) continue;
      const qty = Math.min(def.maxQty, Math.max(0, Math.floor(Number(reqItem?.quantity) || 0)));
      if (qty > 0) {
        deduped.set(def.id, { def, quantity: qty });
      }
    }
  }

  const normalizedAddons = [];
  let addonsTotal = 0;
  const lineItems = [];

  if (weekdayNights > 0) {
    lineItems.push({
      name: `${villa.name} (Weekday)`,
      price: villa.pricePerNight,
      quantity: weekdayNights,
    });
  }
  if (weekendNights > 0) {
    lineItems.push({
      name: `${villa.name} (Weekend)`,
      price: villa.weekendPricePerNight,
      quantity: weekendNights,
    });
  }

  for (const { def, quantity } of deduped.values()) {
    const multiplier = def.pricingType === 'per_night' ? nights : 1;
    const subtotal = def.price * quantity * multiplier;
    addonsTotal += subtotal;
    normalizedAddons.push({
      id: def.id,
      name: def.name,
      price: def.price,
      pricingType: def.pricingType,
      quantity,
      subtotal,
    });
    lineItems.push({
      name:
        def.pricingType === 'per_night'
          ? `${def.name} (${quantity}x · ${nights} malam)`
          : def.name,
      price: def.price,
      quantity: quantity * multiplier,
    });
  }

  return {
    weekdayNights,
    weekendNights,
    weekdayTotal,
    weekendTotal,
    roomTotal,
    addonsTotal,
    totalAmount: roomTotal + addonsTotal,
    normalizedAddons,
    lineItems,
  };
}
