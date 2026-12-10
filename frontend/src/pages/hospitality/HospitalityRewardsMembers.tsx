import { useCallback, useEffect, useRef, useState } from "react";
import ArrowDownLeft from "lucide-react/dist/esm/icons/arrow-down-left.js";
import ArrowUpRight from "lucide-react/dist/esm/icons/arrow-up-right.js";
import QrCode from "lucide-react/dist/esm/icons/qr-code.js";
import Search from "lucide-react/dist/esm/icons/search.js";
import MessageCircle from "lucide-react/dist/esm/icons/message-circle.js";
import EllipsisVertical from "lucide-react/dist/esm/icons/ellipsis-vertical.js";
import Pencil from "lucide-react/dist/esm/icons/pencil.js";
import Trash2 from "lucide-react/dist/esm/icons/trash-2.js";
import X from "lucide-react/dist/esm/icons/x.js";
import { apiFetch, displayError, jsonBody } from "../../lib/api";
import { notify } from "../../lib/notices";
import "./HospitalityRewardsMembers.css";

const workspaceStyleManageButton = "[.hospitality-feedback>&.is-primary]:[justify-content:center] [.hospitality-feedback>&.is-primary]:[background:#0b4bcb] [.hospitality-feedback>&.is-primary]:[color:#fff]"

type ProgramType = "rewards" | "points" | "stamps";
type Member = {
  memberId: string;
  name: string;
  phone: string;
  rewardBalance: string;
  stampCount: number;
  stampGoal: number;
  rewardsRedeemed: number;
  lifetimeEarned: string;
  lifetimeRedeemed: string;
  lastActivityAt: string | null;
  expiresAt: string | null;
  isActive: boolean;
};
type Ledger = {
  id: number;
  type: string;
  amount: string;
  balanceAfter: string;
  orderAmount: string | null;
  receiptReference: string;
  createdAt: string;
  createdBy: string;
};
type Program = {
  isActive: boolean;
  programType: ProgramType;
  rewardLabel: string;
  rewardRatePercent: string;
  minimumOrderAmount: string;
  maxRedemptionPercent: string;
  pointsPerCurrency: string;
  pointsToReward: number;
  stampGoal: number;
  stampRewardLabel: string;
};
type DetectorResult = { rawValue: string };
type Detector = {
  detect: (source: ImageBitmapSource) => Promise<DetectorResult[]>;
};
type DetectorConstructor = new (options: { formats: string[] }) => Detector;

const money = (value: string) => `Rs. ${Number(value || 0).toFixed(2)}`;
const memberCode = (value: string) => value.replace(/^T2C-LOYALTY:/, "").trim();
const shortMemberId = (value: string) => value.slice(0, 8).toUpperCase();
const programType = (program: Program | null): ProgramType =>
  program?.programType || "rewards";
const programRewardName = (program: Program | null) =>
  programType(program) === "stamps"
    ? program?.stampRewardLabel || "a reward"
    : program?.rewardLabel || "a reward";
const programColumn = (program: Program | null) =>
  programType(program) === "stamps"
    ? "Stamps"
    : programType(program) === "points"
      ? "Points"
      : program?.rewardLabel || "Rewards";
const memberValue = (member: Member, program: Program | null) =>
  programType(program) === "stamps"
    ? `${member.stampCount} / ${member.stampGoal || program?.stampGoal || 0}`
    : programType(program) === "points"
      ? Number(member.rewardBalance || 0).toLocaleString(undefined, {
          maximumFractionDigits: 2,
        })
      : Number(member.rewardBalance || 0).toLocaleString(undefined, {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2,
        });
const whatsappReminder = (member: Member, program: Program | null) => {
  const name = member.name ? `Mr ${member.name}` : "there";
  if (programType(program) === "stamps") {
    const goal = member.stampGoal || program?.stampGoal || 0;
    const remaining = Math.max(0, goal - member.stampCount);
    return `Hello ${name}, you have collected ${member.stampCount} of ${goal} stamps. Collect ${remaining} more stamp${remaining === 1 ? "" : "s"} to get ${programRewardName(program)}.`;
  }
  if (programType(program) === "points") {
    const required = program?.pointsToReward || 0;
    const points = Number(member.rewardBalance || 0);
    const remaining = Math.max(0, required - points);
    return `Hello ${name}, you have ${points.toLocaleString()} points. Collect ${remaining.toLocaleString()} more point${remaining === 1 ? "" : "s"} to get ${programRewardName(program)}.`;
  }
  return `Hello ${name}, you have ${money(member.rewardBalance)} in rewards waiting for you. We would love to see you again!`;
};

export function HospitalityRewardsMembers({
  organizationId,
  role = "owner",
}: {
  organizationId: number;
  role?: string;
}) {
  const [members, setMembers] = useState<Member[]>([]);
  const [program, setProgram] = useState<Program | null>(null);
  const [query, setQuery] = useState("");
  const [segment, setSegment] = useState("all");
  const [selected, setSelected] = useState<Member | null>(null);
  const [editing, setEditing] = useState<Member | null>(null);
  const [actionMemberId, setActionMemberId] = useState<string | null>(null);
  const [editName, setEditName] = useState("");
  const [editPhone, setEditPhone] = useState("");
  const [ledger, setLedger] = useState<Ledger[]>([]);
  const [billAmount, setBillAmount] = useState("");
  const [rewardAmount, setRewardAmount] = useState("");
  const [receiptReference, setReceiptReference] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [scannerOpen, setScannerOpen] = useState(false);
  const [scannerMessage, setScannerMessage] = useState("");
  const [manualCode, setManualCode] = useState("");
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const scanFrameRef = useRef<number | null>(null);
  const scanningRef = useRef(false);
  const transactionPendingRef = useRef(false);
  const transactionKeyRef = useRef(crypto.randomUUID());
  const load = useCallback(
    async (search = "", selectedSegment = segment) => {
      setLoading(true);
      try {
        const params = new URLSearchParams();
        if (search) params.set("q", search);
        if (selectedSegment !== "all") params.set("segment", selectedSegment);
        const suffix = params.toString() ? `?${params}` : "";
        const data = await apiFetch<{ members: Member[]; program: Program }>(
          `/api/organizations/${organizationId}/venue/rewards/members/${suffix}`,
        );
        setMembers(data.members);
        setProgram(data.program);
        setMessage("");
      } catch (reason) {
        setMessage(displayError(reason));
      } finally {
        setLoading(false);
      }
    },
    [organizationId, segment],
  );
  useEffect(() => {
    void load();
  }, [load]);
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get("scan") !== "1") return;
    params.delete("scan");
    const query = params.toString();
    window.history.replaceState(
      {},
      "",
      `${window.location.pathname}${query ? `?${query}` : ""}${window.location.hash}`,
    );
    setScannerMessage("");
    setManualCode("");
    setScannerOpen(true);
  }, []);
  const openMember = useCallback(
    async (value: string) => {
      const identifier = memberCode(value);
      if (!identifier) return;
      try {
        const data = await apiFetch<{ member: Member; transactions: Ledger[] }>(
          `/api/organizations/${organizationId}/venue/rewards/members/${encodeURIComponent(identifier)}/`,
        );
        setBillAmount("");
        setRewardAmount("");
        setReceiptReference("");
        transactionKeyRef.current = crypto.randomUUID();
        setSelected(data.member);
        setLedger(data.transactions);
        setScannerOpen(false);
        setScannerMessage("");
      } catch (reason) {
        setScannerMessage(displayError(reason));
      }
    },
    [organizationId],
  );
  const open = async (member: Member) => {
    await openMember(member.memberId);
  };
  const stopScanner = useCallback(() => {
    if (scanFrameRef.current) cancelAnimationFrame(scanFrameRef.current);
    scanFrameRef.current = null;
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
    scanningRef.current = false;
  }, []);
  useEffect(() => () => stopScanner(), [stopScanner]);
  useEffect(() => {
    if (!scannerOpen) {
      stopScanner();
      return;
    }
    let cancelled = false;
    const DetectorClass = (
      window as unknown as { BarcodeDetector?: DetectorConstructor }
    ).BarcodeDetector;
    if (!navigator.mediaDevices?.getUserMedia) {
      setScannerMessage(
        "Camera access is unavailable on this device. Enter the member code instead.",
      );
      return;
    }
    void navigator.mediaDevices
      .getUserMedia({
        video: { facingMode: { ideal: "environment" } },
        audio: false,
      })
      .then(async (stream) => {
        if (cancelled) {
          stream.getTracks().forEach((track) => track.stop());
          return;
        }
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play();
        }
        if (!DetectorClass) {
          setScannerMessage(
            "Camera is ready, but QR detection is not supported here. Enter the member code below.",
          );
          return;
        }
        const detector = new DetectorClass({ formats: ["qr_code"] });
        const scan = async () => {
          if (cancelled || !videoRef.current || scanningRef.current) return;
          try {
            const codes = await detector.detect(videoRef.current);
            const code = codes[0]?.rawValue;
            if (code) {
              scanningRef.current = true;
              await openMember(code);
              return;
            }
          } catch {
            setScannerMessage(
              "Unable to read this QR code. Try again or enter the member code.",
            );
          }
          scanFrameRef.current = requestAnimationFrame(scan);
        };
        scanFrameRef.current = requestAnimationFrame(scan);
      })
      .catch(() =>
        setScannerMessage(
          "Allow camera access to scan a member QR, or enter the member code below.",
        ),
      );
    return () => {
      cancelled = true;
      stopScanner();
    };
  }, [openMember, scannerOpen, stopScanner]);
  const submit = async (action: "earn" | "redeem") => {
    if (!selected || transactionPendingRef.current) return;
    const type = programType(program);
    const bill = Number(billAmount);
    const requiredBill = Number(program?.minimumOrderAmount || 0);
    const requested = Number(rewardAmount);
    const balance = Number(selected.rewardBalance);
    const billIsRequired =
      action === "earn"
        ? type !== "stamps" || requiredBill > 0
        : type === "rewards";
    if (billIsRequired && (!Number.isFinite(bill) || bill <= 0)) {
      notify({
        kind: "error",
        title: "Enter the qualifying bill amount",
        message: "Use a number greater than zero before updating this member.",
      });
      return;
    }
    if (
      type === "rewards" &&
      action === "redeem" &&
      (!Number.isFinite(requested) || requested <= 0)
    ) {
      notify({
        kind: "error",
        title: "Enter the rewards amount",
        message: "Use the amount the customer wants to redeem.",
      });
      return;
    }
    if (type === "rewards" && action === "redeem" && requested > balance) {
      notify({
        kind: "error",
        title: "Not enough rewards balance",
        message: `This customer has ${money(selected.rewardBalance)} available. Enter that amount or less.`,
      });
      return;
    }
    if (
      type === "points" &&
      action === "redeem" &&
      balance < (program?.pointsToReward || 0)
    ) {
      notify({
        kind: "error",
        title: "Not enough points",
        message: `This member needs ${program?.pointsToReward || 0} points to claim ${programRewardName(program)}.`,
      });
      return;
    }
    if (
      type === "stamps" &&
      action === "redeem" &&
      selected.stampCount < (selected.stampGoal || program?.stampGoal || 0)
    ) {
      notify({
        kind: "error",
        title: "Not enough stamps",
        message: `This member needs ${selected.stampGoal || program?.stampGoal || 0} stamps to claim ${programRewardName(program)}.`,
      });
      return;
    }
    transactionPendingRef.current = true;
    try {
      const data = await apiFetch<{ member: Member; duplicate?: boolean }>(
        `/api/organizations/${organizationId}/venue/rewards/transactions/`,
        {
          method: "POST",
          body: jsonBody({
            action,
            memberId: selected.memberId,
            billAmount: billAmount || "0",
            rewardAmount:
              type === "points" && action === "redeem"
                ? String(program?.pointsToReward || 0)
                : rewardAmount,
            receiptReference,
            idempotencyKey: transactionKeyRef.current,
          }),
        },
      );
      setSelected(data.member);
      const success = data.duplicate
        ? "This transaction was already recorded."
        : action === "earn"
          ? type === "stamps"
            ? "Stamp added successfully."
            : type === "points"
              ? "Points added successfully."
              : "Rewards added successfully."
          : type === "stamps"
            ? `${programRewardName(program)} redeemed successfully.`
            : type === "points"
              ? `${programRewardName(program)} redeemed successfully.`
              : "Rewards redeemed successfully.";
      setMessage(success);
      notify({
        kind: data.duplicate ? "info" : "success",
        title: success,
        message: `Current ${programColumn(program).toLowerCase()}: ${memberValue(data.member, program)}`,
      });
      transactionKeyRef.current = crypto.randomUUID();
      await load(query, segment);
      await open(data.member);
    } catch (reason) {
      setMessage(displayError(reason));
    } finally {
      transactionPendingRef.current = false;
    }
  };
  const editMember = (member: Member) => {
    setEditing(member);
    setEditName(member.name);
    setEditPhone(member.phone);
  };
  const saveMember = async () => {
    if (!editing) return;
    try {
      const data = await apiFetch<{ member: Member }>(
        `/api/organizations/${organizationId}/venue/rewards/members/${encodeURIComponent(editing.memberId)}/`,
        {
          method: "PATCH",
          body: jsonBody({ name: editName, phone: editPhone }),
        },
      );
      setEditing(null);
      setSelected((current) =>
        current?.memberId === data.member.memberId ? data.member : current,
      );
      await load(query, segment);
      notify({
        kind: "success",
        title: "Member updated",
        message: "Name and phone number were saved.",
      });
    } catch (reason) {
      setMessage(displayError(reason));
    }
  };
  const deleteMember = async (member: Member) => {
    if (
      !window.confirm(
        `Archive ${member.name || member.phone}? Their transaction history will be kept and their card can be restored if they join again.`,
      )
    )
      return;
    try {
      await apiFetch(
        `/api/organizations/${organizationId}/venue/rewards/members/${encodeURIComponent(member.memberId)}/`,
        { method: "DELETE" },
      );
      setSelected((current) =>
        current?.memberId === member.memberId ? null : current,
      );
      await load(query, segment);
      notify({
        kind: "success",
        title: "Member archived",
        message: "The card is inactive. Its transaction history has been kept.",
      });
    } catch (reason) {
      setMessage(displayError(reason));
    }
  };
  return (
    <section
      className={`rewards-members ${role === "owner" ? "can-manage-members" : "is-scan-only"}`}
    >
      <form
        className="rewards-members__toolbar"
        onSubmit={(event) => {
          event.preventDefault();
          void load(query, segment);
        }}
      >
        <label>
          <Search size={16} />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search members…"
          />
          <button
            type="submit"
            className="rewards-members__search"
            aria-label="Search members"
            title="Search members"
          >
            <Search size={16} />
          </button>
        </label>
        <select
          aria-label="Filter members"
          value={segment}
          onChange={(event) => {
            const value = event.target.value;
            setSegment(value);
            void load(query, value);
          }}
        >
          <option value="all">All members</option>
          <option value="needs_visit">No visit in 30 days</option>
          <option value="not_redeemed">No rewards redeemed</option>
        </select>
        <button
          type="button"
          className={`manage-button is-primary rewards-members__scan ${workspaceStyleManageButton}`}
          onClick={() => {
            setScannerMessage("");
            setManualCode("");
            setScannerOpen(true);
          }}
        >
          <QrCode size={18} />
          <span>Scan member QR</span>
        </button>
      </form>
      {message ? <div className="manage-alert">{message}</div> : null}
      {!program?.isActive ? (
        <div className="manage-alert rewards-members__paused">
          Rewards are paused, so staff cannot add or redeem balance.{" "}
          <a href="?tab=loyalty">Open Rewards program</a> and turn it on first.
        </div>
      ) : null}
      <div className="rewards-members__list">
        <div className="rewards-members__table-head">
          <strong>
            Members <span>· {members.length}</span>
          </strong>
          <span>{programColumn(program)}</span>
          <span className="rewards-members__actions-heading">Actions</span>
        </div>
        {loading ? (
          <p>Loading members…</p>
        ) : members.length ? (
          members.map((member) => (
            <article key={member.memberId} className="rewards-member">
              <button
                className="rewards-member__open"
                onClick={() => void open(member)}
              >
                <span className="rewards-member__avatar" aria-hidden="true">
                  {(member.name || "L").charAt(0).toUpperCase()}
                </span>
                <span className="rewards-member__identity">
                  <strong>{member.name || "Loyalty customer"}</strong>
                  <small>ID: {shortMemberId(member.memberId)}</small>
                </span>
                <b>{memberValue(member, program)}</b>
              </button>
              <div className="rewards-member__actions">
                <a
                  href={`https://wa.me/${member.phone.replace(/\D/g, "")}?text=${encodeURIComponent(whatsappReminder(member, program))}`}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={`Message ${member.name || member.phone} on WhatsApp`}
                  title="Send WhatsApp reminder"
                >
                  <MessageCircle size={16} />
                </a>
                <button
                  type="button"
                  onClick={() => editMember(member)}
                  aria-label={`Edit ${member.name || member.phone}`}
                  title="Edit member"
                >
                  <Pencil size={15} />
                </button>
                <button
                  type="button"
                  className="is-danger"
                  onClick={() => void deleteMember(member)}
                  aria-label={`Archive ${member.name || member.phone}`}
                  title="Archive member"
                >
                  <Trash2 size={15} />
                </button>
              </div>
              <div className="rewards-member__menu">
                <button
                  type="button"
                  className="rewards-member__more"
                  aria-label={`Actions for ${member.name || member.phone}`}
                  aria-expanded={actionMemberId === member.memberId}
                  onClick={() =>
                    setActionMemberId((current) =>
                      current === member.memberId ? null : member.memberId,
                    )
                  }
                >
                  <EllipsisVertical size={19} />
                </button>
                {actionMemberId === member.memberId ? (
                  <div className="rewards-member__popover">
                    <a
                      href={`https://wa.me/${member.phone.replace(/\D/g, "")}?text=${encodeURIComponent(whatsappReminder(member, program))}`}
                      target="_blank"
                      rel="noreferrer"
                    >
                      <MessageCircle size={15} />
                      WhatsApp
                    </a>
                    <button
                      type="button"
                      onClick={() => {
                        setActionMemberId(null);
                        editMember(member);
                      }}
                    >
                      <Pencil size={14} />
                      Edit member
                    </button>
                    <button
                      type="button"
                      className="is-danger"
                      onClick={() => {
                        setActionMemberId(null);
                        void deleteMember(member);
                      }}
                    >
                      <Trash2 size={14} />
                      Archive member
                    </button>
                  </div>
                ) : null}
              </div>
            </article>
          ))
        ) : (
          <p>No loyalty members found for this filter.</p>
        )}
      </div>
      {editing ? (
        <div
          className="rewards-member-dialog"
          role="dialog"
          aria-modal="true"
          aria-label="Edit loyalty member"
        >
          <div className="rewards-member-dialog__panel rewards-member-edit">
            <button
              className="rewards-member-dialog__close"
              onClick={() => setEditing(null)}
              aria-label="Close"
            >
              <X size={20} />
            </button>
            <h2>Edit member</h2>
            <p>Update the customer’s name or mobile number.</p>
            <label>
              Name
              <input
                value={editName}
                onChange={(event) => setEditName(event.target.value)}
                autoComplete="name"
              />
            </label>
            <label>
              Mobile number
              <input
                value={editPhone}
                onChange={(event) => setEditPhone(event.target.value)}
                type="tel"
                inputMode="tel"
                autoComplete="tel"
              />
            </label>
            <footer>
              <button
                type="button"
                className={`manage-button ${workspaceStyleManageButton}`}
                onClick={() => setEditing(null)}
              >
                Cancel
              </button>
              <button
                type="button"
                className={`manage-button is-primary ${workspaceStyleManageButton}`}
                onClick={() => void saveMember()}
              >
                Save member
              </button>
            </footer>
          </div>
        </div>
      ) : null}
      {scannerOpen ? (
        <div
          className="rewards-scanner"
          role="dialog"
          aria-modal="true"
          aria-label="Scan member QR"
        >
          <button
            className="rewards-scanner__backdrop"
            type="button"
            aria-label="Close scanner"
            onClick={() => setScannerOpen(false)}
          />
          <section className="rewards-scanner__sheet">
            <header>
              <div>
                <h2>Scan member QR</h2>
                <p>
                  Use this phone’s rear camera to scan the customer’s loyalty
                  card.
                </p>
              </div>
              <button
                type="button"
                aria-label="Close scanner"
                onClick={() => setScannerOpen(false)}
              >
                <X size={19} />
              </button>
            </header>
            <div className="rewards-scanner__camera">
              <video ref={videoRef} muted playsInline />
              <span>
                <QrCode size={22} />
                Align the QR code inside the frame
              </span>
            </div>
            {scannerMessage ? (
              <p className="rewards-scanner__message" role="status">
                {scannerMessage}
              </p>
            ) : null}
            <form
              onSubmit={(event) => {
                event.preventDefault();
                void openMember(manualCode);
              }}
            >
              <label>
                Or enter member code
                <input
                  value={manualCode}
                  onChange={(event) => setManualCode(event.target.value)}
                  placeholder="T2C-LOYALTY:…"
                />
              </label>
              <button
                className={`manage-button ${workspaceStyleManageButton}`}
                type="submit"
                disabled={!manualCode.trim()}
              >
                Open member
              </button>
            </form>
          </section>
        </div>
      ) : null}
      {selected ? (
        <div className="rewards-member-dialog" role="dialog" aria-modal="true">
          <div className="rewards-member-dialog__panel">
            <button
              className="rewards-member-dialog__close"
              onClick={() => setSelected(null)}
              aria-label="Close"
            >
              <X size={20} />
            </button>
            <header>
              <small>LOYALTY MEMBER</small>
              <h2>{selected.name || "Loyalty customer"}</h2>
              <p>{selected.phone}</p>
              <div className="rewards-member-summary">
                <span>
                  <small>{programColumn(program)}</small>
                  <strong>{memberValue(selected, program)}</strong>
                </span>
                <span>
                  <small>Reward status</small>
                  <strong>
                    {programType(program) === "stamps"
                      ? selected.stampCount >= (program?.stampGoal || 0)
                        ? "Ready to redeem"
                        : `${Math.max(0, (program?.stampGoal || 0) - selected.stampCount)} to go`
                      : programType(program) === "points"
                        ? Number(selected.rewardBalance) >=
                          (program?.pointsToReward || 0)
                          ? "Ready to redeem"
                          : `${Math.max(0, (program?.pointsToReward || 0) - Number(selected.rewardBalance)).toLocaleString()} to go`
                        : "Available balance"}
                  </strong>
                </span>
                {selected.expiresAt && programType(program) !== "stamps" ? (
                  <span>
                    <small>Expires</small>
                    <strong>
                      {new Date(selected.expiresAt).toLocaleDateString()}
                    </strong>
                  </span>
                ) : null}
              </div>
              <a
                className="rewards-whatsapp"
                href={`https://wa.me/${selected.phone.replace(/\D/g, "")}?text=${encodeURIComponent(whatsappReminder(selected, program))}`}
                target="_blank"
                rel="noreferrer"
              >
                <MessageCircle size={16} />
                Send WhatsApp reminder
              </a>
            </header>
            {!program?.isActive ? (
              <p className="rewards-member-dialog__hint">
                This loyalty program is paused. An owner must activate it before
                staff can update this member.
              </p>
            ) : null}
            <div className="rewards-transaction">
              <label>
                {programType(program) === "stamps"
                  ? "Qualifying bill amount"
                  : "Final bill amount"}{" "}
                <em>
                  {programType(program) === "stamps" &&
                  Number(program?.minimumOrderAmount || 0) === 0
                    ? "optional"
                    : ""}
                </em>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={billAmount}
                  onChange={(event) => setBillAmount(event.target.value)}
                  placeholder="0.00"
                />
              </label>
              <label>
                Receipt reference <em>recommended</em>
                <input
                  value={receiptReference}
                  onChange={(event) => setReceiptReference(event.target.value)}
                  placeholder="Receipt no."
                />
              </label>
              <button
                className={`manage-button is-primary ${workspaceStyleManageButton}`}
                disabled={
                  !program?.isActive ||
                  ((programType(program) !== "stamps" ||
                    Number(program?.minimumOrderAmount || 0) > 0) &&
                    !billAmount)
                }
                onClick={() => void submit("earn")}
              >
                <ArrowUpRight size={15} />
                {!program?.isActive
                  ? "Program paused"
                  : programType(program) === "stamps"
                    ? "Add stamp"
                    : programType(program) === "points"
                      ? "Add points"
                      : "Add rewards"}
              </button>
            </div>
            <div className="rewards-transaction rewards-transaction--redeem">
              {programType(program) === "rewards" ? (
                <label>
                  Redeem rewards amount
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={rewardAmount}
                    onChange={(event) => setRewardAmount(event.target.value)}
                    placeholder="0.00"
                  />
                </label>
              ) : (
                <label>
                  {programType(program) === "stamps"
                    ? "Reward available after"
                    : "Points required"}
                  <input
                    value={
                      programType(program) === "stamps"
                        ? `${selected.stampGoal || program?.stampGoal || 0} stamps`
                        : `${program?.pointsToReward || 0} points`
                    }
                    readOnly
                  />
                </label>
              )}
              <button
                className={`manage-button ${workspaceStyleManageButton}`}
                disabled={
                  !program?.isActive ||
                  (programType(program) === "rewards" &&
                    (!billAmount || !rewardAmount))
                }
                onClick={() => void submit("redeem")}
              >
                <ArrowDownLeft size={15} />
                {programType(program) === "stamps" ||
                programType(program) === "points"
                  ? `Redeem ${programRewardName(program)}`
                  : "Redeem rewards"}
              </button>
            </div>
            <section className="rewards-ledger">
              <h3>Activity</h3>
              {ledger.length ? (
                ledger.map((row) => (
                  <div key={row.id}>
                    <span className={row.type}>
                      {row.type === "earn"
                        ? "Added"
                        : row.type === "redeem"
                          ? "Redeemed"
                          : row.type === "reverse"
                            ? "Reversed"
                            : "Expired"}
                    </span>
                    <strong>
                      {row.amount.startsWith("-") ? "-" : "+"}
                      {programType(program) === "rewards"
                        ? money(row.amount.replace("-", ""))
                        : Number(row.amount.replace("-", "")).toLocaleString()}
                    </strong>
                    <small>
                      {new Date(row.createdAt).toLocaleString()} ·{" "}
                      {row.createdBy}
                      {row.receiptReference
                        ? ` · Receipt ${row.receiptReference}`
                        : ""}
                    </small>
                  </div>
                ))
              ) : (
                <p>No loyalty activity yet.</p>
              )}
            </section>
          </div>
        </div>
      ) : null}
    </section>
  );
}
