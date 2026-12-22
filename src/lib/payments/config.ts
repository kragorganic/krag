// Server only. Expose availability flags to checkout, never gateway keys.
export function paymentMethods() {
  return {
    COD: true,
    ESEWA: Boolean(process.env.ESEWA_MERCHANT_CODE && process.env.ESEWA_SECRET_KEY && process.env.ESEWA_PAYMENT_URL),
    KHALTI: Boolean(process.env.KHALTI_SECRET_KEY && process.env.KHALTI_API_URL),
  };
}
