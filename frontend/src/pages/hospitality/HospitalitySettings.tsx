import { useCallback, useEffect, useMemo, useState } from "react";
import type { FormEvent } from "react";
import Bell from "lucide-react/dist/esm/icons/bell.js";
import Check from "lucide-react/dist/esm/icons/check.js";
import Eye from "lucide-react/dist/esm/icons/eye.js";
import ExternalLink from "lucide-react/dist/esm/icons/external-link.js";
import KeyRound from "lucide-react/dist/esm/icons/key-round.js";
import LoaderCircle from "lucide-react/dist/esm/icons/loader-circle.js";
import Mail from "lucide-react/dist/esm/icons/mail.js";
import CircleHelp from "lucide-react/dist/esm/icons/circle-help.js";
import Ellipsis from "lucide-react/dist/esm/icons/ellipsis.js";
import Moon from "lucide-react/dist/esm/icons/moon.js";
import Plus from "lucide-react/dist/esm/icons/plus.js";
import Settings from "lucide-react/dist/esm/icons/settings.js";
import Sun from "lucide-react/dist/esm/icons/sun.js";
import { ManageShell } from "../../components/manage/ManageShell";
import { DashboardHeaderTools } from "../../components/manage/DashboardHeaderTools";
import { HospitalityActivityNotifications } from "./HospitalityActivityNotifications";
import { apiFetch, displayError, jsonBody } from "../../lib/api";
import { currentOrganizationId, organizationWorkspaceHref } from "../../lib/organizationRoute";
import { schoolWorkspaceNav } from "../school/schoolWorkspaceNav";
import "./HospitalitySettings.css";

const workspaceStyleManageButton = "[.hospitality-feedback>&.is-primary]:[justify-content:center] [.hospitality-feedback>&.is-primary]:[background:#0b4bcb] [.hospitality-feedback>&.is-primary]:[color:#fff]"
const workspaceStyleIsActive = "[.hospitality-tabs_button&]:[background:#0b4bcb] [.hospitality-tabs_button&]:[color:#fff] [.hospitality-public-tabs_button&]:[background:#0b4bcb] [.hospitality-public-tabs_button&]:[color:#fff] [.hospitality-admin-tabs_button&]:[background:#fff] [.hospitality-admin-tabs_button&]:[color:#0e6576] [.hospitality-admin-tabs_button&]:[box-shadow:0_4px_12px_#123b4a18]"

type Role = "owner" | "manager" | "waiter" | "kitchen" | "barista" | "cashier" | "inventory_manager" | "reception";
type TeamRole = Role | "none";
type Capability = "overview" | "profile" | "menu" | "feedback" | "staff" | "loyalty" | "ordering" | "billing" | "inventory" | "analytics";
type TeamMember = { id: number; name: string; email: string; role: TeamRole; status: "active" | "invited"; isCurrentUser: boolean; extraCapabilities: Capability[] };
type EmployeeOption = { id: number; name: string; position: string; email: string; username: string };
type SettingsPayload = {
  shell: { isSuperAdmin: boolean; role: Role; capabilities: string[]; currentSchool: { id: number; name: string; logo: string | null; organizationType: string; publicIdentifier: string }; schools: Array<{ id: number; name: string }>; user: { displayName: string } };
  settings: { notifications: { newFeedbackEmail: boolean; lowRatingFeedbackEmail: boolean; weeklySummaryEmail: boolean }; organizationCode: string };
  team?: TeamMember[];
  employees?: EmployeeOption[];
};

const tabs = ["General", "Staff & Access", "Notifications", "Integrations", "Advanced"] as const;
type Tab = (typeof tabs)[number];
const roles: Array<{ value: Role; label: string; detail: string }> = [
  { value: "owner", label: "Owner", detail: "Full control, including team access and internal settings." },
  { value: "manager", label: "Manager", detail: "Can manage menu, orders, and reports." },
  { value: "waiter", label: "Waiter", detail: "Can verify, edit, and progress table orders." },
  { value: "kitchen", label: "Kitchen", detail: "Can only start preparing and mark orders ready." },
  { value: "barista", label: "Barista", detail: "Uses the kitchen queue for drink orders and marks them ready." },
  { value: "cashier", label: "Cashier", detail: "Can collect cash or online payments, close bills, and issue receipts." },
  { value: "inventory_manager", label: "Inventory manager", detail: "Can receive stock, record waste, and manage menu recipes." },
  { value: "reception", label: "Reception", detail: "Can run the front desk, see table availability, and manage loyalty members." },
];
const capabilityOptions: Array<{ value: Capability; label: string; detail: string }> = [
  { value: "overview", label: "Overview", detail: "Daily café snapshot." },
  { value: "profile", label: "Profile", detail: "Café details and public page." },
  { value: "menu", label: "Menu", detail: "Menu items and categories." },
  { value: "feedback", label: "Feedback", detail: "Customer feedback." },
  { value: "staff", label: "Employees", detail: "Employee records and cards." },
  { value: "loyalty", label: "Rewards & members", detail: "Customer rewards and members." },
  { value: "ordering", label: "Ordering", detail: "Tables and live orders." },
  { value: "billing", label: "Bills & checkout", detail: "Payments, bills, and receipts." },
  { value: "inventory", label: "Inventory", detail: "Stock and recipes." },
  { value: "analytics", label: "Analytics", detail: "Café reports." },
];

function organizationId() {
  return currentOrganizationId();
}

export function HospitalitySettingsPage() {
  const id = organizationId();
  const [payload, setPayload] = useState<SettingsPayload | null>(null);
  const [tab, setTab] = useState<Tab>("General");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [saving, setSaving] = useState(false);
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteUsername, setInviteUsername] = useState("");
  const [invitePassword, setInvitePassword] = useState("");
  const [inviteRole, setInviteRole] = useState<TeamRole>("none");
  const [employeeSearch, setEmployeeSearch] = useState("");
  const [selectedEmployeeId, setSelectedEmployeeId] = useState("");
  const [addMemberOpen, setAddMemberOpen] = useState(false);
  const [permissionsOpen, setPermissionsOpen] = useState(false);
  const [memberMenuId, setMemberMenuId] = useState<number | null>(null);
  const [activatingMember, setActivatingMember] = useState<TeamMember | null>(null);
  const [accessMember, setAccessMember] = useState<TeamMember | null>(null);
  const [extraCapabilities, setExtraCapabilities] = useState<Capability[]>([]);
  const [activationUsername, setActivationUsername] = useState("");
  const [activationPassword, setActivationPassword] = useState("");
  const [organizationCode, setOrganizationCode] = useState("");
  const [darkTheme, setDarkTheme] = useState(() => window.localStorage.getItem("tap2connect:hospitality-theme") !== "light");
  const toggleTheme = () => setDarkTheme((current) => {
    const next = !current;
    window.localStorage.setItem("tap2connect:hospitality-theme", next ? "dark" : "light");
    return next;
  });

  const load = useCallback(async () => {
    try {
      const response = await apiFetch<SettingsPayload>(`/api/organizations/${id}/venue/settings/`);
      setPayload(response);
      setOrganizationCode(response.settings.organizationCode);
    } catch (reason) { setError(displayError(reason)); }
  }, [id]);
  useEffect(() => { void load(); }, [load]);

  const owner = Boolean(payload?.shell.isSuperAdmin || payload?.shell.role === "owner");
  const visibleTabs = useMemo(() => tabs.filter((item) => owner || !["Staff & Access", "Advanced"].includes(item)), [owner]);
  useEffect(() => { if (!visibleTabs.includes(tab)) setTab("General"); }, [tab, visibleTabs]);

  async function request(data: Record<string, unknown>, method = "PATCH") {
    setSaving(true); setError(""); setNotice("");
    try {
      await apiFetch(`/api/organizations/${id}/venue/settings/`, { method, headers: { "Content-Type": "application/json" }, body: jsonBody(data) });
      await load();
      setNotice("Saved.");
      return true;
    } catch (reason) { setError(displayError(reason)); }
    finally { setSaving(false); }
    return false;
  }

  async function invite(event: FormEvent) {
    event.preventDefault();
    const saved = await request({ action: "invite", email: inviteEmail, username: inviteUsername, password: invitePassword, role: inviteRole }, "POST");
    if (saved) { setInviteEmail(""); setInviteUsername(""); setInvitePassword(""); setInviteRole("none"); setEmployeeSearch(""); setSelectedEmployeeId(""); setAddMemberOpen(false); }
  }

  if (!payload) return error ? <div className="manage-state grid min-h-[60vh] place-items-center text-muted text-sm" role="alert">{error}</div> : null;
  const { shell, settings } = payload;
  const school = shell.currentSchool;
  const employeeOptions = (payload.employees || []).filter((employee) => `${employee.name} ${employee.position} ${employee.email}`.toLowerCase().includes(employeeSearch.trim().toLowerCase()));
  const selectEmployee = (employee: EmployeeOption) => {
    setSelectedEmployeeId(String(employee.id));
    setInviteEmail(employee.email || "");
    setInviteUsername(employee.username || employee.name.toLowerCase().replace(/[^a-z0-9]+/g, ".").replace(/^\.|\.$/g, ""));
  };
  const navigation = schoolWorkspaceNav(school.id, shell.isSuperAdmin, "hospitality", shell.capabilities);
  const changeRole = (member: TeamMember, role: TeamRole) => void request({ action: "role", id: member.id, role });
  const removeMember = (member: TeamMember) => {
    if (!window.confirm(`Remove ${member.name} from this dashboard?`)) return;
    void request({ action: "remove", id: member.id }, "DELETE");
  };
  const activateMember = async () => {
    if (!activatingMember) return;
    await request({ action: "activate", id: activatingMember.id, username: activationUsername, password: activationPassword });
    setActivatingMember(null); setActivationUsername(""); setActivationPassword("");
  };
  const openAccess = (member: TeamMember) => { setMemberMenuId(null); setAccessMember(member); setExtraCapabilities(member.extraCapabilities || []); };
  const saveAccess = async () => {
    if (!accessMember) return;
    const saved = await request({ action: "capabilities", id: accessMember.id, extraCapabilities });
    if (saved) setAccessMember(null);
  };

  return <ManageShell
    brand={school.name} brandDetail={shell.isSuperAdmin ? "Platform administrator · Organization workspace" : "Hospitality organization"}
    logo={school.logo || undefined} className={`manage-app--hospitality ${darkTheme ? "manage-app--hospitality-theme-dark" : "manage-app--hospitality-theme-light"}`}
    nav={navigation}
    title="Settings"
    userName={shell.user.displayName} userAvatar={school.logo || undefined} userRole={shell.isSuperAdmin ? "Platform administrator" : roles.find((role) => role.value === shell.role)?.label || "Organization member"}
    accent="#145fe2" showNotifications={false}
    schoolOptions={shell.schools.length > 1 ? shell.schools : undefined} selectedSchool={school.id}
    workspaceSelectorLabel="Organization workspace"
    onSchoolChange={(schoolId) => { window.location.href = organizationWorkspaceHref(schoolId, "settings"); }}
    actions={<><HospitalityActivityNotifications organizationId={school.id} /><DashboardHeaderTools nav={navigation} organizationId={school.id} enableSupport canRaiseSupport={!shell.isSuperAdmin} /><button type="button" className="manage-icon-button hospitality-theme-toggle border-(--manage-line)! bg-(--manage-surface)! text-(--manage-ink)! [[class*=hospitality-theme-dark]_&]:bg-(--manage-selected)! [[class*=hospitality-theme-dark]_&]:text-amber-300! inline-grid size-8 place-items-center rounded-md border border-(--manage-line) bg-(--manage-surface) text-(--manage-ink) cursor-pointer hover:border-(--t2c-theme-border-strong) hover:bg-(--manage-selected) hover:text-primary" onClick={toggleTheme} aria-label={darkTheme ? "Use light theme" : "Use dark theme"} title={darkTheme ? "Use light theme" : "Use dark theme"}>{darkTheme ? <Sun size={16} /> : <Moon size={16} />}</button><a className={`manage-button is-primary hospitality-preview-action  inline-flex min-h-8 items-center justify-center gap-2 rounded border border-(--manage-line) bg-(--manage-surface) px-3 py-1.5 text-sm font-normal text-(--manage-ink) no-underline cursor-pointer [&.is-primary]:border-(--manage-accent) [&.is-primary]:bg-(--manage-accent) [&.is-primary]:text-white [&.is-danger]:border-red-200 [&.is-danger]:text-red-700 disabled:cursor-wait disabled:opacity-60 ${workspaceStyleManageButton}`} href={`/venue/${school.publicIdentifier}/?preview=dashboard`} target="_blank" rel="noreferrer"><Eye size={14} />Preview profile</a></>}
  >
    <div className="hospitality-settings">
      {error ? <div className="manage-alert school-message flex items-center justify-between gap-3 border border-red-200 rounded-md bg-red-50 p-3 text-red-800 text-xs [&.is-success]:border-emerald-200 [&.is-success]:bg-emerald-50 [&.is-success]:text-emerald-700 [&_.manage-button]:min-h-[30px] [&_.manage-button]:px-2.5 [&_.manage-button]:py-1.5 [&_.manage-button]:text-xs" role="alert">{error}</div> : null}
      {notice ? <div className="manage-alert is-success school-message flex items-center justify-between gap-3 border border-red-200 rounded-md bg-red-50 p-3 text-red-800 text-xs [&.is-success]:border-emerald-200 [&.is-success]:bg-emerald-50 [&.is-success]:text-emerald-700 [&_.manage-button]:min-h-[30px] [&_.manage-button]:px-2.5 [&_.manage-button]:py-1.5 [&_.manage-button]:text-xs" role="status"><Check size={16} />{notice}</div> : null}
      <div className={`hospitality-settings-tabs border-(--manage-line)! [&>button]:text-(--manage-muted)! [&>button.is-active]:border-(--manage-accent)! [&>button.is-active]:text-(--manage-accent)! ${workspaceStyleIsActive}`} role="tablist" aria-label="Settings sections">
        {visibleTabs.map((item) => <button key={item} type="button" role="tab" aria-selected={tab === item} className={tab === item ? "is-active" : ""} onClick={() => setTab(item)}>{item}</button>)}
      </div>

      {tab === "General" ? <section className="manage-card hospitality-settings-card border-(--manage-line)! bg-(--manage-surface)! text-(--manage-ink)! shadow-none! [&_p]:text-(--manage-muted)! [border-width:0.5px] border-(--manage-line) rounded-md bg-(--manage-surface)">
        <div className="hospitality-settings-heading"><Settings size={20} /><div><h2>Workspace settings</h2></div></div>
        <div className="hospitality-settings-callout border-(--manage-line)! bg-(--manage-selected)! text-(--manage-ink)!"><strong>Profile</strong><a className={`manage-button is-primary  inline-flex min-h-8 items-center justify-center gap-2 rounded border border-(--manage-line) bg-(--manage-surface) px-3 py-1.5 text-sm font-normal text-(--manage-ink) no-underline cursor-pointer [&.is-primary]:border-(--manage-accent) [&.is-primary]:bg-(--manage-accent) [&.is-primary]:text-white [&.is-danger]:border-red-200 [&.is-danger]:text-red-700 disabled:cursor-wait disabled:opacity-60 ${workspaceStyleManageButton}`} href={organizationWorkspaceHref(school.id, "profile")}>Open Profile <ExternalLink size={14} /></a></div>
        <div className="hospitality-role-grid [&>article]:border-(--manage-line)! [&>article.is-current]:border-(--manage-accent)! [&>article.is-current]:bg-(--manage-selected)!">{roles.map((role) => <article key={role.value} className={shell.role === role.value ? "is-current" : ""}><strong>{role.label}</strong><p>{role.detail}</p>{shell.role === role.value ? <small>Current role</small> : null}</article>)}</div>
      </section> : null}

      {tab === "Staff & Access" && owner ? <section className="manage-card hospitality-settings-card hospitality-team-access [border-width:0.5px] border-(--manage-line) rounded-md bg-(--manage-surface)">
        <div className="hospitality-section-title hospitality-team-title"><div><h2>Team members</h2><p>Choose a main role, then add only the extra areas each person needs. This works for both all-rounders and larger teams.</p></div><button type="button" className={`manage-button is-primary  inline-flex min-h-8 items-center justify-center gap-2 rounded border border-(--manage-line) bg-(--manage-surface) px-3 py-1.5 text-sm font-normal text-(--manage-ink) no-underline cursor-pointer [&.is-primary]:border-(--manage-accent) [&.is-primary]:bg-(--manage-accent) [&.is-primary]:text-white [&.is-danger]:border-red-200 [&.is-danger]:text-red-700 disabled:cursor-wait disabled:opacity-60 ${workspaceStyleManageButton}`} onClick={() => setAddMemberOpen(true)}><Plus size={17} />Add member</button></div>
        <div className="hospitality-team-table border-(--manage-line)!" role="table" aria-label="Workspace team">
          <div role="row" className="hospitality-team-head border-(--manage-line)! bg-(--manage-surface)! text-(--manage-ink)! type-table-heading!"><span>Member</span><span>Username / email</span><span>Role & access</span><span>Action</span></div>
          {(payload.team || []).map((member) => <div role="row" className="hospitality-team-row" key={member.id}>
            <span className="hospitality-team-name"><strong>{member.name}</strong>{member.isCurrentUser ? <small>You</small> : null}</span><span className="hospitality-team-email">{member.email}</span>
            <div className="hospitality-member-role">{member.isCurrentUser ? <span className="hospitality-role-badge">{roles.find((role) => role.value === member.role)?.label}</span> : <select aria-label={`${member.name} role`} value={member.role} onChange={(event) => changeRole(member, event.target.value as TeamRole)} disabled={saving}><option value="none">No dashboard role</option>{roles.map((role) => <option key={role.value} value={role.value}>{role.label}</option>)}</select>}{member.extraCapabilities?.length ? <small>Also: {member.extraCapabilities.map((capability) => capabilityOptions.find((item) => item.value === capability)?.label).filter(Boolean).join(", ")}</small> : null}</div>
            <div className="hospitality-member-actions"><button type="button" className="hospitality-member-menu-button" aria-label={`Actions for ${member.name}`} aria-expanded={memberMenuId === member.id} onClick={() => setMemberMenuId((current) => current === member.id ? null : member.id)}><Ellipsis size={19} /></button>{memberMenuId === member.id ? <div className="hospitality-member-menu">{member.isCurrentUser ? <span>Current account</span> : <><button type="button" onClick={() => openAccess(member)}>Extra access</button>{member.status === "invited" ? <button type="button" onClick={() => { setMemberMenuId(null); setActivatingMember(member); }}>Set login</button> : null}<button type="button" onClick={() => { setMemberMenuId(null); removeMember(member); }} disabled={saving}>Remove access</button></>}</div> : null}</div>
          </div>)}
        </div>
        {activatingMember ? <div className="hospitality-login-dialog" role="dialog" aria-modal="true" aria-labelledby="activate-login-title"><div><button type="button" aria-label="Close" onClick={() => setActivatingMember(null)}>×</button><h3 id="activate-login-title">Set login for {activatingMember.email}</h3><p>This creates their account. Assign a dashboard role whenever they need workspace access.</p><label>Login username<input autoFocus value={activationUsername} onChange={(event) => setActivationUsername(event.target.value)} placeholder="e.g. jyapu.waiter" /></label><label>Temporary password<input type="password" value={activationPassword} onChange={(event) => setActivationPassword(event.target.value)} minLength={8} placeholder="At least 8 characters" /></label><footer><button type="button" className={`manage-button  inline-flex min-h-8 items-center justify-center gap-2 rounded border border-(--manage-line) bg-(--manage-surface) px-3 py-1.5 text-sm font-normal text-(--manage-ink) no-underline cursor-pointer [&.is-primary]:border-(--manage-accent) [&.is-primary]:bg-(--manage-accent) [&.is-primary]:text-white [&.is-danger]:border-red-200 [&.is-danger]:text-red-700 disabled:cursor-wait disabled:opacity-60 ${workspaceStyleManageButton}`} onClick={() => setActivatingMember(null)}>Cancel</button><button type="button" className={`manage-button is-primary  inline-flex min-h-8 items-center justify-center gap-2 rounded border border-(--manage-line) bg-(--manage-surface) px-3 py-1.5 text-sm font-normal text-(--manage-ink) no-underline cursor-pointer [&.is-primary]:border-(--manage-accent) [&.is-primary]:bg-(--manage-accent) [&.is-primary]:text-white [&.is-danger]:border-red-200 [&.is-danger]:text-red-700 disabled:cursor-wait disabled:opacity-60 ${workspaceStyleManageButton}`} disabled={saving || !activationUsername.trim() || activationPassword.length < 8} onClick={() => void activateMember()}>Activate login</button></footer></div></div> : null}
        {accessMember ? <div className="hospitality-login-dialog" role="dialog" aria-modal="true" aria-labelledby="extra-access-title"><div><button type="button" aria-label="Close" onClick={() => setAccessMember(null)}>×</button><h3 id="extra-access-title">Extra access for {accessMember.name}</h3><p>Their {roles.find((role) => role.value === accessMember.role)?.label || "current"} role stays the same. Select only the additional areas they should use.</p><div className="hospitality-capability-list">{capabilityOptions.map((capability) => <label key={capability.value}><input type="checkbox" checked={extraCapabilities.includes(capability.value)} onChange={(event) => setExtraCapabilities((current) => event.target.checked ? [...current, capability.value] : current.filter((item) => item !== capability.value))} /><span><strong>{capability.label}</strong><small>{capability.detail}</small></span></label>)}</div><footer><button type="button" className={`manage-button  inline-flex min-h-8 items-center justify-center gap-2 rounded border border-(--manage-line) bg-(--manage-surface) px-3 py-1.5 text-sm font-normal text-(--manage-ink) no-underline cursor-pointer [&.is-primary]:border-(--manage-accent) [&.is-primary]:bg-(--manage-accent) [&.is-primary]:text-white [&.is-danger]:border-red-200 [&.is-danger]:text-red-700 disabled:cursor-wait disabled:opacity-60 ${workspaceStyleManageButton}`} onClick={() => setAccessMember(null)}>Cancel</button><button type="button" className={`manage-button is-primary  inline-flex min-h-8 items-center justify-center gap-2 rounded border border-(--manage-line) bg-(--manage-surface) px-3 py-1.5 text-sm font-normal text-(--manage-ink) no-underline cursor-pointer [&.is-primary]:border-(--manage-accent) [&.is-primary]:bg-(--manage-accent) [&.is-primary]:text-white [&.is-danger]:border-red-200 [&.is-danger]:text-red-700 disabled:cursor-wait disabled:opacity-60 ${workspaceStyleManageButton}`} disabled={saving} onClick={() => void saveAccess()}>{saving ? <LoaderCircle size={16} className="is-spinning" /> : <Check size={16} />}Save access</button></footer></div></div> : null}
        {addMemberOpen ? <div className="hospitality-login-dialog" role="dialog" aria-modal="true" aria-labelledby="add-member-title"><form onSubmit={invite}><button type="button" aria-label="Close" onClick={() => setAddMemberOpen(false)}>×</button><h3 id="add-member-title">Give an employee dashboard access</h3><p>Search for the employee first. Their login username is generated automatically.</p><label>Search employees<input autoFocus value={employeeSearch} onChange={(event) => setEmployeeSearch(event.target.value)} placeholder="Search by name or role…" /></label><div className="hospitality-employee-picker">{employeeOptions.length ? employeeOptions.map((employee) => <button type="button" key={employee.id} className={selectedEmployeeId === String(employee.id) ? "is-selected" : ""} onClick={() => selectEmployee(employee)}><strong>{employee.name}</strong><small>{employee.position || "Employee"}{employee.email ? ` · ${employee.email}` : ""}</small></button>) : <p>No matching employees.</p>}</div><label>Email address<input type="email" value={inviteEmail} onChange={(event) => setInviteEmail(event.target.value)} required placeholder="Employee email" /></label><label>Temporary password<input type="password" value={invitePassword} onChange={(event) => setInvitePassword(event.target.value)} minLength={8} placeholder="At least 8 characters" /></label><label>Dashboard role<select value={inviteRole} onChange={(event) => setInviteRole(event.target.value as TeamRole)}><option value="none">Choose a dashboard role</option>{roles.map((role) => <option key={role.value} value={role.value}>{role.label}</option>)}</select></label><button type="button" className="hospitality-role-link" aria-expanded={permissionsOpen} onClick={() => setPermissionsOpen((current) => !current)}><CircleHelp size={16} />View role permissions</button>{permissionsOpen ? <div className="hospitality-role-permissions [&>div]:border-(--manage-line)! [&_p]:text-(--manage-muted)!" role="region" aria-label="Role permissions">{roles.map((role) => <div key={role.value}><strong>{role.label}</strong><p>{role.detail}</p></div>)}</div> : null}<footer><button type="button" className={`manage-button  inline-flex min-h-8 items-center justify-center gap-2 rounded border border-(--manage-line) bg-(--manage-surface) px-3 py-1.5 text-sm font-normal text-(--manage-ink) no-underline cursor-pointer [&.is-primary]:border-(--manage-accent) [&.is-primary]:bg-(--manage-accent) [&.is-primary]:text-white [&.is-danger]:border-red-200 [&.is-danger]:text-red-700 disabled:cursor-wait disabled:opacity-60 ${workspaceStyleManageButton}`} onClick={() => setAddMemberOpen(false)}>Cancel</button><button className={`manage-button is-primary  inline-flex min-h-8 items-center justify-center gap-2 rounded border border-(--manage-line) bg-(--manage-surface) px-3 py-1.5 text-sm font-normal text-(--manage-ink) no-underline cursor-pointer [&.is-primary]:border-(--manage-accent) [&.is-primary]:bg-(--manage-accent) [&.is-primary]:text-white [&.is-danger]:border-red-200 [&.is-danger]:text-red-700 disabled:cursor-wait disabled:opacity-60 ${workspaceStyleManageButton}`} disabled={saving || !selectedEmployeeId || !invitePassword.trim() || invitePassword.length < 8 || inviteRole === "none" || !inviteEmail.trim()}>{saving ? <LoaderCircle size={16} className="is-spinning" /> : <Plus size={17} />}Add access</button></footer></form></div> : null}
      </section> : null}

      {tab === "Notifications" ? <section className="manage-card hospitality-settings-card border-(--manage-line)! bg-(--manage-surface)! text-(--manage-ink)! shadow-none! [&_p]:text-(--manage-muted)! [border-width:0.5px] border-(--manage-line) rounded-md bg-(--manage-surface)"><div className="hospitality-settings-heading"><Bell size={20} /><div><h2>Email notifications</h2></div></div><div className="hospitality-preference-list [&_label]:border-(--manage-line)!">{[
        ["newFeedbackEmail", "New feedback"],
        ["lowRatingFeedbackEmail", "Low-rating feedback"],
        ["weeklySummaryEmail", "Weekly summary"],
      ].map(([key, label]) => <label key={key}><span><Mail size={18} /><strong>{label}</strong></span><input type="checkbox" checked={settings.notifications[key as keyof typeof settings.notifications]} onChange={(event) => void request({ action: "notifications", [key]: event.target.checked })} disabled={saving} /></label>)}</div></section> : null}

      {tab === "Integrations" ? <section className="manage-card hospitality-settings-card border-(--manage-line)! bg-(--manage-surface)! text-(--manage-ink)! shadow-none! [&_p]:text-(--manage-muted)! [border-width:0.5px] border-(--manage-line) rounded-md bg-(--manage-surface)"><h2>Integrations</h2><div className="hospitality-unavailable border-(--manage-line)! bg-(--manage-surface)! text-(--manage-ink)!"><strong>Google Business Profile</strong></div></section> : null}
      {tab === "Advanced" && owner ? <section className="manage-card hospitality-settings-card border-(--manage-line)! bg-(--manage-surface)! text-(--manage-ink)! shadow-none! [&_p]:text-(--manage-muted)! [border-width:0.5px] border-(--manage-line) rounded-md bg-(--manage-surface)"><div className="hospitality-settings-heading"><KeyRound size={20} /><div><h2>Advanced</h2></div></div><form className="hospitality-advanced-form" onSubmit={(event) => { event.preventDefault(); void request({ action: "organization_code", organizationCode }); }}><label>Organization code<input value={organizationCode} onChange={(event) => setOrganizationCode(event.target.value.toUpperCase())} maxLength={12} /></label><button className={`manage-button is-primary  inline-flex min-h-8 items-center justify-center gap-2 rounded border border-(--manage-line) bg-(--manage-surface) px-3 py-1.5 text-sm font-normal text-(--manage-ink) no-underline cursor-pointer [&.is-primary]:border-(--manage-accent) [&.is-primary]:bg-(--manage-accent) [&.is-primary]:text-white [&.is-danger]:border-red-200 [&.is-danger]:text-red-700 disabled:cursor-wait disabled:opacity-60 ${workspaceStyleManageButton}`} disabled={saving}>{saving ? <LoaderCircle size={15} className="is-spinning" /> : <Check size={15} />}Save internal settings</button></form></section> : null}
    </div>
  </ManageShell>;
}
