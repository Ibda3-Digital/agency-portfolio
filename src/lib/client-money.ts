/**
 * V2 client money (pure). Agreed price = accepted offers + signed contracts that did not come from an
 * offer (so an offer and its contract are not counted twice); when neither exists, the manually entered
 * contract value. Received = recorded payments on the client's invoices plus invoices marked paid before
 * payment tracking. Offers are priced without VAT, payments include it, so Remaining compares like with
 * like: agreed − (received minus its VAT), never below zero.
 */
import { isLegacyPaid, paidAmount, round2, balanceOf, vatPart, type InvoiceLike } from "./money";

export type ClientMoneyInput = {
  contractValue: number;
  offers: { amount: number; status: string }[];
  contracts: { amount: number; status: string; proposalId: string | null }[];
  invoices: (InvoiceLike & { id: string })[];
};

const SIGNED = ["SIGNED", "ACTIVE", "COMPLETED"];

export function clientMoney(c: ClientMoneyInput) {
  const fromOffers = c.offers.filter((o) => o.status === "ACCEPTED").reduce((s, o) => s + o.amount, 0);
  const fromContracts = c.contracts.filter((k) => SIGNED.includes(k.status) && !k.proposalId).reduce((s, k) => s + k.amount, 0);
  const computed = round2(fromOffers + fromContracts);
  const agreed = computed > 0 ? computed : round2(c.contractValue || 0);
  let received = 0, vat = 0;
  for (const inv of c.invoices) {
    const got = isLegacyPaid(inv) ? inv.total : paidAmount(inv);
    received += got; vat += vatPart(got, inv.taxRate);
  }
  received = round2(received);
  const receivedExVat = round2(received - vat);
  const owedOnInvoices = round2(c.invoices.reduce((s, i) => s + balanceOf(i), 0));
  return { agreed, agreedSource: computed > 0 ? "offers" as const : "manual" as const, received, receivedExVat, remaining: round2(Math.max(0, agreed - receivedExVat)), owedOnInvoices };
}
