import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import QRCode from "qrcode";
import BellRing from "lucide-react/dist/esm/icons/bell-ring.js";
import Check from "lucide-react/dist/esm/icons/check.js";
import CheckCircle2 from "lucide-react/dist/esm/icons/check-circle-2.js";
import ChefHat from "lucide-react/dist/esm/icons/chef-hat.js";
import GitMerge from "lucide-react/dist/esm/icons/git-merge.js";
import ClipboardCheck from "lucide-react/dist/esm/icons/clipboard-check.js";
import Clock3 from "lucide-react/dist/esm/icons/clock-3.js";
import Pencil from "lucide-react/dist/esm/icons/pencil.js";
import Plus from "lucide-react/dist/esm/icons/plus.js";
import QrCode from "lucide-react/dist/esm/icons/qr-code.js";
import Trash2 from "lucide-react/dist/esm/icons/trash-2.js";
import UserRound from "lucide-react/dist/esm/icons/user-round.js";
import X from "lucide-react/dist/esm/icons/x.js";
import { apiFetch, displayError, jsonBody } from "../../lib/api";
import { browserAlertPermission, requestBrowserAlerts, sendBrowserAlert } from "../../lib/orderNotifications";
import { notify } from "../../lib/notices";
import { Field, TextInput } from "../../components/manage/FormControls";
import "./HospitalityOrders.css";

const workspaceStyleManageButton = "[.hospitality-feedback>&.is-primary]:[justify-content:center] [.hospitality-feedback>&.is-primary]:[background:#0b4bcb] [.hospitality-feedback>&.is-primary]:[color:#fff]"

type OrderItem = {
  id?: number;
  menuItemId?: number | null;
  name: string;
  unitPrice?: string;
  quantity: number;
  note: string;
};
type Order = {
  id: number;
  number: number;
  table: string;
  status: string;
  customerName: string;
  note: string;
  total: string;
  taxAmount: string;
  serviceChargeAmount: string;
  discountAmount: string;
  finalTotal: string;
  paymentStatus: string;
  paidAt?: string | null;
  createdAt: string;
  verificationCode: string;
  verificationExpiresAt: string | null;
  verifiedAt: string | null;
  verifiedBy: string;
  cancellationReason?: string;
  tableSessionExpiresAt?: string | null;
  items: OrderItem[];
};
type Table = {
  id: number;
  name: string;
  publicIdentifier: string;
  qrUrl: string;
  session?: { publicIdentifier: string; expiresAt: string; accessCode: string; lockedUntil?: string | null } | null;
};
type MenuItem = { id: number; name: string; price: string };
type WaiterCall = {
  id: number;
  table: string;
  note: string;
  createdAt: string;
};
type TakenOrderItem = { menuItemId: number; quantity: number; note: string };
type Queue = "waiter" | "kitchen";
type WorkspaceView = "orders" | "tables";

const statusLabel: Record<string, string> = {
  new: "Pending verification",
  accepted: "Verified",
  preparing: "Preparing",
  ready: "Ready to serve",
  completed: "Served",
  cancelled: "Rejected",
  expired: "Expired",
};

function TableQr({ table, orders, onOpenSession, onReleaseSession, canManageQr }: { table: Table; orders: Order[]; onOpenSession: (table: Table) => void; onReleaseSession: (table: Table, hasActiveOrders: boolean) => void; canManageQr: boolean }) {
  const [image, setImage] = useState("");
  const activeOrders = orders.filter((order) => order.table === table.name && !["completed", "cancelled", "expired"].includes(order.status));
  const tableState = !table.session ? { label: "Available", detail: "Ready for guests", tone: "available" } : activeOrders.length ? { label: "Occupied", detail: `${activeOrders.length} active order${activeOrders.length === 1 ? "" : "s"}`, tone: "occupied" } : { label: "Open", detail: "Waiting for an order", tone: "open" };
  useEffect(() => {
    void QRCode.toDataURL(table.qrUrl, { width: 180, margin: 2 }).then(
      setImage,
    );
  }, [table.qrUrl]);
  return (
    <article className="hospitality-order-table">
      <div>
        {image ? (
          <img src={image} alt={`QR code for ${table.name}`} />
        ) : (
          <QrCode size={40} />
        )}
      </div>
      <section>
        <strong>{table.name}</strong>
        <span className={`hospitality-table-state is-${tableState.tone}`}>{tableState.label}</span>
        <small>{table.session ? `${tableState.detail} · code ${table.session.accessCode}` : tableState.detail}</small>
        <div className="hospitality-table-actions">
          {table.session ? (
            <button className={`manage-button is-danger ${workspaceStyleManageButton}`} type="button" onClick={() => onReleaseSession(table, activeOrders.length > 0)}>Release table</button>
          ) : (
            <button className={`manage-button is-primary ${workspaceStyleManageButton}`} type="button" onClick={() => onOpenSession(table)}>Open table</button>
          )}
          {canManageQr ? <a className={`manage-button ${workspaceStyleManageButton}`} href={image || undefined} download={`${table.name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-qr.png`}>Download QR</a> : null}
        </div>
      </section>
    </article>
  );
}

function orderAge(createdAt: string) {
  const minutes = Math.max(
    0,
    Math.round((Date.now() - new Date(createdAt).getTime()) / 60000),
  );
  return minutes < 1 ? "Just now" : `${minutes} min ago`;
}

export function HospitalityOrders({
  organizationId,
  role = "owner",
}: {
  organizationId: number;
  role?: string;
}) {
  const isKitchen = role === "kitchen" || role === "barista";
  const isReception = role === "reception";
  const [orders, setOrders] = useState<Order[]>([]);
  const [tables, setTables] = useState<Table[]>([]);
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [kitchenUrl, setKitchenUrl] = useState("");
  const [tableName, setTableName] = useState("");
  const [queue, setQueue] = useState<Queue>("waiter");
  const [workspaceView, setWorkspaceView] = useState<WorkspaceView>("orders");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState("");
  const [codes, setCodes] = useState<Record<number, string>>({});
  const [editing, setEditing] = useState<Order | null>(null);
  const [waiterCalls, setWaiterCalls] = useState<WaiterCall[]>([]);
  const [cancelling, setCancelling] = useState<Order | null>(null);
  const [cancellationReason, setCancellationReason] = useState("");
  const [mergeTarget, setMergeTarget] = useState<Order | null>(null);
  const [mergeSourceId, setMergeSourceId] = useState("");
  const [takingOrder, setTakingOrder] = useState(false);
  const [takenTableId, setTakenTableId] = useState("");
  const [takenCustomerName, setTakenCustomerName] = useState("");
  const [takenNote, setTakenNote] = useState("");
  const [takenItems, setTakenItems] = useState<TakenOrderItem[]>([]);
  const [browserAlerts, setBrowserAlerts] = useState(browserAlertPermission);
  const knownOrderIds = useRef<Set<number> | null>(null);

  useEffect(() => {
    if (isKitchen) setQueue("kitchen");
  }, [isKitchen]);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const data = await apiFetch<{
        orders: Order[];
        tables: Table[];
        menuItems: MenuItem[];
        kitchenUrl: string;
        waiterCalls: WaiterCall[];
      }>(`/api/organizations/${organizationId}/venue/orders/`);
      const nextIds = new Set(data.orders.map((order) => order.id));
      if (knownOrderIds.current) {
        data.orders.filter((order) => !knownOrderIds.current?.has(order.id)).forEach((order) => {
          const message = `Order #${order.number} from ${order.table}: ${order.items.map((item) => `${item.quantity}× ${item.name}`).join(', ')}`;
          notify({ kind: 'info', title: 'New table order', message });
          sendBrowserAlert('New table order', message, `venue-order-${order.id}`);
        });
      }
      knownOrderIds.current = nextIds;
      setOrders(data.orders);
      setTables(data.tables);
      setMenuItems(data.menuItems);
      setKitchenUrl(data.kitchenUrl);
      setWaiterCalls(data.waiterCalls);
    } catch (reason) {
      setError(displayError(reason));
    } finally {
      setLoading(false);
    }
  }, [organizationId]);
  useEffect(() => {
    void load();
  }, [load]);
  useEffect(() => {
    const timer = window.setInterval(() => void load(), 10_000);
    return () => window.clearInterval(timer);
  }, [load]);

  async function enableBrowserAlerts() {
    const permission = await requestBrowserAlerts();
    setBrowserAlerts(permission);
    if (permission === 'granted') notify({ kind: 'success', title: 'Browser alerts enabled', message: 'New table orders will appear when this tab is in the background.' });
    else if (permission === 'denied') setError('Browser notifications are blocked. Enable them in your browser site settings to receive background alerts.');
  }

  const counts = useMemo(
    () => ({
      pending: orders.filter((order) => order.status === "new").length,
      verified: orders.filter((order) => order.status === "accepted").length,
      preparing: orders.filter((order) => order.status === "preparing").length,
      ready: orders.filter((order) => order.status === "ready").length,
    }),
    [orders],
  );
  const queueOrders =
    queue === "waiter"
      ? orders.filter((order) =>
          ["new", "accepted", "ready"].includes(order.status),
        )
      : orders.filter((order) =>
          ["accepted", "preparing"].includes(order.status),
        );
  const activeTables = tables.filter((table) => table.session).length;

  async function createTable(event: React.FormEvent) {
    event.preventDefault();
    setError("");
    try {
      await apiFetch(`/api/organizations/${organizationId}/venue/orders/`, {
        method: "POST",
        body: jsonBody({ tableName }),
      });
      setTableName("");
      setNotice("Table QR created.");
      await load();
    } catch (reason) {
      setError(displayError(reason));
    }
  }
  async function updateOrder(body: Record<string, unknown>, success?: string) {
    setError("");
    try {
      await apiFetch(`/api/organizations/${organizationId}/venue/orders/`, {
        method: "PATCH",
        body: jsonBody(body),
      });
      if (success) setNotice(success);
      setEditing(null);
      await load();
    } catch (reason) {
      setError(displayError(reason));
    }
  }
  async function approve(order: Order) {
    const verificationCode = (codes[order.id] || "").trim();
    if (!verificationCode) {
      setError(
        "Ask the customer for their four-digit order code before approving.",
      );
      return;
    }
    await updateOrder(
      { id: order.id, action: "approve", verificationCode },
      `Order #${order.number} verified and sent to the kitchen queue.`,
    );
  }
  async function openTableSession(table: Table) {
    setError("");
    try {
      const result = await apiFetch<{ message: string }>(`/api/organizations/${organizationId}/venue/orders/`, {
        method: "PATCH",
        body: jsonBody({ action: "open_table_session", tableId: table.id }),
      });
      setNotice(result.message);
      await load();
    } catch (reason) {
      setError(displayError(reason));
    }
  }
  async function releaseTableSession(table: Table, hasActiveOrders: boolean) {
    if (hasActiveOrders && !window.confirm(`Release ${table.name}? Its active orders will stay in history, but the table session will close.`)) return;
    setError("");
    try {
      const result = await apiFetch<{ message: string }>(`/api/organizations/${organizationId}/venue/orders/`, {
        method: "PATCH",
        body: jsonBody({ action: "release_table_session", tableId: table.id, confirm: hasActiveOrders }),
      });
      setNotice(result.message);
      await load();
    } catch (reason) {
      setError(displayError(reason));
    }
  }
  function openEdit(order: Order) {
    setEditing({ ...order, items: order.items.map((item) => ({ ...item })) });
  }
  function addMenuItem() {
    if (!editing || !menuItems.length) return;
    const menuItem = menuItems[0];
    setEditing({
      ...editing,
      items: [
        ...editing.items,
        {
          menuItemId: menuItem.id,
          name: menuItem.name,
          unitPrice: menuItem.price,
          quantity: 1,
          note: "",
        },
      ],
    });
  }
  function openTakeOrder() {
    setTakenTableId(tables[0] ? String(tables[0].id) : "");
    setTakenCustomerName(""); setTakenNote("");
    setTakenItems(menuItems[0] ? [{ menuItemId: menuItems[0].id, quantity: 1, note: "" }] : []);
    setTakingOrder(true);
  }
  function addTakenItem() {
    if (!menuItems[0]) return;
    setTakenItems((items) => [...items, { menuItemId: menuItems[0].id, quantity: 1, note: "" }]);
  }
  async function submitTakenOrder() {
    if (!takenTableId || !takenItems.length) return;
    setError("");
    try {
      const result = await apiFetch<{ order: Order }>(`/api/organizations/${organizationId}/venue/orders/`, {
        method: "PATCH",
        body: jsonBody({ action: "take_order", tableId: Number(takenTableId), customerName: takenCustomerName, note: takenNote, items: takenItems }),
      });
      setTakingOrder(false);
      setNotice(`Order #${result.order.number} sent to the kitchen.`);
      await load();
    } catch (reason) { setError(displayError(reason)); }
  }
  const takenTotal = useMemo(() => takenItems.reduce((total, item) => total + (Number(menuItems.find((menuItem) => menuItem.id === item.menuItemId)?.price || 0) * item.quantity), 0), [takenItems, menuItems]);
  async function saveEdit() {
    if (!editing) return;
    await updateOrder(
      {
        id: editing.id,
        action: "edit",
        note: editing.note,
        items: editing.items.map(({ id, menuItemId, quantity, note }) => ({
          ...(id ? { id } : { menuItemId }),
          quantity,
          note,
        })),
      },
      `Order #${editing.number} updated.`,
    );
  }
  function openCancellation(order: Order) {
    setCancelling(order);
    setCancellationReason("");
  }
  async function cancelOrder() {
    if (!cancelling) return;
    await updateOrder(
      {
        id: cancelling.id,
        action: cancelling.status === "new" ? "reject" : undefined,
        status: cancelling.status === "new" ? undefined : "cancelled",
        cancellationReason,
      },
      `Order #${cancelling.number} cancelled.`,
    );
    setCancelling(null);
  }
  function openMerge(order: Order) {
    const candidate = orders.find(
      (row) =>
        row.id !== order.id &&
        row.table === order.table &&
        row.status === order.status,
    );
    setMergeTarget(order);
    setMergeSourceId(candidate ? String(candidate.id) : "");
  }
  async function mergeOrders() {
    if (!mergeTarget || !mergeSourceId) return;
    await updateOrder(
      {
        id: mergeTarget.id,
        action: "merge",
        sourceOrderId: Number(mergeSourceId),
      },
      `Duplicate order merged into #${mergeTarget.number}.`,
    );
    setMergeTarget(null);
    setMergeSourceId("");
  }
  async function acknowledgeWaiterCall(call: WaiterCall) {
    await updateOrder(
      { action: "acknowledge_waiter_call", waiterCallId: call.id },
      `Waiter call from ${call.table} acknowledged.`,
    );
  }
  function nextAction(order: Order) {
    if (queue === "kitchen" && order.status === "accepted")
      return (
        <button
          className="hospitality-order-icon is-approve"
          type="button"
          title="Start preparing"
          aria-label="Start preparing"
          onClick={() =>
            void updateOrder(
              { id: order.id, status: "preparing" },
              `Order #${order.number} is being prepared.`,
            )
          }
        >
          <ChefHat size={17} />
        </button>
      );
    if (queue === "kitchen" && order.status === "preparing")
      return (
        <button
          className="hospitality-order-icon is-approve"
          type="button"
          title="Mark ready"
          aria-label="Mark ready"
          onClick={() =>
            void updateOrder(
              { id: order.id, status: "ready" },
              `Order #${order.number} is ready to serve.`,
            )
          }
        >
          <BellRing size={17} />
        </button>
      );
    if (queue === "waiter" && order.status === "ready")
      return (
        <button
          className="hospitality-order-icon is-approve"
          type="button"
          title="Mark served"
          aria-label="Mark served"
          onClick={() =>
            void updateOrder(
              { id: order.id, status: "completed" },
              `Order #${order.number} marked as served.`,
            )
          }
        >
          <CheckCircle2 size={17} />
        </button>
      );
    return null;
  }

  return (
    <div className="hospitality-orders-page">
      {error ? (
        <div className="manage-alert" role="alert">
          <span>{error}</span>
          <button type="button" className={`manage-button ${workspaceStyleManageButton}`} onClick={() => void load()}>Try again</button>
        </div>
      ) : null}
      {notice ? <div className="manage-alert is-success">{notice}</div> : null}

      <section className="hospitality-order-card hospitality-order-workspace">
        <header>
          <div>
            <h2>{isKitchen ? "Kitchen orders" : "Orders"}</h2>
            <p>
              {isKitchen
                ? "Start preparation and mark completed dishes ready."
                : isReception
                  ? "See what needs attention, take a guest order, or check a table."
                : "Handle the next order, then switch to tables only when needed."}
            </p>
          </div>
          {(role === "owner" || role === "manager") && kitchenUrl ? (
            <a
              className={`manage-button ${workspaceStyleManageButton}`}
              href={kitchenUrl}
              target="_blank"
              rel="noreferrer"
            >
              <ChefHat size={16} /> Open kitchen display
            </a>
          ) : null}
          {!isKitchen ? <button className={`manage-button is-primary ${workspaceStyleManageButton}`} type="button" onClick={openTakeOrder} disabled={!tables.length || !menuItems.length}><Plus size={16} /> Take order</button> : null}
          {browserAlerts !== 'granted' && browserAlerts !== 'unsupported' ? (
            <button className={`manage-button ${workspaceStyleManageButton}`} type="button" onClick={() => void enableBrowserAlerts()}>
              <BellRing size={16} /> Enable order alerts
            </button>
          ) : null}
        </header>
        <div
          className="hospitality-order-metrics"
          aria-label="Live order counts"
        >
          <span className="is-attention">
            <Clock3 size={17} />
            <b>{counts.pending + waiterCalls.length}</b> needs attention
          </span>
          <span>
            <ClipboardCheck size={17} />
            <b>{counts.verified + counts.preparing}</b> in kitchen
          </span>
          <span className="is-ready">
            <BellRing size={17} />
            <b>{counts.ready}</b> ready to serve
          </span>
          <span className="is-tables">
            <QrCode size={17} />
            <b>{activeTables}/{tables.length}</b> tables open
          </span>
        </div>
        {!isKitchen ? (
          <nav className="hospitality-order-view-tabs" aria-label="Order sections">
            <button type="button" className={workspaceView === "orders" ? "is-active" : ""} onClick={() => setWorkspaceView("orders")}>
              <ClipboardCheck size={17} /> Live orders
            </button>
            <button type="button" className={workspaceView === "tables" ? "is-active" : ""} onClick={() => setWorkspaceView("tables")}>
              <QrCode size={17} /> Tables <span>{activeTables}/{tables.length}</span>
            </button>
          </nav>
        ) : null}
        {loading && !orders.length ? <div className="manage-state" role="status">Loading live orders…</div> : null}
        {workspaceView === "orders" || isKitchen ? <>
        {role === "owner" || role === "manager" ? (
          <nav
            className="hospitality-order-queue-tabs"
            aria-label="Order workspace"
          >
            <button
              type="button"
              className={queue === "waiter" ? "is-active" : ""}
              onClick={() => setQueue("waiter")}
            >
              <UserRound size={17} /> Waiter queue{" "}
              <span>{counts.pending + counts.ready}</span>
            </button>
            <button
              type="button"
              className={queue === "kitchen" ? "is-active" : ""}
              onClick={() => setQueue("kitchen")}
            >
              <ChefHat size={17} /> Kitchen queue{" "}
              <span>{counts.verified + counts.preparing}</span>
            </button>
          </nav>
        ) : null}
        {queue === "waiter" && waiterCalls.length && !isKitchen ? (
          <section
            className="hospitality-waiter-calls"
            aria-label="Waiter requests"
          >
            <header>
              <strong>Waiter requests</strong>
              <span>{waiterCalls.length} waiting</span>
            </header>
            {waiterCalls.map((call) => (
              <article key={call.id}>
                <div>
                  <b>{call.table}</b>
                  <small>
                    {call.note || "Customer asked for assistance"} ·{" "}
                    {orderAge(call.createdAt)}
                  </small>
                </div>
                <button
                  className="hospitality-order-icon is-approve"
                  type="button"
                  title="Acknowledge waiter request"
                  aria-label={`Acknowledge waiter request from ${call.table}`}
                  onClick={() => void acknowledgeWaiterCall(call)}
                >
                  <Check size={17} />
                </button>
              </article>
            ))}
          </section>
        ) : null}
        <div className="hospitality-order-list hospitality-order-queue-list">
          {queueOrders.map((order) => (
            <article key={order.id} className={`is-${order.status}`}>
              <div className="hospitality-order-copy">
                <span className={`hospitality-order-status is-${order.status}`}>
                  {statusLabel[order.status]}
                </span>
                <strong>
                  #{order.number} · {order.table}
                </strong>
                <small>
                  {order.items
                    .map((item) => `${item.quantity}× ${item.name}`)
                    .join(", ")}
                </small>
                {order.note ? <small>Request: {order.note}</small> : null}
                <small className="hospitality-order-age">
                  <Clock3 size={12} /> {orderAge(order.createdAt)}
                </small>
              </div>
              {!isKitchen ? (
                <div className="hospitality-order-total">
                  <b>Rs. {order.finalTotal}</b>
                </div>
              ) : null}
              {order.status === "new" && !isKitchen ? (
                <div className="hospitality-order-verify">
                  <label>
                    Customer code
                    <input
                      inputMode="numeric"
                      maxLength={4}
                      value={codes[order.id] || ""}
                      onChange={(event) =>
                        setCodes((current) => ({
                          ...current,
                          [order.id]: event.target.value.replace(/\D/g, ""),
                        }))
                      }
                      placeholder="0000"
                    />
                  </label>
                  <button
                    className="hospitality-order-icon is-approve"
                    type="button"
                    title="Approve order"
                    aria-label="Approve order"
                    onClick={() => void approve(order)}
                  >
                    <Check size={17} />
                  </button>
                  <button
                    className="hospitality-order-icon"
                    type="button"
                    title="Edit order"
                    aria-label="Edit order"
                    onClick={() => openEdit(order)}
                  >
                    <Pencil size={16} />
                  </button>
                  {["owner", "manager"].includes(role) ? (
                    <>
                      <button
                        className="hospitality-order-icon"
                        type="button"
                        title="Merge duplicate order"
                        aria-label="Merge duplicate order"
                        onClick={() => openMerge(order)}
                      >
                        <GitMerge size={16} />
                      </button>
                      <button
                        className="hospitality-order-icon is-reject"
                        type="button"
                        title="Reject order"
                        aria-label="Reject order"
                        onClick={() => openCancellation(order)}
                      >
                        <X size={18} />
                      </button>
                    </>
                  ) : null}
                </div>
              ) : (
                <div className="hospitality-order-active-actions">
                  {["accepted", "preparing"].includes(order.status) &&
                  !isKitchen ? (
                    <button
                      className="hospitality-order-icon"
                      type="button"
                      title="Edit order"
                      aria-label="Edit order"
                      onClick={() => openEdit(order)}
                    >
                      <Pencil size={16} />
                    </button>
                  ) : null}
                  {order.status === "accepted" &&
                  ["owner", "manager"].includes(role) ? (
                    <button
                      className="hospitality-order-icon"
                      type="button"
                      title="Merge duplicate order"
                      aria-label="Merge duplicate order"
                      onClick={() => openMerge(order)}
                    >
                      <GitMerge size={16} />
                    </button>
                  ) : null}
                  {["accepted", "preparing", "ready"].includes(order.status) &&
                  ["owner", "manager"].includes(role) ? (
                    <button
                      className="hospitality-order-icon is-reject"
                      type="button"
                      title="Cancel order"
                      aria-label="Cancel order"
                      onClick={() => openCancellation(order)}
                    >
                      <X size={17} />
                    </button>
                  ) : null}
                  {nextAction(order)}
                </div>
              )}
            </article>
          ))}
          {!queueOrders.length ? (
            <div className="hospitality-orders-empty is-queue">
              {queue === "waiter" ? (
                <UserRound size={48} />
              ) : (
                <ChefHat size={48} />
              )}
              <strong>
                {queue === "waiter"
                  ? "No waiter actions right now"
                  : "Kitchen queue is clear"}
              </strong>
              <p>
                {queue === "waiter"
                  ? "New table orders and meals ready to serve will appear here."
                  : "Verified orders will appear here once a waiter confirms them."}
              </p>
            </div>
          ) : null}
        </div>
        </> : null}
      </section>

      {!isKitchen && workspaceView === "tables" ? (
        <section className="hospitality-order-card hospitality-order-table-workspace">
          <header>
            <div>
              <h2>Tables</h2>
              <p>
                Open a table for guests and manage its QR code when needed.
              </p>
            </div>
          </header>
          {role === "owner" || role === "manager" ? <form onSubmit={createTable}>
              <Field label="Table name">
                <TextInput required value={tableName} onChange={(event) => setTableName(event.target.value)} placeholder="e.g. Table 1, Patio 2, Counter" />
              </Field>
              <button className={`manage-button is-primary ${workspaceStyleManageButton}`}><Plus size={18} /> Add table</button>
            </form> : <p className="hospitality-table-help">Open a table before handing the current six-digit code to a guest.</p>}
          <div className="hospitality-order-tables">
            {tables.map((table) => (
              <TableQr key={table.id} table={table} orders={orders} onOpenSession={openTableSession} onReleaseSession={releaseTableSession} canManageQr={role === "owner" || role === "manager"} />
            ))}
            {!tables.length ? (
              <div className="hospitality-orders-empty">
                <QrCode size={43} />
                <strong>No table QR codes yet</strong>
                <p>Create a code above to start taking table orders.</p>
              </div>
            ) : null}
          </div>
        </section>
      ) : null}

      {editing ? (
        <div className="hospitality-order-edit-backdrop" role="presentation">
          <section
            className="hospitality-order-edit hospitality-order-edit--expanded"
            role="dialog"
            aria-modal="true"
            aria-labelledby="edit-order-title"
          >
            <header>
              <div>
                <small>{statusLabel[editing.status].toUpperCase()}</small>
                <h2 id="edit-order-title">Edit order #{editing.number}</h2>
                <p>
                  {editing.table} · add items or record any special request.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setEditing(null)}
                aria-label="Close"
              >
                <X size={20} />
              </button>
            </header>
            <div className="hospitality-order-edit-items">
              {editing.items.map((item, index) => (
                <div
                  className="hospitality-order-edit-row"
                  key={item.id || `new-${index}`}
                >
                  <select
                    aria-label={`Menu item ${index + 1}`}
                    value={item.menuItemId || ""}
                    disabled={Boolean(item.id)}
                    onChange={(event) => {
                      const menuItem = menuItems.find(
                        (candidate) =>
                          candidate.id === Number(event.target.value),
                      );
                      if (menuItem)
                        setEditing((current) =>
                          current
                            ? {
                                ...current,
                                items: current.items.map((row, rowIndex) =>
                                  rowIndex === index
                                    ? {
                                        ...row,
                                        menuItemId: menuItem.id,
                                        name: menuItem.name,
                                        unitPrice: menuItem.price,
                                      }
                                    : row,
                                ),
                              }
                            : current,
                        );
                    }}
                  >
                    <option value="">Choose a menu item</option>
                    {item.id &&
                    item.menuItemId &&
                    !menuItems.some(
                      (menuItem) => menuItem.id === item.menuItemId,
                    ) ? (
                      <option value={item.menuItemId}>{item.name}</option>
                    ) : null}
                    {menuItems.map((menuItem) => (
                      <option key={menuItem.id} value={menuItem.id}>
                        {menuItem.name} · Rs. {menuItem.price}
                      </option>
                    ))}
                  </select>
                  <input
                    aria-label={`Quantity for ${item.name}`}
                    type="number"
                    min="1"
                    max="50"
                    value={item.quantity}
                    onChange={(event) =>
                      setEditing((current) =>
                        current
                          ? {
                              ...current,
                              items: current.items.map((row, rowIndex) =>
                                rowIndex === index
                                  ? {
                                      ...row,
                                      quantity: Number(event.target.value) || 1,
                                    }
                                  : row,
                              ),
                            }
                          : current,
                      )
                    }
                  />
                  <input
                    aria-label={`Request for ${item.name}`}
                    value={item.note}
                    placeholder="Item request (optional)"
                    onChange={(event) =>
                      setEditing((current) =>
                        current
                          ? {
                              ...current,
                              items: current.items.map((row, rowIndex) =>
                                rowIndex === index
                                  ? { ...row, note: event.target.value }
                                  : row,
                              ),
                            }
                          : current,
                      )
                    }
                  />
                  <button
                    className="hospitality-order-icon is-reject"
                    type="button"
                    title="Remove item"
                    aria-label={`Remove ${item.name}`}
                    disabled={editing.items.length === 1}
                    onClick={() =>
                      setEditing((current) =>
                        current
                          ? {
                              ...current,
                              items: current.items.filter(
                                (_, rowIndex) => rowIndex !== index,
                              ),
                            }
                          : current,
                      )
                    }
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              ))}
              <button
                className="hospitality-order-add-item"
                type="button"
                onClick={addMenuItem}
                disabled={!menuItems.length}
              >
                <Plus size={16} /> Add menu item
              </button>
              <label className="hospitality-order-request">
                <span>Special request</span>
                <textarea
                  value={editing.note}
                  placeholder="e.g. no sugar, extra plates, allergy information"
                  maxLength={1000}
                  onChange={(event) =>
                    setEditing((current) =>
                      current
                        ? { ...current, note: event.target.value }
                        : current,
                    )
                  }
                />
              </label>
            </div>
            <footer>
              <button
                className={`manage-button ${workspaceStyleManageButton}`}
                type="button"
                onClick={() => setEditing(null)}
              >
                Cancel
              </button>
              <button
                className={`manage-button is-primary ${workspaceStyleManageButton}`}
                type="button"
                onClick={() => void saveEdit()}
              >
                Save changes
              </button>
            </footer>
          </section>
        </div>
      ) : null}
      {takingOrder ? <div className="hospitality-order-edit-backdrop" role="presentation"><section className="hospitality-order-edit hospitality-order-edit--expanded hospitality-take-order" role="dialog" aria-modal="true" aria-labelledby="take-order-title"><header><div><h2 id="take-order-title">Take order</h2></div><button type="button" onClick={() => setTakingOrder(false)} aria-label="Close"><X size={20} /></button></header><div className="hospitality-order-edit-items"><div className="hospitality-order-take-details"><label>Table<select value={takenTableId} onChange={(event) => setTakenTableId(event.target.value)}>{tables.map((table) => <option key={table.id} value={table.id}>{table.name}</option>)}</select></label><label>Customer name <small>(optional)</small><input value={takenCustomerName} maxLength={120} onChange={(event) => setTakenCustomerName(event.target.value)} placeholder="Customer name" /></label></div>{takenItems.map((item, index) => <div className="hospitality-order-edit-row" key={`${item.menuItemId}-${index}`}><select value={item.menuItemId} onChange={(event) => setTakenItems((items) => items.map((row, rowIndex) => rowIndex === index ? { ...row, menuItemId: Number(event.target.value) } : row))}>{menuItems.map((menuItem) => <option key={menuItem.id} value={menuItem.id}>{menuItem.name} · Rs. {menuItem.price}</option>)}</select><input type="number" min="1" max="50" value={item.quantity} aria-label={`Quantity for item ${index + 1}`} onChange={(event) => setTakenItems((items) => items.map((row, rowIndex) => rowIndex === index ? { ...row, quantity: Math.max(1, Number(event.target.value) || 1) } : row))} /><input value={item.note} aria-label={`Request for item ${index + 1}`} placeholder="Item request" maxLength={300} onChange={(event) => setTakenItems((items) => items.map((row, rowIndex) => rowIndex === index ? { ...row, note: event.target.value } : row))} /><button className="hospitality-order-icon is-reject" type="button" aria-label="Remove item" disabled={takenItems.length === 1} onClick={() => setTakenItems((items) => items.filter((_, rowIndex) => rowIndex !== index))}><Trash2 size={15} /></button></div>)}<button className="hospitality-order-add-item" type="button" onClick={addTakenItem} disabled={!menuItems.length}><Plus size={16} /> Add item</button><label className="hospitality-order-request"><span>Order request <small>(optional)</small></span><textarea value={takenNote} placeholder="Add a request" maxLength={1000} onChange={(event) => setTakenNote(event.target.value)} /></label><strong className="hospitality-order-take-total">Total: Rs. {takenTotal.toFixed(2)}</strong></div><footer><button className={`manage-button ${workspaceStyleManageButton}`} type="button" onClick={() => setTakingOrder(false)}>Cancel</button><button className={`manage-button is-primary ${workspaceStyleManageButton}`} type="button" disabled={!takenTableId || !takenItems.length} onClick={() => void submitTakenOrder()}><Check size={16} /> Send to kitchen</button></footer></section></div> : null}
      {cancelling ? (
        <div className="hospitality-order-edit-backdrop" role="presentation">
          <section
            className="hospitality-order-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="cancel-order-title"
          >
            <header>
              <div>
                <small>ORDER #{cancelling.number}</small>
                <h2 id="cancel-order-title">Cancel this order?</h2>
                <p>
                  Record why it was cancelled so the team can follow up
                  accurately.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setCancelling(null)}
                aria-label="Close"
              >
                <X size={20} />
              </button>
            </header>
            <label>
              Cancellation reason
              <textarea
                autoFocus
                value={cancellationReason}
                maxLength={300}
                placeholder="e.g. Customer changed their mind"
                onChange={(event) => setCancellationReason(event.target.value)}
              />
            </label>
            <footer>
              <button
                className={`manage-button ${workspaceStyleManageButton}`}
                type="button"
                onClick={() => setCancelling(null)}
              >
                Keep order
              </button>
              <button
                className={`manage-button is-danger ${workspaceStyleManageButton}`}
                type="button"
                disabled={cancellationReason.trim().length < 3}
                onClick={() => void cancelOrder()}
              >
                Cancel order
              </button>
            </footer>
          </section>
        </div>
      ) : null}
      {mergeTarget ? (
        <div className="hospitality-order-edit-backdrop" role="presentation">
          <section
            className="hospitality-order-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="merge-order-title"
          >
            <header>
              <div>
                <small>{mergeTarget.table.toUpperCase()}</small>
                <h2 id="merge-order-title">Merge duplicate order</h2>
                <p>
                  Add the selected duplicate into order #{mergeTarget.number}.
                  Both orders must be at the same stage.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setMergeTarget(null)}
                aria-label="Close"
              >
                <X size={20} />
              </button>
            </header>
            <label>
              Order to merge into #{mergeTarget.number}
              <select
                value={mergeSourceId}
                onChange={(event) => setMergeSourceId(event.target.value)}
              >
                <option value="">Choose an order</option>
                {orders
                  .filter(
                    (order) =>
                      order.id !== mergeTarget.id &&
                      order.table === mergeTarget.table &&
                      order.status === mergeTarget.status,
                  )
                  .map((order) => (
                    <option key={order.id} value={order.id}>
                      #{order.number} · Rs. {order.total}
                    </option>
                  ))}
              </select>
            </label>
            <footer>
              <button
                className={`manage-button ${workspaceStyleManageButton}`}
                type="button"
                onClick={() => setMergeTarget(null)}
              >
                Cancel
              </button>
              <button
                className={`manage-button is-primary ${workspaceStyleManageButton}`}
                type="button"
                disabled={!mergeSourceId}
                onClick={() => void mergeOrders()}
              >
                <GitMerge size={16} /> Merge orders
              </button>
            </footer>
          </section>
        </div>
      ) : null}
    </div>
  );
}
