import type { PaymentConfig } from '../types/travel';

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => {
      open: () => void;
    };
  }
}

export async function fetchPaymentConfig(): Promise<PaymentConfig> {
  try {
    const res = await fetch('/api/payments/config');
    if (!res.ok) throw new Error('Payment config unavailable');
    return (await res.json()) as PaymentConfig;
  } catch {
    return {
      razorpayConfigured: false,
      razorpayKeyId: null,
      stripeConfigured: false,
      activeProvider: null,
      currency: 'INR',
    };
  }
}

function loadRazorpayScript(): Promise<boolean> {
  if (typeof window === 'undefined') return Promise.resolve(false);
  if (window.Razorpay) return Promise.resolve(true);

  return new Promise((resolve) => {
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;
    script.onload = () => resolve(Boolean(window.Razorpay));
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

export interface RealPaymentRequest {
  purpose: 'pro_subscription' | 'hotel_booking';
  label: string;
  nights?: number;
  rooms?: number;
  pricePerNightInr?: number;
  customerName?: string;
  customerEmail?: string;
}

export interface RealPaymentResult {
  paid: boolean;
  provider: 'razorpay' | 'stripe' | 'pending_gateway';
  paymentRef?: string;
  redirected?: boolean;
  error?: string;
}

export async function startRealPayment(
  req: RealPaymentRequest,
  config: PaymentConfig
): Promise<RealPaymentResult> {
  if (config.razorpayConfigured) {
    const loaded = await loadRazorpayScript();
    if (!loaded) {
      return {
        paid: false,
        provider: 'razorpay',
        error: 'Could not load Razorpay Checkout script. Check your network connection.',
      };
    }

    const orderRes = await fetch('/api/payments/razorpay/order', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(req),
    });
    const orderData = (await orderRes.json()) as {
      orderId?: string;
      amount?: number;
      currency?: string;
      keyId?: string;
      error?: string;
    };
    if (!orderRes.ok || !orderData.orderId || !orderData.keyId) {
      return {
        paid: false,
        provider: 'razorpay',
        error: orderData.error || 'Could not create Razorpay order.',
      };
    }

    return new Promise<RealPaymentResult>((resolve) => {
      const rzp = new window.Razorpay!({
        key: orderData.keyId,
        amount: orderData.amount,
        currency: orderData.currency || 'INR',
        name: 'TRAVELVERSE',
        description: req.label,
        order_id: orderData.orderId,
        prefill: {
          name: req.customerName || '',
          email: req.customerEmail || '',
        },
        theme: { color: '#14B8A6' },
        handler: async (response: {
          razorpay_order_id?: string;
          razorpay_payment_id?: string;
          razorpay_signature?: string;
        }) => {
          try {
            const verifyRes = await fetch('/api/payments/razorpay/verify', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify(response),
            });
            const verifyData = (await verifyRes.json()) as {
              verified?: boolean;
              paymentId?: string;
              error?: string;
            };
            if (verifyRes.ok && verifyData.verified) {
              resolve({
                paid: true,
                provider: 'razorpay',
                paymentRef: verifyData.paymentId || response.razorpay_payment_id,
              });
            } else {
              resolve({
                paid: false,
                provider: 'razorpay',
                error: verifyData.error || 'Payment signature verification failed.',
              });
            }
          } catch {
            resolve({
              paid: false,
              provider: 'razorpay',
              error: 'Unable to verify payment with server.',
            });
          }
        },
        modal: {
          ondismiss: () => {
            resolve({
              paid: false,
              provider: 'razorpay',
              error: 'Payment checkout was cancelled.',
            });
          },
        },
      });
      rzp.open();
    });
  }

  if (config.stripeConfigured) {
    const res = await fetch('/api/payments/stripe/checkout', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(req),
    });
    const data = (await res.json()) as { url?: string; sessionId?: string; error?: string };
    if (!res.ok || !data.url) {
      return {
        paid: false,
        provider: 'stripe',
        error: data.error || 'Unable to start Stripe Checkout.',
      };
    }
    window.location.href = data.url;
    return {
      paid: false,
      provider: 'stripe',
      paymentRef: data.sessionId,
      redirected: true,
    };
  }

  return {
    paid: false,
    provider: 'pending_gateway',
    error:
      'Live payment keys are not configured yet. Add RAZORPAY_KEY_ID & RAZORPAY_KEY_SECRET (or STRIPE_SECRET_KEY) in Settings > Secrets to process real charges.',
  };
}
