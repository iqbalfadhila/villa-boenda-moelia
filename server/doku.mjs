import crypto from 'node:crypto';

export function getDokuBaseUrl(env = process.env.DOKU_ENV) {
  return env === 'production'
    ? 'https://api.doku.com'
    : 'https://api-sandbox.doku.com';
}

export function isDokuConfigured() {
  if (process.env.DOKU_MOCK_MODE === 'true') {
    return false;
  }
  const clientId = (process.env.DOKU_CLIENT_ID || '').trim();
  const secretKey = (process.env.DOKU_SECRET_KEY || '').trim();
  if (!clientId || !secretKey) {
    return false;
  }
  const isPlaceholder =
    clientId.includes('XXXX') || secretKey.includes('XXXX');
  return !isPlaceholder;
}

export function generateDigest(rawBody) {
  return crypto.createHash('sha256').update(rawBody, 'utf8').digest('base64');
}

export function generateSignature({
  clientId,
  requestId,
  requestTimestamp,
  requestTarget,
  digest,
  secretKey,
}) {
  const lines = [
    `Client-Id:${clientId}`,
    `Request-Id:${requestId}`,
    `Request-Timestamp:${requestTimestamp}`,
    `Request-Target:${requestTarget}`,
  ];
  if (digest) {
    lines.push(`Digest:${digest}`);
  }
  const componentString = lines.join('\n');
  const hmac = crypto
    .createHmac('sha256', secretKey)
    .update(componentString, 'utf8')
    .digest('base64');
  return `HMACSHA256=${hmac}`;
}

function getIsoUtcTimestamp() {
  return new Date().toISOString().replace(/\.\d{3}Z$/, 'Z');
}

export async function createDokuCheckoutPayment({
  invoiceNumber,
  amount,
  villaName,
  nights,
  lineItems,
  customer,
  callbackUrl,
  failedUrl,
}) {
  const clientId = (process.env.DOKU_CLIENT_ID || '').trim();
  const secretKey = (process.env.DOKU_SECRET_KEY || '').trim();
  const baseUrl = getDokuBaseUrl();
  const requestTarget = '/checkout/v1/payment';
  const requestId = crypto.randomUUID();
  const requestTimestamp = getIsoUtcTimestamp();

  const unitPrice = Math.round(amount / nights);
  const resolvedLineItems =
    Array.isArray(lineItems) && lineItems.length > 0
      ? lineItems
      : [
          {
            name: `${villaName} (${nights} malam)`,
            price: unitPrice,
            quantity: nights,
          },
        ];

  const payload = {
    order: {
      amount,
      invoice_number: invoiceNumber,
      currency: 'IDR',
      callback_url: callbackUrl,
      failed_url: failedUrl,
      auto_redirect: true,
      line_items: resolvedLineItems,
    },
    customer: {
      id: customer.id || invoiceNumber,
      name: customer.name,
      email: customer.email,
      phone: customer.phone,
      country: 'ID',
    },
    payment: {
      payment_due_date: 60,
    },
  };

  const rawBody = JSON.stringify(payload);
  const digest = generateDigest(rawBody);
  const signature = generateSignature({
    clientId,
    requestId,
    requestTimestamp,
    requestTarget,
    digest,
    secretKey,
  });

  const response = await fetch(`${baseUrl}${requestTarget}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Client-Id': clientId,
      'Request-Id': requestId,
      'Request-Timestamp': requestTimestamp,
      Signature: signature,
    },
    body: rawBody,
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const message =
      data?.error?.message ||
      data?.message ||
      `DOKU Checkout API error (${response.status})`;
    throw new Error(message);
  }

  const paymentUrl = data?.response?.payment?.url;
  const token = data?.response?.payment?.token;
  if (!paymentUrl) {
    throw new Error('DOKU tidak mengembalikan payment URL.');
  }

  return { paymentUrl, token };
}

export async function checkDokuOrderStatus(invoiceNumber) {
  const clientId = (process.env.DOKU_CLIENT_ID || '').trim();
  const secretKey = (process.env.DOKU_SECRET_KEY || '').trim();
  const baseUrl = getDokuBaseUrl();
  const requestTarget = `/orders/v1/status/${encodeURIComponent(invoiceNumber)}`;
  const requestId = crypto.randomUUID();
  const requestTimestamp = getIsoUtcTimestamp();

  const signature = generateSignature({
    clientId,
    requestId,
    requestTimestamp,
    requestTarget,
    secretKey,
  });

  const response = await fetch(`${baseUrl}${requestTarget}`, {
    method: 'GET',
    headers: {
      'Client-Id': clientId,
      'Request-Id': requestId,
      'Request-Timestamp': requestTimestamp,
      Signature: signature,
    },
  });

  if (!response.ok) {
    return null;
  }

  const data = await response.json().catch(() => null);
  const txStatus = String(data?.transaction?.status || '').toUpperCase();
  if (txStatus === 'SUCCESS') {
    return {
      status: 'PAID',
      paymentMethod: data?.channel?.id || data?.acquirer?.id || 'DOKU',
    };
  }
  if (txStatus === 'FAILED' || txStatus === 'EXPIRED' || txStatus === 'CANCELLED') {
    return { status: 'FAILED' };
  }
  return { status: 'PENDING' };
}

export function verifyWebhookSignature(headers, rawBody, requestTarget = '/api/doku/webhook') {
  const secretKey = (process.env.DOKU_SECRET_KEY || '').trim();
  if (!secretKey) return false;

  const clientId = headers['client-id'] || '';
  const requestId = headers['request-id'] || '';
  const requestTimestamp = headers['request-timestamp'] || '';
  const incomingSignature = headers['signature'] || '';

  if (!clientId || !requestId || !requestTimestamp || !incomingSignature) {
    return false;
  }

  const digest = generateDigest(rawBody || '');
  const expected = generateSignature({
    clientId,
    requestId,
    requestTimestamp,
    requestTarget,
    digest,
    secretKey,
  });

  const a = Buffer.from(incomingSignature);
  const b = Buffer.from(expected);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}
