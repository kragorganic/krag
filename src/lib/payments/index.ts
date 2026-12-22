import { CodPaymentProvider } from "./cod";
import { EsewaPaymentProvider } from "./esewa";
import { KhaltiPaymentProvider } from "./khalti";
import { PaymentProvider } from "./types";

export * from "./types";
export * from "./esewa";
export * from "./khalti";
export * from "./cod";

export function getPaymentProvider(method: string): PaymentProvider {
  switch (method.toUpperCase()) {
    case "ESEWA":
      return new EsewaPaymentProvider();
    case "KHALTI":
      return new KhaltiPaymentProvider();
    case "COD":
      return new CodPaymentProvider();
    default:
      throw new Error(`Unsupported payment method: ${method}`);
  }
}
