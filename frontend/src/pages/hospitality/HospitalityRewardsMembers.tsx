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

const rewardsMembersRoot = "grid max-w-[960px] gap-[22px] text-(--manage-ink) min-[601px]:max-w-none max-[600px]:gap-[26px] max-[600px]:pb-[86px] [&.is-scan-only_.rewards-members__actions-heading]:hidden [&.is-scan-only_.rewards-member__actions]:hidden [&.is-scan-only_.rewards-member__menu]:hidden [&.is-scan-only_.rewards-whatsapp]:hidden"
const rewardsMembersToolbar = "grid grid-cols-[minmax(0,1fr)_170px_auto] items-stretch gap-[10px] max-[600px]:grid-cols-[minmax(0,1fr)_144px]"
const rewardsMembersSearch = "relative flex min-w-0 items-center gap-[9px] rounded-[10px] border border-(--manage-line) bg-(--manage-surface) px-3 text-(--manage-muted) max-[600px]:min-h-[46px]"
const rewardsMembersSelect = "min-w-0 rounded-[10px] border border-(--manage-line) bg-(--manage-surface) px-3 py-0 text-(--manage-ink) max-[600px]:min-h-[46px]"
const rewardsMembersScan = "whitespace-nowrap max-[600px]:fixed max-[600px]:right-5 max-[600px]:bottom-[max(18px,env(safe-area-inset-bottom))] max-[600px]:left-5 max-[600px]:z-[25] max-[600px]:flex max-[600px]:w-auto max-[600px]:min-h-[54px] max-[600px]:justify-center max-[600px]:rounded-md max-[600px]:shadow-lg"
const rewardsMembersList = "border-0 bg-transparent"
const rewardsMembersTableHead = "grid grid-cols-[minmax(0,1fr)_120px_32px] items-center gap-x-[14px] pb-[11px] text-(--manage-muted) min-[601px]:grid-cols-[minmax(0,1fr)_120px_128px] max-[600px]:grid-cols-[minmax(0,1fr)_88px_28px] max-[600px]:gap-x-[9px]"
const rewardsMemberRow = "relative grid min-h-[68px] grid-cols-[minmax(0,1fr)_120px_32px] items-center gap-x-[14px] border-t border-(--manage-line) min-[601px]:grid-cols-[minmax(0,1fr)_120px_128px] max-[600px]:min-h-[72px] max-[600px]:grid-cols-[minmax(0,1fr)_88px_28px] max-[600px]:gap-x-[9px]"
const rewardsMemberOpen = "col-span-2 grid grid-cols-[44px_minmax(0,1fr)_120px] items-center gap-[12px] border-0 bg-transparent py-[11px] text-left text-inherit cursor-pointer max-[600px]:grid-cols-[42px_minmax(0,1fr)_88px] max-[600px]:gap-[10px]"
const rewardsMemberAvatar = "grid size-[44px] place-items-center rounded-full bg-[#e6ebf2] text-sm font-semibold text-[#344054] max-[600px]:size-[42px]"
const rewardsMemberIdentity = "grid min-w-0 gap-[2px]"
const rewardsMemberActions = "hidden min-[601px]:flex min-[601px]:justify-center min-[601px]:gap-[7px]"
const rewardsMemberAction = "grid size-8 place-items-center rounded-[7px] border border-(--manage-line) bg-(--manage-surface) text-[#38516f] cursor-pointer hover:border-[#99b5d9] hover:bg-primary-soft hover:text-primary"
const rewardsMemberMenu = "relative min-[601px]:hidden"
const rewardsMemberDialog = "fixed inset-0 z-[100] grid place-items-center overflow-y-auto bg-[rgba(17,24,39,.46)] p-[18px] max-[600px]:items-end max-[600px]:p-0"
const rewardsMemberPanel = "relative w-full max-w-[620px] max-h-[calc(100dvh-36px)] overflow-auto rounded-xl bg-(--manage-surface) p-6 shadow-lg max-[600px]:max-h-[88dvh] max-[600px]:rounded-t-xl max-[600px]:rounded-b-none max-[600px]:px-4"
const rewardsDialogClose = "absolute top-3 right-3 grid size-[34px] place-items-center rounded-full border-0 bg-(--manage-page) text-(--manage-muted) cursor-pointer"
const rewardsSummary = "mt-[14px] grid grid-cols-3 gap-2 max-[600px]:grid-cols-2"
const rewardsSummaryItem = "grid gap-1 rounded-[9px] border border-(--manage-line) bg-(--manage-page) p-[10px]"
const rewardsTransaction = "mt-5 grid grid-cols-[1fr_1fr_auto] items-end gap-[10px] rounded-xl bg-success-soft p-[14px] max-[700px]:grid-cols-1"
const rewardsTransactionRedeem = "mt-[9px] grid grid-cols-[1fr_auto] items-end gap-[10px] rounded-xl bg-[#fff9ec] p-[14px] max-[700px]:grid-cols-1"
const rewardsScanner = "fixed inset-0 z-[110] grid place-items-end"
const rewardsScannerSheet = "relative w-full max-w-[520px] rounded-t-xl bg-(--manage-surface) p-5 shadow-lg max-[600px]:px-4"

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
      className={`${rewardsMembersRoot} ${role === "owner" ? "can-manage-members" : "is-scan-only"}`}
    >
      <form
        className={rewardsMembersToolbar}
        onSubmit={(event) => {
          event.preventDefault();
          void load(query, segment);
        }}
      >
        <label className={rewardsMembersSearch}>
          <Search size={16} />
          <input
            className="w-full min-w-0 border-0 bg-transparent outline-0 text-(--manage-ink) max-[600px]:min-h-[46px]"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search members…"
          />
          <button
            type="submit"
            className="hidden"
            aria-label="Search members"
            title="Search members"
          >
            <Search size={16} />
          </button>
        </label>
        <select
          className={rewardsMembersSelect}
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
          className={`manage-button is-primary inline-flex min-h-8 items-center justify-center gap-2 rounded border border-(--manage-line) bg-(--manage-surface) px-3 py-1.5 text-sm font-normal text-(--manage-ink) no-underline cursor-pointer [&.is-primary]:border-(--manage-accent) [&.is-primary]:bg-(--manage-accent) [&.is-primary]:text-white [&.is-danger]:border-red-200 [&.is-danger]:text-red-700 disabled:cursor-wait disabled:opacity-60 ${rewardsMembersScan}`}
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
      {message ? <div className="manage-alert flex items-center justify-between gap-3 border border-red-200 rounded-md bg-red-50 p-3 text-red-800 text-xs [&.is-success]:border-emerald-200 [&.is-success]:bg-emerald-50 [&.is-success]:text-emerald-700 [&_.manage-button]:min-h-[30px] [&_.manage-button]:px-2.5 [&_.manage-button]:py-1.5 [&_.manage-button]:text-xs">{message}</div> : null}
      {!program?.isActive ? (
        <div className="manage-alert justify-between [&_a]:whitespace-nowrap [&_a]:font-bold [&_a]:text-success flex items-center justify-between gap-3 border border-red-200 rounded-md bg-red-50 p-3 text-red-800 text-xs [&.is-success]:border-emerald-200 [&.is-success]:bg-emerald-50 [&.is-success]:text-emerald-700 [&_.manage-button]:min-h-[30px] [&_.manage-button]:px-2.5 [&_.manage-button]:py-1.5 [&_.manage-button]:text-xs">
          Rewards are paused, so staff cannot add or redeem balance.{" "}
          <a href="?tab=loyalty">Open Rewards program</a> and turn it on first.
        </div>
      ) : null}
      <div className={rewardsMembersList}>
        <div className={rewardsMembersTableHead}>
          <strong className="col-[1] text-base font-semibold">
            Members <span>· {members.length}</span>
          </strong>
          <span className="col-[2] text-right text-sm font-semibold min-[601px]:col-[3] min-[601px]:text-center">{programColumn(program)}</span>
          <span className="rewards-members__actions-heading hidden min-[601px]:col-[3] min-[601px]:block min-[601px]:text-center min-[601px]:text-sm min-[601px]:font-semibold">Actions</span>
        </div>
        {loading ? (
          null
        ) : members.length ? (
          members.map((member) => (
            <article key={member.memberId} className={rewardsMemberRow}>
              <button
                className={rewardsMemberOpen}
                onClick={() => void open(member)}
              >
                <span className={rewardsMemberAvatar} aria-hidden="true">
                  {(member.name || "L").charAt(0).toUpperCase()}
                </span>
                <span className={rewardsMemberIdentity}>
                  <strong className="truncate text-sm font-semibold text-(--manage-ink)">{member.name || "Loyalty customer"}</strong>
                  <small className="truncate text-xs text-(--manage-muted)">ID: {shortMemberId(member.memberId)}</small>
                </span>
                <b className="text-right text-sm font-medium tabular-nums text-(--manage-ink)">{memberValue(member, program)}</b>
              </button>
              <div className={`${rewardsMemberActions} rewards-member__actions`}>
                <a
                  className={rewardsMemberAction}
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
                  className={rewardsMemberAction}
                  onClick={() => editMember(member)}
                  aria-label={`Edit ${member.name || member.phone}`}
                  title="Edit member"
                >
                  <Pencil size={15} />
                </button>
                <button
                  type="button"
                  className={`${rewardsMemberAction} text-danger hover:border-danger hover:bg-danger-soft hover:text-danger`}
                  onClick={() => void deleteMember(member)}
                  aria-label={`Archive ${member.name || member.phone}`}
                  title="Archive member"
                >
                  <Trash2 size={15} />
                </button>
              </div>
              <div className={`${rewardsMemberMenu} rewards-member__menu`}>
                <button
                  type="button"
                  className="grid size-[34px] place-items-center rounded-md border-0 bg-transparent text-(--manage-muted) cursor-pointer hover:bg-primary-soft hover:text-primary min-[601px]:hidden"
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
                  <div className="absolute right-0 z-[35] grid w-[158px] gap-[2px] rounded-md border border-(--manage-line) bg-(--manage-surface) p-[5px] shadow-lg">
                    <a
                      className="flex min-h-[34px] items-center gap-2 rounded-md px-[9px] py-[7px] text-xs font-medium text-success no-underline hover:bg-(--manage-page)"
                      href={`https://wa.me/${member.phone.replace(/\D/g, "")}?text=${encodeURIComponent(whatsappReminder(member, program))}`}
                      target="_blank"
                      rel="noreferrer"
                    >
                      <MessageCircle size={15} />
                      WhatsApp
                    </a>
                    <button
                      type="button"
                      className="flex min-h-[34px] items-center gap-2 rounded-md border-0 bg-transparent px-[9px] py-[7px] text-xs font-medium text-(--manage-ink) cursor-pointer hover:bg-(--manage-page)"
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
                      className="flex min-h-[34px] items-center gap-2 rounded-md border-0 bg-transparent px-[9px] py-[7px] text-xs font-medium text-danger cursor-pointer hover:bg-danger-soft"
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
          <p className="my-[18px] text-sm text-(--manage-muted)">No loyalty members found for this filter.</p>
        )}
      </div>
      {editing ? (
        <div
          className={rewardsMemberDialog}
          role="dialog"
          aria-modal="true"
          aria-label="Edit loyalty member"
        >
          <div className={`${rewardsMemberPanel} grid max-w-[420px] gap-[13px]`}>
            <button
              className={rewardsDialogClose}
              onClick={() => setEditing(null)}
              aria-label="Close"
            >
              <X size={20} />
            </button>
            <h2 className="m-0 type-card-title! text-(--manage-ink)">Edit member</h2>
            <p className="m-0 text-xs text-(--manage-muted)">Update the customer’s name or mobile number.</p>
            <label className="grid gap-[6px] text-xs font-bold text-(--manage-ink)">
              Name
              <input
                className="min-h-[40px] rounded-md border border-(--manage-line) bg-(--manage-surface) px-[10px] text-(--manage-ink)"
                value={editName}
                onChange={(event) => setEditName(event.target.value)}
                autoComplete="name"
              />
            </label>
            <label className="grid gap-[6px] text-xs font-bold text-(--manage-ink)">
              Mobile number
              <input
                className="min-h-[40px] rounded-md border border-(--manage-line) bg-(--manage-surface) px-[10px] text-(--manage-ink)"
                value={editPhone}
                onChange={(event) => setEditPhone(event.target.value)}
                type="tel"
                inputMode="tel"
                autoComplete="tel"
              />
            </label>
            <footer className="mt-1 flex justify-end gap-2">
              <button
                type="button"
                className="manage-button inline-flex min-h-8 items-center justify-center gap-2 rounded border border-(--manage-line) bg-(--manage-surface) px-3 py-1.5 text-sm font-normal text-(--manage-ink) no-underline cursor-pointer [&.is-primary]:border-(--manage-accent) [&.is-primary]:bg-(--manage-accent) [&.is-primary]:text-white [&.is-danger]:border-red-200 [&.is-danger]:text-red-700 disabled:cursor-wait disabled:opacity-60"
                onClick={() => setEditing(null)}
              >
                Cancel
              </button>
              <button
                type="button"
                className="manage-button is-primary inline-flex min-h-8 items-center justify-center gap-2 rounded border border-(--manage-line) bg-(--manage-surface) px-3 py-1.5 text-sm font-normal text-(--manage-ink) no-underline cursor-pointer [&.is-primary]:border-(--manage-accent) [&.is-primary]:bg-(--manage-accent) [&.is-primary]:text-white [&.is-danger]:border-red-200 [&.is-danger]:text-red-700 disabled:cursor-wait disabled:opacity-60"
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
          className={rewardsScanner}
          role="dialog"
          aria-modal="true"
          aria-label="Scan member QR"
        >
          <button
            className="absolute inset-0 border-0 bg-[rgba(2,6,23,.62)]"
            type="button"
            aria-label="Close scanner"
            onClick={() => setScannerOpen(false)}
          />
          <section className={rewardsScannerSheet}>
            <header className="flex items-start justify-between gap-3">
              <div>
                <h2 className="m-0 text-[17px] text-(--manage-ink)">Scan member QR</h2>
                <p className="mt-1 mb-0 text-xs leading-[1.45] text-(--manage-muted)">
                  Use this phone’s rear camera to scan the customer’s loyalty
                  card.
                </p>
              </div>
              <button
                className="grid size-[34px] place-items-center rounded-md border border-(--manage-line) bg-(--manage-surface) text-(--manage-ink)"
                type="button"
                aria-label="Close scanner"
                onClick={() => setScannerOpen(false)}
              >
                <X size={19} />
              </button>
            </header>
            <div className="relative grid min-h-[250px] place-items-center overflow-hidden rounded-xl bg-[#0f172a] text-white my-4 max-[600px]:min-h-[300px]">
              <video className="absolute size-full object-cover" ref={videoRef} muted playsInline />
              <span className="relative z-[1] flex items-center gap-[7px] rounded-md border border-white/55 bg-[rgba(15,23,42,.58)] px-[9px] py-[7px] text-xs">
                <QrCode size={22} />
                Align the QR code inside the frame
              </span>
            </div>
            {scannerMessage ? (
              <p className="mb-[10px] mt-0 text-xs text-[#9a5a0b]" role="status">
                {scannerMessage}
              </p>
            ) : null}
            <form
              className="grid grid-cols-[minmax(0,1fr)_auto] items-end gap-2 max-[600px]:grid-cols-1"
              onSubmit={(event) => {
                event.preventDefault();
                void openMember(manualCode);
              }}
            >
              <label className="grid gap-[5px] text-xs font-bold text-(--manage-ink)">
                Or enter member code
                <input
                  className="min-h-[38px] rounded-md border border-(--manage-line) bg-(--manage-surface) px-[10px] text-(--manage-ink)"
                  value={manualCode}
                  onChange={(event) => setManualCode(event.target.value)}
                  placeholder="T2C-LOYALTY:…"
                />
              </label>
              <button
                className="manage-button inline-flex min-h-8 items-center justify-center gap-2 rounded border border-(--manage-line) bg-(--manage-surface) px-3 py-1.5 text-sm font-normal text-(--manage-ink) no-underline cursor-pointer [&.is-primary]:border-(--manage-accent) [&.is-primary]:bg-(--manage-accent) [&.is-primary]:text-white [&.is-danger]:border-red-200 [&.is-danger]:text-red-700 disabled:cursor-wait disabled:opacity-60"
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
        <div className={rewardsMemberDialog} role="dialog" aria-modal="true">
          <div className={rewardsMemberPanel}>
            <button
              className={rewardsDialogClose}
              onClick={() => setSelected(null)}
              aria-label="Close"
            >
              <X size={20} />
            </button>
            <header>
              <small className="text-[10px] font-bold tracking-[0.08em] text-(--manage-muted)">LOYALTY MEMBER</small>
              <h2 className="m-0 text-xl text-(--manage-ink)">{selected.name || "Loyalty customer"}</h2>
              <p className="mt-1 mb-0 text-sm text-(--manage-muted)">{selected.phone}</p>
              <div className={rewardsSummary}>
                <span className={rewardsSummaryItem}>
                  <small className="text-[10px] font-bold tracking-[0.04em] text-(--manage-muted) uppercase">{programColumn(program)}</small>
                  <strong className="text-sm tabular-nums text-(--manage-ink)">{memberValue(selected, program)}</strong>
                </span>
                <span className={rewardsSummaryItem}>
                  <small className="text-[10px] font-bold tracking-[0.04em] text-(--manage-muted) uppercase">Reward status</small>
                  <strong className="text-sm tabular-nums text-(--manage-ink)">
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
                  <span className={`${rewardsSummaryItem} max-[600px]:col-span-2`}>
                    <small className="text-[10px] font-bold tracking-[0.04em] text-(--manage-muted) uppercase">Expires</small>
                    <strong className="text-sm tabular-nums text-(--manage-ink)">
                      {new Date(selected.expiresAt).toLocaleDateString()}
                    </strong>
                  </span>
                ) : null}
              </div>
              <a
                className="rewards-whatsapp mt-3 inline-flex w-fit items-center gap-[7px] rounded-md bg-success px-[11px] py-[9px] text-xs font-bold text-white no-underline hover:opacity-90"
                href={`https://wa.me/${selected.phone.replace(/\D/g, "")}?text=${encodeURIComponent(whatsappReminder(selected, program))}`}
                target="_blank"
                rel="noreferrer"
              >
                <MessageCircle size={16} />
                Send WhatsApp reminder
              </a>
            </header>
            {!program?.isActive ? (
              <p className="mt-[15px] mb-[-7px] rounded-md bg-[#fff7e8] px-3 py-[10px] text-xs leading-[1.4] text-[#815414]">
                This loyalty program is paused. An owner must activate it before
                staff can update this member.
              </p>
            ) : null}
            <div className={rewardsTransaction}>
              <label className="grid gap-[5px] text-xs font-bold text-(--manage-ink)">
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
                  className="min-h-[37px] rounded-md border border-(--manage-line) bg-(--manage-surface) px-[9px] text-(--manage-ink)"
                  type="number"
                  min="0"
                  step="0.01"
                  value={billAmount}
                  onChange={(event) => setBillAmount(event.target.value)}
                  placeholder="0.00"
                />
              </label>
              <label className="grid gap-[5px] text-xs font-bold text-(--manage-ink)">
                Receipt reference <em>recommended</em>
                <input
                  className="min-h-[37px] rounded-md border border-(--manage-line) bg-(--manage-surface) px-[9px] text-(--manage-ink)"
                  value={receiptReference}
                  onChange={(event) => setReceiptReference(event.target.value)}
                  placeholder="Receipt no."
                />
              </label>
              <button
                className="manage-button is-primary inline-flex min-h-8 items-center justify-center gap-2 rounded border border-(--manage-line) bg-(--manage-surface) px-3 py-1.5 text-sm font-normal text-(--manage-ink) no-underline cursor-pointer [&.is-primary]:border-(--manage-accent) [&.is-primary]:bg-(--manage-accent) [&.is-primary]:text-white [&.is-danger]:border-red-200 [&.is-danger]:text-red-700 disabled:cursor-wait disabled:opacity-60"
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
            <div className={rewardsTransactionRedeem}>
              {programType(program) === "rewards" ? (
                <label className="grid gap-[5px] text-xs font-bold text-(--manage-ink)">
                  Redeem rewards amount
                  <input
                    className="min-h-[37px] rounded-md border border-(--manage-line) bg-(--manage-surface) px-[9px] text-(--manage-ink)"
                    type="number"
                    min="0"
                    step="0.01"
                    value={rewardAmount}
                    onChange={(event) => setRewardAmount(event.target.value)}
                    placeholder="0.00"
                  />
                </label>
              ) : (
                <label className="grid gap-[5px] text-xs font-bold text-(--manage-ink)">
                  {programType(program) === "stamps"
                    ? "Reward available after"
                    : "Points required"}
                  <input
                    className="min-h-[37px] rounded-md border border-(--manage-line) bg-(--manage-surface) px-[9px] text-(--manage-ink)"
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
                className="manage-button inline-flex min-h-8 items-center justify-center gap-2 rounded border border-(--manage-line) bg-(--manage-surface) px-3 py-1.5 text-sm font-normal text-(--manage-ink) no-underline cursor-pointer [&.is-primary]:border-(--manage-accent) [&.is-primary]:bg-(--manage-accent) [&.is-primary]:text-white [&.is-danger]:border-red-200 [&.is-danger]:text-red-700 disabled:cursor-wait disabled:opacity-60"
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
            <section className="mt-[22px]">
              <h3 className="mt-0 mb-2 text-[15px]">Activity</h3>
              {ledger.length ? (
                ledger.map((row) => (
                  <div className="grid grid-cols-[80px_1fr] gap-x-[10px] gap-y-[3px] border-t border-(--manage-line) py-[10px]" key={row.id}>
                    <span className={`text-xs capitalize text-(--manage-muted) ${row.type}`}>
                      {row.type === "earn"
                        ? "Added"
                        : row.type === "redeem"
                          ? "Redeemed"
                          : row.type === "reverse"
                            ? "Reversed"
                            : "Expired"}
                    </span>
                    <strong className="text-right text-success">
                      {row.amount.startsWith("-") ? "-" : "+"}
                      {programType(program) === "rewards"
                        ? money(row.amount.replace("-", ""))
                        : Number(row.amount.replace("-", "")).toLocaleString()}
                    </strong>
                    <small className="col-span-2 text-[11px] text-(--manage-muted)">
                      {new Date(row.createdAt).toLocaleString()} ·{" "}
                      {row.createdBy}
                      {row.receiptReference
                        ? ` · Receipt ${row.receiptReference}`
                        : ""}
                    </small>
                  </div>
                ))
              ) : (
                <p className="text-sm text-(--manage-muted)">No loyalty activity yet.</p>
              )}
            </section>
          </div>
        </div>
      ) : null}
    </section>
  );
}
