import { useCallback, useEffect, useMemo, useState } from "react";
import Banknote from "lucide-react/dist/esm/icons/banknote.js";
import CheckCircle2 from "lucide-react/dist/esm/icons/check-circle-2.js";
import CreditCard from "lucide-react/dist/esm/icons/credit-card.js";
import FileText from "lucide-react/dist/esm/icons/file-text.js";
import Gift from "lucide-react/dist/esm/icons/gift.js";
import ReceiptText from "lucide-react/dist/esm/icons/receipt-text.js";
import Search from "lucide-react/dist/esm/icons/search.js";
import X from "lucide-react/dist/esm/icons/x.js";
import { apiFetch, displayError, jsonBody } from "../../lib/api";

const billsPage = "grid max-w-[1160px] gap-5";
const billsSummary = "grid grid-cols-2 overflow-hidden border border-(--manage-line) rounded-xl bg-(--manage-surface) min-[901px]:grid-cols-4";
const billsSummaryItem = "flex min-h-[74px] items-center gap-3 border-b border-(--manage-line) p-[13px] min-[901px]:min-h-[86px] min-[901px]:border-b-0 min-[901px]:border-r min-[901px]:p-[18px] [&:nth-child(2n)]:border-r-0 [&:nth-last-child(-n+2)]:border-b-0 [&>span]:grid [&>span]:size-[38px] [&>span]:shrink-0 [&>span]:place-items-center [&>span]:rounded-lg [&>span]:bg-primary-soft [&>span]:text-primary max-[900px]:[&>span]:hidden";
const billsCard = "overflow-hidden rounded-xl border border-(--manage-line) bg-(--manage-surface)";
const billsToolbar = "flex items-stretch justify-between gap-4 px-6 py-3 pb-[18px] max-[620px]:flex-col max-[620px]:gap-[10px] max-[620px]:px-[14px] max-[620px]:py-[10px]";
const billsTabs = "flex gap-[5px] max-[620px]:order-2 max-[620px]:grid max-[620px]:grid-cols-3 max-[620px]:overflow-hidden max-[620px]:rounded-md max-[620px]:border max-[620px]:border-(--manage-line)";
const billsTab = "min-h-[37px] rounded-md border border-transparent px-3 text-xs font-bold text-(--manage-muted) cursor-pointer max-[620px]:min-h-[40px] max-[620px]:rounded-none max-[620px]:border-0 max-[620px]:border-r max-[620px]:border-(--manage-line) max-[620px]:last:border-r-0 [&.is-active]:border-primary [&.is-active]:bg-primary-soft [&.is-active]:text-primary";
const billsSearch = "flex w-[260px] min-h-[39px] items-center gap-2 rounded-md border border-(--manage-line) px-[11px] text-(--manage-muted) max-[620px]:order-1 max-[620px]:w-full";
const billsTable = "grid border-t border-(--manage-line) max-[620px]:overflow-visible max-[620px]:border-t-0";
const billsGrid = "grid grid-cols-[minmax(210px,1.5fr)_minmax(110px,.8fr)_70px_120px_120px_58px] items-center gap-[14px] px-6 py-[13px] max-[900px]:min-w-[820px]";
const billsRow = "grid min-h-[68px] grid-cols-[minmax(210px,1.5fr)_minmax(110px,.8fr)_70px_120px_120px_58px] items-center gap-[14px] border-0 border-t border-(--manage-line) bg-transparent px-6 text-left text-xs text-(--manage-ink) cursor-pointer hover:bg-surface-subtle max-[900px]:min-w-[820px] max-[620px]:min-w-0 max-[620px]:min-h-0 max-[620px]:grid-cols-[minmax(0,1fr)_auto] max-[620px]:gap-x-3 max-[620px]:gap-y-1 max-[620px]:px-[14px]";
const billsStatus = "inline-flex w-max rounded-full px-[9px] py-[5px] text-[10px] font-extrabold [&.is-open]:bg-[#fff2cf] [&.is-open]:text-[#8f6711] [&.is-paid]:bg-success-soft [&.is-paid]:text-success [&.is-complimentary]:bg-success-soft [&.is-complimentary]:text-success [&.is-voided]:bg-danger-soft [&.is-voided]:text-danger [&.is-refunded]:bg-danger-soft [&.is-refunded]:text-danger";
const billsEmpty = "grid min-h-[230px] place-items-center content-center gap-2 p-7 text-center text-(--manage-muted)";
const billsBackdrop = "fixed inset-0 z-[70] grid justify-items-end bg-[rgba(7,17,30,.60)]";
const billsDrawer = "grid h-dvh w-[560px] min-h-0 grid-rows-[auto_1fr_auto] border-l border-(--manage-line) bg-(--manage-surface) shadow-lg max-[620px]:w-full";
const billsDrawerBody = "grid min-h-0 content-start gap-5 overflow-y-auto overscroll-contain px-6 py-5 max-[620px]:px-[17px]";
const billsDrawerHeader = "flex items-start justify-between gap-4 border-b border-(--manage-line) px-6 py-[21px] max-[620px]:px-[17px]";
const billsField = "min-h-[40px] w-full rounded-md border border-(--manage-line) bg-(--manage-surface) px-[10px] text-(--manage-ink)";

type BillItem = {
  id: number;
  name: string;
  quantity: number;
  unitPrice: string;
  note: string;
};
type BillOrder = {
  id: number;
  number: number;
  status: string;
  total: string;
  createdAt: string;
  items: BillItem[];
};
type Payment = {
  id: number;
  method: string;
  status: string;
  amount: string;
  reference: string;
  paidAt: string;
};
type ReceiptSnapshot = {
  business?: { name?: string; address?: string; phone?: string };
};
type Receipt = {
  number: string;
  issuedAt: string;
  snapshot: ReceiptSnapshot;
};
type Bill = {
  id: number;
  publicIdentifier: string;
  number: string;
  status: string;
  table: string;
  customerName: string;
  customerPhone: string;
  subtotal: string;
  taxAmount: string;
  serviceChargeAmount: string;
  discountAmount: string;
  finalTotal: string;
  openedAt: string;
  paidAt: string | null;
  receipt: Receipt | null;
  loyaltyRewarded: boolean;
  payments: Payment[];
  orders: BillOrder[];
};
type Scope = "open" | "paid" | "closed";
type Summary = {
  open: number;
  openTotal: string;
  paidToday: number;
  paidTodayTotal: string;
};
type LoyaltyProgram = {
  isActive: boolean;
  programType?: "rewards" | "points" | "stamps";
};

const statusLabel: Record<string, string> = {
  open: "Open",
  paid: "Paid",
  complimentary: "Complimentary",
  voided: "Voided",
  refunded: "Refunded",
};
const paymentLabel: Record<string, string> = {
  cash: "Cash",
  online: "Online",
  complimentary: "Complimentary",
};
const money = (value: string | number) => Number(value || 0).toFixed(2);

function receiptHtml(bill: Bill) {
  const escape = (value: unknown) =>
    String(value ?? "").replace(
      /[&<>'"]/g,
      (character) =>
        ({
          "&": "&amp;",
          "<": "&lt;",
          ">": "&gt;",
          "'": "&#39;",
          '"': "&quot;",
        })[character] || character,
    );
  const business = bill.receipt?.snapshot.business;
  const issuedAt = new Date(bill.paidAt || bill.openedAt);
  const issuedAtLabel = issuedAt.toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" });
  const payment = bill.payments[0];
  const items = bill.orders
    .flatMap((order) => order.items)
    .map(
      (item) =>
        `<tr><td>${escape(item.name)}${item.note ? `<small>${escape(item.note)}</small>` : ""}</td><td>${item.quantity}</td><td>Rs. ${money(Number(item.unitPrice) * item.quantity)}</td></tr>`,
    )
    .join("");
  const optionalCharges = [
    Number(bill.serviceChargeAmount) ? `<tr><td colspan="2">Service charge</td><td>Rs. ${money(bill.serviceChargeAmount)}</td></tr>` : "",
    Number(bill.discountAmount) ? `<tr><td colspan="2">Discount</td><td>− Rs. ${money(bill.discountAmount)}</td></tr>` : "",
  ].join("");
  return `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${escape(bill.receipt?.number || bill.number)}</title><style>@page{size:80mm auto;margin:7mm}*{box-sizing:border-box}body{width:66mm;margin:0 auto;color:#151515;background:#fff;font:12px/1.4 Arial,Helvetica,sans-serif}.receipt-header{text-align:center}.receipt-header h1{margin:0 0 5px;font-size:21px;line-height:1.15;letter-spacing:-.2px}.receipt-header p{margin:1px 0;color:#292929}.rule{margin:15px 0;border:0;border-top:2px dotted #3d3d3d}.meta{display:grid;gap:3px}.meta-row{display:flex;justify-content:space-between;gap:12px}.meta-row span:last-child{text-align:right}.items{width:100%;border-collapse:collapse}.items th{padding:0 0 8px;text-align:left;font-size:11px;font-weight:500}.items th:nth-child(2),.items td:nth-child(2){width:12%;text-align:center}.items th:last-child,.items td:last-child{width:31%;text-align:right}.items td{padding:4px 0;vertical-align:top}.items small{display:block;margin-top:1px;color:#555;font-size:10px}.summary{width:100%;border-collapse:collapse}.summary td{padding:3px 0}.summary td:last-child{text-align:right}.summary .grand td{padding-top:9px;border-top:1px solid #222;font-size:18px;font-weight:800}.vat-note{margin:6px 0 0;color:#555;font-size:10px;text-align:right}.payment{margin:11px 0 0;text-align:center;font-size:11px}.payment strong{font-size:12px}.thanks{margin:16px 0 0;text-align:center;font-size:15px;font-weight:800;letter-spacing:.2px}.receipt-number{margin-top:9px;text-align:center;color:#555;font-size:10px}@media print{body{width:auto}.receipt-header h1{font-size:20px}}</style></head><body><header class="receipt-header"><h1>${escape(business?.name || "Receipt")}</h1>${business?.address ? `<p>${escape(business.address)}</p>` : ""}${business?.phone ? `<p>Tel: ${escape(business.phone)}</p>` : ""}</header><hr class="rule"><section class="meta"><div class="meta-row"><span>Receipt: ${escape(bill.receipt?.number || bill.number)}</span><span>${escape(bill.table)}</span></div><div class="meta-row"><span>${escape(issuedAtLabel)}</span><span>${escape(statusLabel[bill.status] || bill.status)}</span></div></section><hr class="rule"><table class="items"><thead><tr><th>Name</th><th>Qty</th><th>Price</th></tr></thead><tbody>${items}</tbody></table><hr class="rule"><table class="summary"><tbody><tr><td colspan="2">Subtotal</td><td>Rs. ${money(bill.subtotal)}</td></tr>${optionalCharges}<tr class="grand"><td colspan="2">Total</td><td>Rs. ${money(bill.finalTotal)}</td></tr></tbody></table><p class="vat-note">Prices include 13% VAT.</p>${payment ? `<p class="payment"><strong>Paid by ${escape(paymentLabel[payment.method] || payment.method)}</strong>${payment.reference ? `<br>${escape(payment.reference)}` : ""}</p>` : ""}<p class="thanks">THANK YOU!</p><p class="receipt-number">${escape(bill.receipt?.number || bill.number)}</p></body></html>`;
}

export function HospitalityBills({
  organizationId,
  role,
}: {
  organizationId: number;
  role: string;
}) {
  const canManageBills = role === "owner" || role === "manager";
  const [scope, setScope] = useState<Scope>("open");
  const [bills, setBills] = useState<Bill[]>([]);
  const [summary, setSummary] = useState<Summary>({
    open: 0,
    openTotal: "0",
    paidToday: 0,
    paidTodayTotal: "0",
  });
  const [loyalty, setLoyalty] = useState<LoyaltyProgram>({ isActive: false });
  const [selected, setSelected] = useState<Bill | null>(null);
  const [query, setQuery] = useState("");
  const [serviceCharge, setServiceCharge] = useState("0.00");
  const [discount, setDiscount] = useState("0.00");
  const [method, setMethod] = useState("cash");
  const [reference, setReference] = useState("");
  const [reason, setReason] = useState("");
  const [memberCode, setMemberCode] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const data = await apiFetch<{
        bills: Bill[];
        summary: Summary;
        loyalty: LoyaltyProgram;
      }>(`/api/organizations/${organizationId}/venue/bills/?scope=${scope}`);
      setBills(data.bills);
      setSummary(data.summary);
      setLoyalty(data.loyalty);
    } catch (cause) {
      setError(displayError(cause));
    } finally {
      setLoading(false);
    }
  }, [organizationId, scope]);
  useEffect(() => {
    void load();
  }, [load]);

  const visibleBills = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return needle
      ? bills.filter((bill) =>
          `${bill.number} ${bill.table} ${bill.customerName} ${bill.customerPhone}`
            .toLowerCase()
            .includes(needle),
        )
      : bills;
  }, [bills, query]);

  function openBill(bill: Bill) {
    setSelected(bill);
    setServiceCharge(bill.serviceChargeAmount);
    setDiscount(bill.discountAmount);
    setMethod("cash");
    setReference("");
    setReason("");
    setMemberCode("");
    setError("");
    setNotice("");
  }

  async function mutate(
    action: string,
    extra: Record<string, unknown> = {},
    close = true,
  ) {
    if (!selected) return false;
    setSaving(true);
    setError("");
    setNotice("");
    try {
      await apiFetch(`/api/organizations/${organizationId}/venue/bills/`, {
        method: "PATCH",
        body: jsonBody({ id: selected.id, action, ...extra }),
      });
      setNotice(
        action === "settle"
          ? "Payment recorded and receipt created."
          : action === "refund"
            ? "Refund recorded."
            : action === "void"
              ? "Bill voided."
              : action === "loyalty_award"
                ? "Loyalty credit added."
                : "Bill updated.",
      );
      if (close) setSelected(null);
      await load();
      return true;
    } catch (cause) {
      setError(displayError(cause));
      return false;
    } finally {
      setSaving(false);
    }
  }

  async function saveCharges(close = true) {
    return mutate(
      "update",
      {
        taxAmount: "0.00",
        serviceChargeAmount: serviceCharge,
        discountAmount: discount,
        reason: reason || "Bill charges updated",
      },
      close,
    );
  }

  async function settle() {
    if (!selected) return;
    setSaving(true);
    setError("");
    setNotice("");
    try {
      if (canManageBills) {
        await apiFetch(`/api/organizations/${organizationId}/venue/bills/`, {
          method: "PATCH",
          body: jsonBody({
            id: selected.id,
            action: "update",
            taxAmount: "0.00",
            serviceChargeAmount: serviceCharge,
            discountAmount: discount,
            reason: reason || "Final charges confirmed",
          }),
        });
      }
      await apiFetch(`/api/organizations/${organizationId}/venue/bills/`, {
        method: "PATCH",
        body: jsonBody({
          id: selected.id,
          action: "settle",
          method,
          reference,
        }),
      });
      setSelected(null);
      setNotice("Payment recorded and receipt created.");
      await load();
    } catch (cause) {
      setError(displayError(cause));
    } finally {
      setSaving(false);
    }
  }

  function printReceipt(bill: Bill) {
    const receiptWindow = window.open(
      "",
      "_blank",
      "width=440,height=720",
    );
    if (!receiptWindow) {
      setError("Allow pop-ups to print this receipt.");
      return;
    }
    // `noopener` on an about:blank popup makes Chrome detach the new window
    // before its document can be populated, leaving staff with a blank tab.
    // This page is generated locally and contains no external navigation.
    try {
      receiptWindow.opener = null;
      receiptWindow.document.open();
      receiptWindow.document.write(receiptHtml(bill));
      receiptWindow.document.close();
      let printed = false;
      const printWhenReady = () => {
        if (printed || receiptWindow.closed) return;
        printed = true;
        receiptWindow.focus();
        receiptWindow.print();
      };
      receiptWindow.addEventListener("load", () => window.setTimeout(printWhenReady, 100), { once: true });
      // Some browsers mark an about:blank window as loaded before the listener
      // is attached, so keep a small ready-state fallback.
      if (receiptWindow.document.readyState === "complete") window.setTimeout(printWhenReady, 100);
    } catch {
      receiptWindow.close();
      setError("We could not prepare this receipt. Please try again.");
    }
  }

  return (
    <div className={billsPage}>
      {error ? (
        <div className="manage-alert flex items-center justify-between gap-3 border border-red-200 rounded-md bg-red-50 p-3 text-red-800 text-xs [&.is-success]:border-emerald-200 [&.is-success]:bg-emerald-50 [&.is-success]:text-emerald-700 [&_.manage-button]:min-h-[30px] [&_.manage-button]:px-2.5 [&_.manage-button]:py-1.5 [&_.manage-button]:text-xs" role="alert">
          {error}
        </div>
      ) : null}
      {notice ? (
        <div className="manage-alert is-success flex items-center justify-between gap-3 border border-red-200 rounded-md bg-red-50 p-3 text-red-800 text-xs [&.is-success]:border-emerald-200 [&.is-success]:bg-emerald-50 [&.is-success]:text-emerald-700 [&_.manage-button]:min-h-[30px] [&_.manage-button]:px-2.5 [&_.manage-button]:py-1.5 [&_.manage-button]:text-xs" role="status">
          {notice}
        </div>
      ) : null}

      <section
        className={billsSummary}
        aria-label="Billing summary"
      >
        <article className={billsSummaryItem}>
          <span>
            <FileText size={18} />
          </span>
          <div>
            <small>Open bills</small>
            <strong>{summary.open}</strong>
          </div>
        </article>
        <article className={billsSummaryItem}>
          <span>
            <ReceiptText size={18} />
          </span>
          <div>
            <small>Open value</small>
            <strong>Rs. {money(summary.openTotal)}</strong>
          </div>
        </article>
        <article className={billsSummaryItem}>
          <span>
            <CheckCircle2 size={18} />
          </span>
          <div>
            <small>Paid today</small>
            <strong>{summary.paidToday}</strong>
          </div>
        </article>
        <article className={billsSummaryItem}>
          <span>
            <Banknote size={18} />
          </span>
          <div>
            <small>Collected today</small>
            <strong>Rs. {money(summary.paidTodayTotal)}</strong>
          </div>
        </article>
      </section>

      <section className={billsCard}>
        <header className="px-6 pt-5 pb-3 max-[620px]:px-[14px]">
          <div>
            <h2 className="m-0 type-card-title! text-(--manage-ink)">Bills</h2>
            <p className="mt-1 mb-0 text-xs text-(--manage-muted)">Settle a whole table session and keep its receipt history.</p>
          </div>
        </header>
        <div className={billsToolbar}>
          <nav className={billsTabs} aria-label="Bill status">
            <button
              className={`${billsTab} ${scope === "open" ? "is-active" : ""}`}
              onClick={() => setScope("open")}
            >
              Open
            </button>
            <button
              className={`${billsTab} ${scope === "paid" ? "is-active" : ""}`}
              onClick={() => setScope("paid")}
            >
              Paid
            </button>
            <button
              className={`${billsTab} ${scope === "closed" ? "is-active" : ""}`}
              onClick={() => setScope("closed")}
            >
              Voided & refunded
            </button>
          </nav>
          <label className={billsSearch}>
            <Search size={16} />
            <input
              className="w-full border-0 bg-transparent outline-0 text-xs text-(--manage-ink)"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search bill or table"
              aria-label="Search bills"
            />
          </label>
        </div>
        <div
          className={billsTable}
          role="table"
          aria-label={`${scope} bills`}
        >
          <div className={`${billsGrid} max-[620px]:hidden text-[10px] font-extrabold tracking-[0.06em] text-(--manage-muted) uppercase`} role="row">
            <span>Bill</span>
            <span>Table</span>
            <span>Orders</span>
            <span>Status</span>
            <span>Total</span>
            <span aria-hidden="true" />
          </div>
          {visibleBills.map((bill) => (
            <button
              type="button"
              role="row"
              key={bill.id}
              className={billsRow}
              onClick={() => openBill(bill)}
            >
              <span>
                <strong>{bill.number}</strong>
                <small>
                  {new Date(bill.paidAt || bill.openedAt).toLocaleString()}
                </small>
              </span>
              <span>{bill.table}</span>
              <span>{bill.orders.length}</span>
              <span>
                <em className={`${billsStatus} is-${bill.status}`}>
                  {statusLabel[bill.status]}
                </em>
              </span>
              <span>
                <strong>Rs. {money(bill.finalTotal)}</strong>
              </span>
              <span>View</span>
            </button>
          ))}
          {!loading && !visibleBills.length ? (
            <div className={billsEmpty}>
              <ReceiptText size={42} />
              <strong>
                {scope === "open"
                  ? "No open bills"
                  : scope === "paid"
                    ? "No paid bills yet"
                    : "No voided or refunded bills"}
              </strong>
              <p>
                {scope === "open"
                  ? "A bill appears after a waiter verifies the first order for a table."
                  : "Bills will remain here for review and receipt reprinting."}
              </p>
            </div>
          ) : null}
        </div>
      </section>

      {selected ? (
        <div className={billsBackdrop} role="presentation">
          <section
            className={billsDrawer}
            role="dialog"
            aria-modal="true"
            aria-labelledby="bill-drawer-title"
          >
            <header className={billsDrawerHeader}>
              <div>
                <small className="text-[10px] font-extrabold tracking-[0.08em] text-(--manage-muted)">{selected.table.toUpperCase()}</small>
                <h2 className="mt-1 mb-0.5 type-card-title! text-(--manage-ink)" id="bill-drawer-title">{selected.number}</h2>
                <p className="m-0 text-xs text-(--manage-muted)">
                  {selected.orders.length} order
                  {selected.orders.length === 1 ? "" : "s"} in this table
                  session
                </p>
              </div>
              <button
                type="button"
                className="border-0 bg-transparent text-(--manage-muted) cursor-pointer"
                onClick={() => setSelected(null)}
                aria-label="Close bill"
              >
                <X size={20} />
              </button>
            </header>
            <div className={billsDrawerBody}>
              <section className="grid gap-[10px]">
                <h3 className="m-0 mb-[10px] text-sm text-(--manage-ink)">Order details</h3>
                {selected.orders.map((order) => (
                  <article className="overflow-hidden rounded-md border border-(--manage-line)" key={order.id}>
                    <header className="flex items-start justify-between gap-3 px-3 py-[10px] bg-surface-subtle text-(--manage-ink) text-[11px]">
                      <strong>Order #{order.number}</strong>
                      <small>
                        {new Date(order.createdAt).toLocaleTimeString([], {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </small>
                    </header>
                    {order.items.map((item) => (
                      <div className="flex items-start justify-between gap-3 border-t border-(--manage-line) px-3 py-[10px] text-xs text-(--manage-ink)" key={item.id}>
                        <span>
                          {item.quantity}× {item.name}
                          {item.note ? <small>{item.note}</small> : null}
                        </span>
                        <strong>
                          Rs. {money(Number(item.unitPrice) * item.quantity)}
                        </strong>
                      </div>
                    ))}
                  </article>
                ))}
              </section>
              <section className="grid gap-[9px] border-y border-(--manage-line) py-[17px]">
                <div className="flex items-center justify-between gap-4 text-xs text-(--manage-muted)">
                  <span>Subtotal</span>
                  <strong>Rs. {money(selected.subtotal)}</strong>
                </div>
                {selected.status === "open" && canManageBills ? (
                  <>
                    <label className="flex items-center justify-between gap-4 text-xs text-(--manage-muted)">
                      <span>Service charge</span>
                      <input
                        className="w-[120px] min-h-[37px] rounded-md border border-(--manage-line) bg-(--manage-surface) px-[9px] text-right text-(--manage-ink)"
                        type="number"
                        min="0"
                        step="0.01"
                        value={serviceCharge}
                        onChange={(event) =>
                          setServiceCharge(event.target.value)
                        }
                      />
                    </label>
                    <label className="flex items-center justify-between gap-4 text-xs text-(--manage-muted)">
                      <span>Discount</span>
                      <input
                        className="w-[120px] min-h-[37px] rounded-md border border-(--manage-line) bg-(--manage-surface) px-[9px] text-right text-(--manage-ink)"
                        type="number"
                        min="0"
                        step="0.01"
                        value={discount}
                        onChange={(event) => setDiscount(event.target.value)}
                      />
                    </label>
                  </>
                ) : (
                  <>
                    <div className="flex items-center justify-between gap-4 text-xs text-(--manage-muted)">
                      <span>Service charge</span>
                      <strong>Rs. {money(selected.serviceChargeAmount)}</strong>
                    </div>
                    <div className="flex items-center justify-between gap-4 text-xs text-(--manage-muted)">
                      <span>Discount</span>
                      <strong>− Rs. {money(selected.discountAmount)}</strong>
                    </div>
                  </>
                )}
                <div className="mt-1 flex items-center justify-between gap-4 border-t border-(--manage-line) pt-[13px] text-xs font-bold text-(--manage-ink)">
                  <span>Final total</span>
                  <strong>
                    Rs.{" "}
                    {selected.status === "open" && canManageBills
                      ? money(
                          Number(selected.subtotal) +
                            Number(serviceCharge || 0) -
                            Number(discount || 0),
                        )
                      : money(selected.finalTotal)}
                  </strong>
                </div>
              </section>
              {selected.status === "open" ? (
                <section className="grid gap-3">
                  <h3 className="m-0 mb-[10px] text-sm text-(--manage-ink)">Collect payment</h3>
                  <div className="grid grid-cols-3 gap-2 max-[620px]:grid-cols-1">
                    <button
                      className={`flex min-h-[44px] items-center justify-center gap-[6px] rounded-md border border-(--manage-line) text-[11px] font-bold text-(--manage-muted) cursor-pointer ${method === "cash" ? "is-active border-primary bg-primary-soft text-primary" : "bg-transparent"}`}
                      onClick={() => setMethod("cash")}
                    >
                      <Banknote size={17} />
                      Cash
                    </button>
                    <button
                      className={`flex min-h-[44px] items-center justify-center gap-[6px] rounded-md border border-(--manage-line) text-[11px] font-bold text-(--manage-muted) cursor-pointer ${method === "online" ? "is-active border-primary bg-primary-soft text-primary" : "bg-transparent"}`}
                      onClick={() => setMethod("online")}
                    >
                      <CreditCard size={17} />
                      Online
                    </button>
                    {canManageBills ? <button
                      className={`flex min-h-[44px] items-center justify-center gap-[6px] rounded-md border border-(--manage-line) text-[11px] font-bold text-(--manage-muted) cursor-pointer ${method === "complimentary" ? "is-active border-primary bg-primary-soft text-primary" : "bg-transparent"}`}
                      onClick={() => setMethod("complimentary")}
                    >
                      <CheckCircle2 size={17} />
                      Complimentary
                    </button> : null}
                  </div>
                  <label className="grid gap-[6px] text-[11px] font-bold text-(--manage-ink)">
                    Payment reference <small>optional</small>
                    <input
                      className={billsField}
                      value={reference}
                      onChange={(event) => setReference(event.target.value)}
                      placeholder="Transaction or note reference"
                    />
                  </label>
                  {canManageBills ? <label className="grid gap-[6px] text-[11px] font-bold text-(--manage-ink)">
                    Change reason <small>recommended for discounts</small>
                    <input
                      className={billsField}
                      value={reason}
                      onChange={(event) => setReason(event.target.value)}
                      placeholder="Why were charges changed?"
                    />
                  </label> : null}
                </section>
              ) : (
                <>
                  <section className="grid justify-items-start gap-[7px]">
                    <em className={`${billsStatus} is-${selected.status}`}>
                      {statusLabel[selected.status]}
                    </em>
                    {selected.payments.map((payment) => (
                      <p key={payment.id}>
                        {paymentLabel[payment.method] || payment.method} · Rs.{" "}
                        {money(payment.amount)}
                        {payment.reference ? ` · ${payment.reference}` : ""}
                      </p>
                    ))}
                    {selected.receipt ? (
                      <strong>{selected.receipt.number}</strong>
                    ) : null}
                  </section>
                  {canManageBills && (selected.status === "paid" ||
                  selected.status === "complimentary") ? (
                    <label className="grid gap-[7px] text-sm font-bold text-(--manage-ink)">
                      Refund reason <small>required</small>
                      <input
                        className={billsField}
                        value={reason}
                        onChange={(event) => setReason(event.target.value)}
                        placeholder="Why is this bill being refunded?"
                      />
                    </label>
                  ) : null}
                  {canManageBills && selected.status === "paid" && loyalty.isActive ? (
                    <section className="grid gap-[9px] border-t border-(--manage-line) pt-4">
                      <h3 className="m-0 text-sm text-(--manage-ink)">Loyalty</h3>
                      {selected.loyaltyRewarded ? (
                        <p>
                          <CheckCircle2 size={16} /> Loyalty credit has already
                          been added for this bill.
                        </p>
                      ) : (
                        <div className="grid grid-cols-[1fr_auto] gap-2 max-[620px]:grid-cols-1">
                          <input
                            className={billsField}
                            value={memberCode}
                            onChange={(event) =>
                              setMemberCode(event.target.value)
                            }
                            placeholder="Scan or enter member code"
                          />
                          <button
                            className="manage-button inline-flex min-h-8 items-center justify-center gap-2 rounded border border-(--manage-line) bg-(--manage-surface) px-3 py-1.5 text-sm font-normal text-(--manage-ink) no-underline cursor-pointer [&.is-primary]:border-(--manage-accent) [&.is-primary]:bg-(--manage-accent) [&.is-primary]:text-white [&.is-danger]:border-red-200 [&.is-danger]:text-red-700 disabled:cursor-wait disabled:opacity-60"
                            type="button"
                            disabled={saving || !memberCode.trim()}
                            onClick={() =>
                              void mutate("loyalty_award", {
                                memberId: memberCode,
                              })
                            }
                          >
                            <Gift size={16} /> Add{" "}
                            {loyalty.programType === "stamps"
                              ? "stamp"
                              : loyalty.programType === "points"
                                ? "points"
                                : "reward"}
                          </button>
                        </div>
                      )}
                    </section>
                  ) : null}
                </>
              )}
            </div>
            <footer className="flex items-center gap-[9px] border-t border-(--manage-line) px-6 py-[14px] max-[620px]:grid max-[620px]:grid-cols-2 max-[620px]:px-[17px] [&_.manage-button]:max-[620px]:w-full [&>span]:flex-1 [&>span]:max-[620px]:hidden">
              {selected.status === "open" ? (
                <>
                  {canManageBills ? <button
                    className="manage-button is-danger inline-flex min-h-8 items-center justify-center gap-2 rounded border border-(--manage-line) bg-(--manage-surface) px-3 py-1.5 text-sm font-normal text-(--manage-ink) no-underline cursor-pointer [&.is-primary]:border-(--manage-accent) [&.is-primary]:bg-(--manage-accent) [&.is-primary]:text-white [&.is-danger]:border-red-200 [&.is-danger]:text-red-700 disabled:cursor-wait disabled:opacity-60"
                    type="button"
                    disabled={saving || reason.trim().length < 3}
                    onClick={() => void mutate("void", { reason })}
                  >
                    Void bill
                  </button> : null}
                  <span />
                  {canManageBills ? <button
                    className="manage-button inline-flex min-h-8 items-center justify-center gap-2 rounded border border-(--manage-line) bg-(--manage-surface) px-3 py-1.5 text-sm font-normal text-(--manage-ink) no-underline cursor-pointer [&.is-primary]:border-(--manage-accent) [&.is-primary]:bg-(--manage-accent) [&.is-primary]:text-white [&.is-danger]:border-red-200 [&.is-danger]:text-red-700 disabled:cursor-wait disabled:opacity-60"
                    type="button"
                    disabled={saving}
                    onClick={() => void saveCharges()}
                  >
                    Save charges
                  </button> : null}
                  <button
                    className="manage-button is-primary inline-flex min-h-8 items-center justify-center gap-2 rounded border border-(--manage-line) bg-(--manage-surface) px-3 py-1.5 text-sm font-normal text-(--manage-ink) no-underline cursor-pointer [&.is-primary]:border-(--manage-accent) [&.is-primary]:bg-(--manage-accent) [&.is-primary]:text-white [&.is-danger]:border-red-200 [&.is-danger]:text-red-700 disabled:cursor-wait disabled:opacity-60"
                    type="button"
                    disabled={saving}
                    onClick={() => void settle()}
                  >
                    {saving
                      ? "Saving…"
                      : `Collect ${method === "complimentary" ? "as complimentary" : "payment"}`}
                  </button>
                </>
              ) : (
                <>
                  {canManageBills ? <button
                    className="manage-button is-danger inline-flex min-h-8 items-center justify-center gap-2 rounded border border-(--manage-line) bg-(--manage-surface) px-3 py-1.5 text-sm font-normal text-(--manage-ink) no-underline cursor-pointer [&.is-primary]:border-(--manage-accent) [&.is-primary]:bg-(--manage-accent) [&.is-primary]:text-white [&.is-danger]:border-red-200 [&.is-danger]:text-red-700 disabled:cursor-wait disabled:opacity-60"
                    type="button"
                    disabled={
                      saving ||
                      reason.trim().length < 3 ||
                      selected.status === "refunded" ||
                      selected.status === "voided"
                    }
                    onClick={() => void mutate("refund", { reason })}
                  >
                    Refund
                  </button> : null}
                  <span />
                  <button
                    className="manage-button is-primary inline-flex min-h-8 items-center justify-center gap-2 rounded border border-(--manage-line) bg-(--manage-surface) px-3 py-1.5 text-sm font-normal text-(--manage-ink) no-underline cursor-pointer [&.is-primary]:border-(--manage-accent) [&.is-primary]:bg-(--manage-accent) [&.is-primary]:text-white [&.is-danger]:border-red-200 [&.is-danger]:text-red-700 disabled:cursor-wait disabled:opacity-60"
                    type="button"
                    disabled={!selected.receipt}
                    onClick={() => printReceipt(selected)}
                  >
                    <ReceiptText size={16} />
                    Print / save PDF
                  </button>
                </>
              )}
            </footer>
          </section>
        </div>
      ) : null}
    </div>
  );
}
