import { PaymentInitiateParams, PaymentInitiateResult, PaymentProvider, PaymentVerifyParams, PaymentVerifyResult } from "./types";

export class KhaltiPaymentProvider implements PaymentProvider {
  name = "Khalti";

  private secretKey = process.env.KHALTI_SECRET_KEY;
  private apiUrl = process.env.KHALTI_API_URL;

  async initiatePayment(params: PaymentInitiateParams): Promise<PaymentInitiateResult> {
    try {
      // Khalti amounts are in paisa (1 NPR = 100 Paisa)
      const amountInPaisa = Math.round(params.amount * 100);

      const payload = {
        return_url: `${params.returnUrl}?orderId=${params.orderId}`,
        website_url: new URL(params.returnUrl).origin,
        amount: amountInPaisa,
        purchase_order_id: params.orderId,
        purchase_order_name: `Krag Organic Order ${params.orderNumber}`,
        customer_info: {
          name: params.customerName,
          email: params.customerEmail,
          phone: params.customerPhone || "9800000000",
        },
      };

      const res = await fetch(`${this.apiUrl}/epayment/initiate/`, {
        method: "POST",
        headers: {
          Authorization: `Key ${this.secretKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (!res.ok || !data.payment_url) {
        return {
          success: false,
          paymentMethod: "KHALTI",
          message: data.detail || "Khalti payment initiation failed. Please check your Khalti API key.",
        };
      }

      return {
        success: true,
        paymentMethod: "KHALTI",
        redirectUrl: data.payment_url,
        transactionId: data.pidx,
        message: "Redirecting to Khalti payment gateway",
      };
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Network error reaching Khalti";
      return {
        success: false,
        paymentMethod: "KHALTI",
        message: `Khalti connection error: ${msg}`,
      };
    }
  }

  async verifyPayment(params: PaymentVerifyParams): Promise<PaymentVerifyResult> {
    const pidx = params.pidx || params.transactionId;
    if (!pidx || pidx.startsWith("mock_")) {
      return {
        success: false,
        status: "FAILED",
        transactionId: pidx || "UNKNOWN",
        amount: 0,
        providerRaw: {},
        message: "Invalid Khalti transaction identifier",
      };
    }

    try {
      const res = await fetch(`${this.apiUrl}/epayment/lookup/`, {
        method: "POST",
        headers: {
          Authorization: `Key ${this.secretKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ pidx }),
      });

      const data = await res.json();

      if (res.ok && data.status === "Completed" && data.pidx === pidx) {
        return {
          success: true,
          status: "PAID",
          transactionId: data.transaction_id || pidx,
          amount: (data.total_amount || 0) / 100,
          providerRaw: data,
          message: "Khalti transaction verified successfully",
        };
      }

      return {
        success: false,
        status: "FAILED",
        transactionId: pidx,
        amount: 0,
        providerRaw: data,
        message: `Khalti payment verification returned status: ${data.status || "Unknown"}`,
      };
    } catch (err: unknown) {
      const errorMsg = err instanceof Error ? err.message : "Error verifying Khalti transaction";
      return {
        success: false,
        status: "FAILED",
        transactionId: pidx,
        amount: 0,
        providerRaw: { error: errorMsg },
        message: errorMsg,
      };
    }
  }
}
