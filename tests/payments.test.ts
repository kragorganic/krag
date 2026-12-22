import { createHmac } from "node:crypto";
import { paymentMethods } from "../src/lib/payments/config";
import { describe, it, expect, vi, afterEach } from "vitest";
import { getPaymentProvider, EsewaPaymentProvider, KhaltiPaymentProvider, CodPaymentProvider } from "../src/lib/payments";

describe("Payment Provider Abstraction", () => {
  afterEach(() => vi.unstubAllEnvs());

  it("resolves the proper provider class according to payment method key", () => {
    expect(getPaymentProvider("esewa")).toBeInstanceOf(EsewaPaymentProvider);
    expect(getPaymentProvider("khalti")).toBeInstanceOf(KhaltiPaymentProvider);
    expect(getPaymentProvider("cod")).toBeInstanceOf(CodPaymentProvider);
    expect(() => getPaymentProvider("test_card")).toThrow();
  });

  it("throws error for unsupported payment provider", () => {
    expect(() => getPaymentProvider("unsupported_method")).toThrow("Unsupported payment method");
  });

  it("initiates eSewa payment with HMAC-SHA256 signature and merchant parameters", async () => {
    vi.stubEnv("ESEWA_MERCHANT_CODE", "EPAYTEST");
    vi.stubEnv("ESEWA_SECRET_KEY", "unit-test-key");
    vi.stubEnv("ESEWA_PAYMENT_URL", "https://example.org/checkout");
    const provider = new EsewaPaymentProvider();
    const result = await provider.initiatePayment({
      orderId: "ord_123",
      orderNumber: "KRAG-2026-1001",
      amount: 5800,
      customerName: "Siddhartha Thapa",
      customerEmail: "siddhartha@example.com",
      returnUrl: "http://localhost:3000/api/payments/verify",
      failureUrl: "http://localhost:3000/checkout?error=failed",
    });

    expect(result.success).toBe(true);
    expect(result.paymentMethod).toBe("ESEWA");
    expect(result.formData).toBeDefined();
    expect(result.formData?.product_code).toBe("EPAYTEST");
    expect(result.formData?.signature).toBeDefined();
    expect(result.formData?.total_amount).toBe("5800");
  });

  it("handles Cash on Delivery initiation without fake successful charge", async () => {
    const provider = new CodPaymentProvider();
    const result = await provider.initiatePayment({
      orderId: "ord_cod_123",
      orderNumber: "KRAG-2026-1002",
      amount: 4200,
      customerName: "Prashant Karki",
      customerEmail: "prashant@example.com",
      returnUrl: "http://localhost:3000/api/payments/verify",
      failureUrl: "http://localhost:3000/checkout?error=failed",
    });

    expect(result.success).toBe(true);
    expect(result.paymentMethod).toBe("COD");

    // Verification must return PENDING status until physically delivered
    const verify = await provider.verifyPayment({ orderId: "ord_cod_123" });
    expect(verify.status).toBe("PENDING");
  });

  it("offers cash on delivery without merchant credentials", () => {
    vi.stubEnv("ESEWA_SECRET_KEY", "");
    vi.stubEnv("KHALTI_SECRET_KEY", "");
    expect(paymentMethods()).toEqual({ COD: true, ESEWA: false, KHALTI: false });
  });

  it("accepts a signed response only for its original transaction", async () => {
    vi.stubEnv("ESEWA_MERCHANT_CODE", "merchant");
    vi.stubEnv("ESEWA_SECRET_KEY", "unit-test-key");
    vi.stubEnv("ESEWA_PAYMENT_URL", "https://example.org/checkout");
    const fields = "transaction_code,status,total_amount,transaction_uuid,product_code,signed_field_names";
    const message = "transaction_code=paid,status=COMPLETE,total_amount=1,250.00,transaction_uuid=one,product_code=merchant,signed_field_names=" + fields;
    const signature = createHmac("sha256", "unit-test-key").update(message).digest("base64");
    const encodedData = Buffer.from(JSON.stringify({
      status: "COMPLETE", total_amount: "1,250.00", transaction_code: "paid",
      transaction_uuid: "one", product_code: "merchant", signed_field_names: fields, signature,
    })).toString("base64");
    const provider = new EsewaPaymentProvider();
    const result = await provider.verifyPayment({ orderId: "1", transactionId: "one", encodedData });
    expect(result.success).toBe(true);
    expect(result.amount).toBe(1250);
    expect((await provider.verifyPayment({ orderId: "2", transactionId: "two", encodedData })).success).toBe(false);
  });

  it("rejects an unsigned eSewa payment even in test mode", async () => {
    vi.stubEnv("ESEWA_MERCHANT_CODE", "EPAYTEST");
    vi.stubEnv("ESEWA_SECRET_KEY", "unit-test-key");
    vi.stubEnv("ESEWA_PAYMENT_URL", "https://example.org/checkout");
    const encodedData = Buffer.from(JSON.stringify({ status: "COMPLETE", total_amount: 10 })).toString("base64");
    const payment = await new EsewaPaymentProvider().verifyPayment({ orderId: "one", encodedData });
    expect(payment.success).toBe(false);
  });
});
