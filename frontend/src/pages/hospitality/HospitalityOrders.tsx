import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import QRCode from "qrcode";
import BellRing from "lucide-react/dist/esm/icons/bell-ring.js";
import Check from "lucide-react/dist/esm/icons/check.js";
import CheckCircle2 from "lucide-react/dist/esm/icons/check-circle-2.js";
import ChefHat from "lucide-react/dist/esm/icons/chef-hat.js";
import GitMerge from "lucide-react/dist/esm/icons/git-merge.js";
import ClipboardCheck from "lucide-react/dist/esm/icons/clipboard-check.js";
import Clock3 from "lucide-react/dist/esm/icons/clock-3.js";
import Download from "lucide-react/dist/esm/icons/download.js";
import Pencil from "lucide-react/dist/esm/icons/pencil.js";
import Plus from "lucide-react/dist/esm/icons/plus.js";
import QrCode from "lucide-react/dist/esm/icons/qr-code.js";
import Trash2 from "lucide-react/dist/esm/icons/trash-2.js";
import UserRound from "lucide-react/dist/esm/icons/user-round.js";
import X from "lucide-react/dist/esm/icons/x.js";
import { apiFetch, displayError, jsonBody } from "../../lib/api";
import { browserAlertPermission, requestBrowserAlerts, sendBrowserAlert } from "../../lib/orderNotifications";
import { notify } from "../../lib/notices";
import { Field, SelectInput, TextArea, TextInput } from "../../components/manage/FormControls";

const ordersStyleHospitalityOrderTable = "[display:grid] [grid-template-columns:90px_1fr] [gap:15px] [align-items:center] [border-top:1px_solid_var(--manage-line)] [padding:16px_26px] [&>div]:[display:grid] [&>div]:[width:74px] [&>div]:[height:74px] [&>div]:[place-items:center] [&>div]:[border-radius:12px] [&>div]:[background:#f4f8fd] [&>div]:[color:#176ce4] [&_img]:[width:74px] [&_img]:[height:74px] [&_img]:[border-radius:8px] [&_section]:[display:grid] [&_section]:[gap:5px] [&_strong]:[display:block] [&_small]:[display:block] [&_strong]:[color:var(--manage-ink)] [&_small]:[color:var(--manage-muted)] [&_.manage-button]:[width:max-content] [&_.manage-button]:[min-height:34px] [&_.manage-button]:[margin-top:6px] [&_.manage-button]:[padding-inline:12px] [.manage-app--hospitality-theme-dark_&>div]:[background:#172235] [.manage-app--hospitality-theme-dark_&>div]:[color:#60a5fa] [@media(max-width:700px)]:[grid-template-columns:82px_1fr] [@media(max-width:700px)]:[padding-inline:18px] [@media(max-width:700px)]:[&>div]:[width:72px] [@media(max-width:700px)]:[&>div]:[height:72px] [@media(max-width:700px)]:[&_img]:[width:72px] [@media(max-width:700px)]:[&_img]:[height:72px] [&_.hospitality-table-actions_.manage-button]:[margin-top:0]"
const ordersStyleHospitalityTableState = "[width:max-content] [border-radius:999px] [padding:3px_7px] [background:#e7f6ed] [color:#167347] [&.is-occupied]:[background:#fff2d9] [&.is-occupied]:[color:#9a5a00] [&.is-open]:[background:#eaf2ff] [&.is-open]:[color:#1764e6] [.manage-app--hospitality-theme-dark_&.is-available]:[background:#123b32] [.manage-app--hospitality-theme-dark_&.is-available]:[color:#71e3b2] [.manage-app--hospitality-theme-dark_&.is-occupied]:[background:#483715] [.manage-app--hospitality-theme-dark_&.is-occupied]:[color:#f8d77e] [.manage-app--hospitality-theme-dark_&.is-open]:[background:#14294c] [.manage-app--hospitality-theme-dark_&.is-open]:[color:#93c5fd]"
const ordersStyleHospitalityTableActions = "[display:flex] [flex-wrap:wrap] [gap:8px] [margin-top:5px]"
const ordersStyleManageButton = "[&.is-danger]:[border-color:#c33b52] [&.is-danger]:[background:#c33b52] [&.is-danger]:[color:#fff]"
const ordersStyleHospitalityOrderIcon = "[display:grid] [width:36px] [height:36px] [place-items:center] [border:1px_solid_var(--manage-line)] [border-radius:8px] [background:var(--manage-surface)] [color:#36516f] [cursor:pointer] [&:hover]:[border-color:#86a8cd] [&:hover]:[background:#eef5fd] [&:hover]:[color:#1764e6] [&:focus-visible]:[outline:3px_solid_#8fc3ff] [&:focus-visible]:[outline-offset:2px] [&:disabled]:[opacity:.38] [&:disabled]:[cursor:not-allowed] [&.is-approve]:[border-color:#1764e6] [&.is-approve]:[background:#1764e6] [&.is-approve]:[color:#fff] [&.is-reject]:[color:#c33b52] [.manage-app--hospitality-theme-dark_&]:[border-color:#475a76] [.manage-app--hospitality-theme-dark_&]:[background:#172235] [.manage-app--hospitality-theme-dark_&]:[color:#cbd5e1] [.manage-app--hospitality-theme-dark_&.is-approve]:[border-color:#2a72e8] [.manage-app--hospitality-theme-dark_&.is-approve]:[background:#2a72e8] [.manage-app--hospitality-theme-dark_&.is-approve]:[color:#fff] [.manage-app--hospitality-theme-dark_&.is-reject]:[color:#fb7185] [&.is-loyalty]:[color:#7c3aed] [&.is-loyalty:hover]:[border-color:#b9a0ed] [&.is-loyalty:hover]:[background:#f4efff] [&.is-loyalty:hover]:[color:#6d28d9] [.manage-app--hospitality-theme-dark_&.is-loyalty]:[color:#c4b5fd] [.manage-app--hospitality-theme-dark_&.is-loyalty:hover]:[border-color:#8b5cf6] [.manage-app--hospitality-theme-dark_&.is-loyalty:hover]:[background:#2e2251] [.manage-app--hospitality-theme-dark_&.is-loyalty:hover]:[color:#ddd6fe]"
const ordersStyleHospitalityOrdersPage = "[display:grid] [width:100%] [min-width:0] [max-width:1160px] [overflow-x:clip] [gap:22px] [&_.form-control]:[background:var(--manage-surface)]"
const ordersStyleHospitalityOrderCard = "[overflow:hidden] [border:1px_solid_var(--manage-line)] [border-radius:15px] [background:var(--manage-surface)] [box-shadow:0_10px_28px_#0a213315] [&>header]:[padding:22px_26px_8px] [&_h2]:[margin:0] [&_h2]:[color:var(--manage-ink)] [&_p]:[margin:6px_0_0] [&_p]:[color:var(--manage-muted)] [&_form]:[display:grid] [&_form]:[grid-template-columns:minmax(0,1fr)_auto] [&_form]:[gap:18px] [&_form]:[align-items:end] [&_form]:[padding:20px_26px_26px] [&_form_.field]:[margin:0] [&_.manage-button]:[min-height:50px] [&_.manage-button]:[padding-inline:22px] [.manage-app--hospitality-theme-dark_&]:[background:#1f2937] [.manage-app--hospitality-theme-dark_&]:[color:#e2e8f0] [.manage-app--hospitality-theme-dark_&]:[box-shadow:none] [@media(max-width:700px)]:[&>header]:[padding:18px_18px_5px] [@media(max-width:700px)]:[&_form]:[grid-template-columns:1fr] [@media(max-width:700px)]:[&_form]:[padding:16px_18px_20px] [@media(max-width:700px)]:[&_.manage-button]:[width:100%]"
const ordersStyleHospitalityOrderWorkspace = "[&>header]:[padding-bottom:16px] [&>header]:[display:flex] [&>header]:[align-items:flex-start] [&>header]:[justify-content:space-between] [&>header]:[gap:16px] [&>header>.manage-button]:[flex:none] [&>header>.manage-button]:[min-height:38px] [&>header>.manage-button]:[padding-inline:13px] [@media(max-width:700px)]:[&>header]:[align-items:flex-start] [@media(max-width:700px)]:[&>header]:[flex-direction:column] [@media(max-width:700px)]:[&>header>.manage-button]:[width:100%] [overflow:visible] [&>header]:[padding:26px_26px_18px] [&>header>div:first-child]:[margin-right:auto] [&>header_p]:[max-width:520px] [@media(max-width:700px)]:[&>header]:[padding:20px_18px_14px] "
const ordersStyleHospitalityOrderMetrics = "[display:grid] [grid-template-columns:repeat(4,1fr)] [border-top:1px_solid_var(--manage-line)] [border-bottom:1px_solid_var(--manage-line)] [&_span]:[display:flex] [&_span]:[align-items:center] [&_span]:[gap:7px] [&_span]:[min-height:68px] [&_span]:[padding:0_14px] [&_span]:[border-right:1px_solid_var(--manage-line)] [&_span]:[color:#637790] [&_span:last-child]:[border-right:1px_solid_var(--manage-line)] [&_svg]:[color:#1764e6] [&_b]:[color:var(--manage-ink)] [.manage-app--hospitality-theme-dark_&]:[border-color:rgba(148,163,184,.18)] [.manage-app--hospitality-theme-dark_&_span]:[border-color:#3a4b65] [@media(max-width:700px)]:[grid-template-columns:1fr_1fr] [@media(max-width:700px)]:[&_span]:[min-height:58px] [@media(max-width:700px)]:[&_span]:[padding:0_11px] [@media(max-width:700px)]:[&_span]:[border-bottom:1px_solid_var(--manage-line)] [@media(max-width:700px)]:[&_span:nth-child(2n)]:[border-right:0] [@media(max-width:700px)]:[&_span:nth-last-child(-n+2)]:[border-bottom:0] [gap:10px] [border:0] [padding:0_26px_18px] [&_span]:[border:1px_solid_var(--manage-line)] [&_span]:[border-radius:11px] [&_span]:[background:#f8fbff] [&_span_svg]:[flex:none] [&_span_svg]:[color:#3774d7] [&_.is-attention_svg]:[color:#bc7a10] [&_.is-ready_svg]:[color:#168454] [.manage-app--hospitality-theme-dark_&_span]:[background:#172235] [@media(max-width:700px)]:[gap:8px] [@media(max-width:700px)]:[padding:0_18px_14px] [@media(max-width:700px)]:[&_span:nth-child(n)]:[border:1px_solid_var(--manage-line)] "
const ordersStyleHospitalityOrderViewTabs = "[display:flex] [gap:4px] [border-top:1px_solid_var(--manage-line)] [border-bottom:1px_solid_var(--manage-line)] [padding:9px_26px] [background:#fbfcfe] [&_button]:[display:inline-flex] [&_button]:[align-items:center] [&_button]:[gap:8px] [&_button]:[border:0] [&_button]:[border-radius:8px] [&_button]:[background:transparent] [&_button]:[padding:10px_13px] [&_button]:[color:var(--manage-muted)] [&_button]:[cursor:pointer] [&_button:hover]:[background:#edf4ff] [&_button:hover]:[color:#1764e6] [&_button.is-active]:[background:#e8f1ff] [&_button.is-active]:[color:#145bc9] [&_span]:[display:grid] [&_span]:[min-width:28px] [&_span]:[place-items:center] [&_span]:[border-radius:99px] [&_span]:[background:#e8eef5] [&_span]:[padding:2px_5px] [&_span]:[color:#52657d] [.manage-app--hospitality-theme-dark_&]:[border-color:rgba(148,163,184,.18)] [.manage-app--hospitality-theme-dark_&]:[background:#192436] [.manage-app--hospitality-theme-dark_&_button]:[color:#cbd5e1] [.manage-app--hospitality-theme-dark_&_button:hover]:[background:#21395e] [.manage-app--hospitality-theme-dark_&_button:hover]:[color:#bfdbfe] [.manage-app--hospitality-theme-dark_&_button.is-active]:[background:#163966] [.manage-app--hospitality-theme-dark_&_button.is-active]:[color:#bfdbfe] [.manage-app--hospitality-theme-dark_&_span]:[background:#2a3b52] [.manage-app--hospitality-theme-dark_&_span]:[color:#dbeafe] [@media(max-width:700px)]:[padding:8px_18px] [@media(max-width:700px)]:[overflow:auto] [@media(max-width:700px)]:[&_button]:[flex:1] [@media(max-width:700px)]:[&_button]:[justify-content:center] [@media(max-width:700px)]:[&_button]:[white-space:nowrap]"
const ordersStyleHospitalityOrderQueueTabs = "[display:flex] [gap:8px] [padding:16px_26px_4px] [&_button]:[display:inline-flex] [&_button]:[align-items:center] [&_button]:[gap:8px] [&_button]:[border:1px_solid_var(--manage-line)] [&_button]:[border-radius:9px] [&_button]:[background:transparent] [&_button]:[padding:10px_13px] [&_button]:[color:var(--manage-muted)] [&_button]:[cursor:pointer] [&_button.is-active]:[border-color:#1764e6] [&_button.is-active]:[background:#eaf2ff] [&_button.is-active]:[color:#145bc9] [&_button_span]:[display:grid] [&_button_span]:[min-width:19px] [&_button_span]:[height:19px] [&_button_span]:[place-items:center] [&_button_span]:[border-radius:99px] [&_button_span]:[background:#eef2f7] [&_button_span]:[color:#506278] [&_button.is-active_span]:[background:#1764e6] [&_button.is-active_span]:[color:#fff] [.manage-app--hospitality-theme-dark_&_button]:[border-color:#475a76] [.manage-app--hospitality-theme-dark_&_button]:[color:#cbd5e1] [.manage-app--hospitality-theme-dark_&_button.is-active]:[border-color:#3b82f6] [.manage-app--hospitality-theme-dark_&_button.is-active]:[background:#14294c] [.manage-app--hospitality-theme-dark_&_button.is-active]:[color:#93c5fd] [.manage-app--hospitality-theme-dark_&_button_span]:[background:#26354a] [.manage-app--hospitality-theme-dark_&_button_span]:[color:#cbd5e1] [.manage-app--hospitality-theme-dark_&_button.is-active_span]:[background:#2563eb] [.manage-app--hospitality-theme-dark_&_button.is-active_span]:[color:#fff] [@media(max-width:700px)]:[padding-inline:18px] [@media(max-width:700px)]:[&_button]:[flex:1] [@media(max-width:700px)]:[&_button]:[justify-content:center] [@media(max-width:700px)]:[&_button]:[white-space:nowrap] [@media(max-width:700px)]:[&_button]:[padding-inline:9px] [padding-top:18px]"
const ordersStyleHospitalityWaiterCalls = "[margin:8px_26px_6px] [border:1px_solid_#b9d8ff] [border-radius:11px] [background:#f5faff] [&>header]:[display:flex] [&>header]:[align-items:center] [&>header]:[justify-content:space-between] [&>header]:[gap:12px] [&>header]:[padding:11px_14px] [&_article]:[display:flex] [&_article]:[align-items:center] [&_article]:[justify-content:space-between] [&_article]:[gap:12px] [&_article]:[padding:11px_14px] [&>header]:[border-bottom:1px_solid_#d5e6fb] [&>header]:[color:#17466d] [&>header_span]:[border-radius:99px] [&>header_span]:[background:#dceeff] [&>header_span]:[padding:3px_7px] [&>header_span]:[color:#1764e6] [&_article+article]:[border-top:1px_solid_#dbeafa] [&_article>div]:[display:grid] [&_article>div]:[gap:3px] [&_b]:[color:var(--manage-ink)] [&_small]:[color:var(--manage-muted)] [.manage-app--hospitality-theme-dark_&]:[border-color:#315986] [.manage-app--hospitality-theme-dark_&]:[background:#112843] [.manage-app--hospitality-theme-dark_&>header]:[border-color:#274867] [.manage-app--hospitality-theme-dark_&_article+article]:[border-color:#274867] [.manage-app--hospitality-theme-dark_&>header]:[color:#b9d8ff] [.manage-app--hospitality-theme-dark_&>header_span]:[background:#173b67] [.manage-app--hospitality-theme-dark_&>header_span]:[color:#a9d4ff] [@media(max-width:700px)]:[margin-inline:18px]"
const ordersStyleHospitalityOrderList = "[display:grid] [&_strong]:[display:block] [&_small]:[display:block] [&_small]:[color:var(--manage-muted)] [padding:0_26px_8px] [&_article]:[display:grid] [&_article]:[grid-template-columns:minmax(0,1fr)_auto_minmax(260px,auto)] [&_article]:[gap:16px] [&_article]:[align-items:center] [&_article]:[border-bottom:1px_solid_var(--manage-line)] [&_article]:[padding:14px_14px_14px_16px] [&_b]:[color:#168454] [@media(max-width:700px)]:[padding-inline:18px] [@media(max-width:700px)]:[&_article]:[grid-template-columns:1fr_auto] [@media(max-width:700px)]:[&_.form-control]:[grid-column:1/-1] [&_.hospitality-order-lock]:[min-height:36px] [&_.hospitality-order-lock]:[padding-inline:12px] [&_.hospitality-order-lock]:[border-color:#1764e6] [&_.hospitality-order-lock]:[background:#1764e6] [&_.hospitality-order-lock]:[color:#fff] [@media(max-width:900px)]:[&_article]:[grid-template-columns:1fr_auto] [@media(max-width:900px)]:[&_.form-control]:[grid-column:1/-1] [&_article]:[position:relative] [&_article]:[border:1px_solid_var(--manage-line)] [&_article]:[border-left:4px_solid_#c6d4e5] [&_article]:[border-radius:10px] [&_article]:[margin:0_0_9px] [&_article.is-new]:[border-left-color:#d99416] [&_article.is-accepted]:[border-left-color:#367ae5] [&_article.is-preparing]:[border-left-color:#367ae5] [&_article.is-ready]:[border-left-color:#169267] [.manage-app--hospitality-theme-dark_&_article]:[border-color:#3a4b65] [.manage-app--hospitality-theme-dark_&_article]:[background:#1c2839] [@media(max-width:700px)]:[&_article]:[padding:13px] [@media(max-width:700px)]:[&_article]:[margin-bottom:8px]"
const ordersStyleHospitalityOrderQueueList = "[padding-top:4px]"
const ordersStyleHospitalityOrderCopy = "[display:grid] [gap:4px]"
const ordersStyleHospitalityOrderStatus = "[width:max-content] [border-radius:99px] [padding:4px_8px] [background:#eef2f6] [color:#53657b] [&.is-new]:[background:#fff4d8] [&.is-new]:[color:#946b13] [&.is-accepted]:[background:#dff7eb] [&.is-accepted]:[color:#13734b] [&.is-preparing]:[background:#e5f0ff] [&.is-preparing]:[color:#1764e6] [&.is-ready]:[background:#e8f6ff] [&.is-ready]:[color:#087da8] [&.is-expired]:[background:#fee8ec] [&.is-expired]:[color:#b3263f] [&.is-cancelled]:[background:#fee8ec] [&.is-cancelled]:[color:#b3263f] [.manage-app--hospitality-theme-dark_&.is-new]:[background:#483a19] [.manage-app--hospitality-theme-dark_&.is-new]:[color:#f7d579] [.manage-app--hospitality-theme-dark_&.is-accepted]:[background:#0b4036] [.manage-app--hospitality-theme-dark_&.is-accepted]:[color:#62dfaa]"
const ordersStyleHospitalityOrderAge = "[display:flex]! [align-items:center] [gap:4px] [color:#7b8ca0]!"
const ordersStyleHospitalityOrderTotal = "[display:grid] [gap:3px] [text-align:right] [&_b]:[white-space:nowrap] [&_small]:[color:var(--manage-muted)] "
const ordersStyleHospitalityOrderVerify = "[display:grid] [grid-template-columns:92px_auto_auto_auto] [gap:7px] [align-items:end] [&_label]:[display:grid] [&_label]:[gap:4px] [&_label]:[color:var(--manage-muted)] [&_input]:[width:100%] [&_input]:[min-height:36px] [&_input]:[border:1px_solid_var(--manage-line)] [&_input]:[border-radius:7px] [&_input]:[padding:0_9px] [&_input]:[background:var(--manage-surface)] [&_input]:[color:var(--manage-ink)] [&_.manage-button]:[min-height:36px] [&_.manage-button]:[padding-inline:10px] [.manage-app--hospitality-theme-dark_&_input]:[border-color:#475a76] [.manage-app--hospitality-theme-dark_&_input]:[background:#101827] [.manage-app--hospitality-theme-dark_&_input]:[color:#f8fafc] [@media(max-width:900px)]:[grid-column:1/-1] [@media(max-width:900px)]:[justify-content:start] [@media(max-width:560px)]:[grid-template-columns:1fr_1fr] [@media(max-width:560px)]:[&_label]:[grid-column:1/-1] [@media(max-width:560px)]:[&_label]:[width:100%] [@media(max-width:560px)]:[&_.manage-button]:[width:100%]"
const ordersStyleHospitalityOrderActiveActions = "[display:flex] [align-items:center] [justify-content:flex-end] [gap:8px] [&_.form-control]:[min-width:130px] [@media(max-width:700px)]:[grid-column:1/-1] [@media(max-width:700px)]:[justify-content:space-between] [@media(max-width:700px)]:[&_.form-control]:[flex:1]"
const ordersStyleHospitalityOrdersEmpty = "[display:grid] [min-height:230px] [place-items:center] [align-content:center] [gap:10px] [padding:24px] [color:var(--manage-muted)] [text-align:center] [&>svg]:[color:#53aef4] [&>svg]:[filter:drop-shadow(0_4px_8px_#3097ed33)] [&_strong]:[color:var(--manage-ink)] [&_p]:[margin:0] [&_span]:[display:flex] [&_span]:[align-items:center] [&_span]:[gap:9px] [&_span]:[margin-top:8px] [&_span]:[border:1px_solid_var(--manage-line)] [&_span]:[border-radius:10px] [&_span]:[padding:11px_17px] [&_span]:[color:var(--manage-ink)] [&.is-queue]:[min-height:220px] [&.is-queue]:[border-top:0] [.manage-app--hospitality-theme-dark_&_span]:[background:#172235] [.manage-app--hospitality-theme-dark_&_span]:[color:#e2e8f0]"
const ordersStyleHospitalityOrderTableWorkspace = "[&>header]:[padding-bottom:12px] [&_form]:[border-top:1px_solid_var(--manage-line)] [&_form]:[background:#fbfcfe] [.manage-app--hospitality-theme-dark_&_form]:[border-color:#3a4b65] [.manage-app--hospitality-theme-dark_&_form]:[background:#192436] [@media(max-width:700px)]:[&_form]:[padding-inline:18px]"
const ordersStyleHospitalityTableHelp = "[padding:10px_26px_16px]! [color:var(--manage-muted)]! [.manage-app--hospitality-theme-dark_&]:[color:#aebcd0]!"
const ordersStyleHospitalityOrderTables = "[display:grid]"
const ordersStyleHospitalityOrderEditBackdrop = "[position:fixed] [inset:0] [z-index:60] [display:grid] [place-items:center] [padding:20px] [background:#0f172a80]"
const ordersStyleHospitalityOrderEdit = "[width:min(650px,100%)] [overflow:hidden] [border:1px_solid_var(--manage-line)] [border-radius:14px] [background:var(--manage-surface)] [box-shadow:0_20px_50px_#09122066] [&_header]:[display:flex] [&_header]:[align-items:flex-start] [&_header]:[justify-content:space-between] [&_header]:[border-bottom:1px_solid_var(--manage-line)] [&_header]:[padding:20px] [&_header_small]:[color:#6782a1] [&_h2]:[margin:5px_0_3px] [&_h2]:[color:var(--manage-ink)] [&_p]:[margin:0] [&_p]:[color:var(--manage-muted)] [&_header_button]:[border:0] [&_header_button]:[background:transparent] [&_header_button]:[color:var(--manage-muted)] [&_header_button]:[cursor:pointer] [&>div]:[display:grid] [&>div]:[gap:10px] [&>div]:[padding:18px_20px] [&_label]:[display:flex] [&_label]:[align-items:center] [&_label]:[justify-content:space-between] [&_label]:[gap:18px] [&_label]:[color:var(--manage-ink)] [&_input]:[width:64px] [&_input]:[min-height:38px] [&_input]:[border:1px_solid_var(--manage-line)] [&_input]:[border-radius:7px] [&_input]:[padding:0_8px] [&_input]:[background:var(--manage-surface)] [&_input]:[color:var(--manage-ink)] [&_footer]:[display:flex] [&_footer]:[justify-content:flex-end] [&_footer]:[gap:9px] [&_footer]:[border-top:1px_solid_var(--manage-line)] [&_footer]:[padding:14px_20px] [.manage-app--hospitality-theme-dark_&_input]:[border-color:#475a76] [.manage-app--hospitality-theme-dark_&_input]:[background:#101827] [.manage-app--hospitality-theme-dark_&_input]:[color:#f8fafc] [.manage-app--hospitality-theme-dark_&]:[border-color:#3a4b65] [.manage-app--hospitality-theme-dark_&]:[background:#1f2937] [.manage-app--hospitality-theme-dark_&_:is(header,footer)]:[border-color:rgba(148,163,184,.18)] [.manage-app--hospitality-theme-dark_&_h2]:[color:#f8fafc] [.manage-app--hospitality-theme-dark_&_label]:[color:#f8fafc] [@media(max-width:700px)]:[max-height:calc(100vh_-_30px)] [@media(max-width:700px)]:[overflow:auto] [&.hospitality-order-edit--expanded]:[width:min(650px,100%)] [&>div.hospitality-order-edit-items]:[display:grid]! [&>div.hospitality-order-edit-items]:[gap:10px]!"
const ordersStyleHospitalityOrderEditItems = "[display:grid]! [gap:10px]!"
const ordersStyleHospitalityOrderEditRow = "[display:grid] [grid-template-columns:minmax(0,1.15fr)_64px_minmax(130px,.9fr)_36px] [gap:8px] [align-items:center] [&_select]:[width:100%] [&_select]:[min-height:38px] [&_select]:[border:1px_solid_var(--manage-line)] [&_select]:[border-radius:7px] [&_select]:[padding:0_9px] [&_select]:[background:var(--manage-surface)] [&_select]:[color:var(--manage-ink)] [&_input]:[width:100%] [&_input]:[min-height:38px] [&_input]:[border:1px_solid_var(--manage-line)] [&_input]:[border-radius:7px] [&_input]:[padding:0_9px] [&_input]:[background:var(--manage-surface)] [&_input]:[color:var(--manage-ink)] [&_.hospitality-order-icon]:[width:36px] [.manage-app--hospitality-theme-dark_&_:is(select,input)]:[border-color:#475a76] [.manage-app--hospitality-theme-dark_&_:is(select,input)]:[background:#101827] [.manage-app--hospitality-theme-dark_&_:is(select,input)]:[color:#f8fafc] [@media(max-width:700px)]:[grid-template-columns:minmax(0,1fr)_58px_36px] [@media(max-width:700px)]:[&_input[aria-label^=Request]]:[grid-column:1/-1] [@media(max-width:700px)]:[&_input[aria-label^=Request]]:[grid-row:2] [@media(max-width:700px)]:[&_.hospitality-order-icon]:[grid-column:3] [@media(max-width:700px)]:[&_.hospitality-order-icon]:[grid-row:1]"
const ordersStyleHospitalityOrderAddItem = "[&:focus-visible]:[outline:3px_solid_#8fc3ff] [&:focus-visible]:[outline-offset:2px] [display:inline-flex] [width:max-content] [align-items:center] [gap:6px] [border:0] [background:transparent] [padding:5px_0] [color:#1764e6] [cursor:pointer] [&:disabled]:[opacity:.5] [&:disabled]:[cursor:not-allowed]"
const ordersStyleHospitalityOrderRequest = "[&_textarea]:[width:100%] [&_textarea]:[min-height:68px] [&_textarea]:[border:1px_solid_var(--manage-line)] [&_textarea]:[border-radius:7px] [&_textarea]:[padding:9px] [&_textarea]:[background:var(--manage-surface)] [&_textarea]:[color:var(--manage-ink)] [display:grid]! [gap:6px] [color:var(--manage-ink)]! [&_textarea]:[resize:vertical] [.manage-app--hospitality-theme-dark_&_textarea]:[border-color:#475a76] [.manage-app--hospitality-theme-dark_&_textarea]:[background:#101827] [.manage-app--hospitality-theme-dark_&_textarea]:[color:#f8fafc]"
const ordersStyleHospitalityTakeOrder = "[display:flex] [flex-direction:column] [max-height:min(760px,_calc(100dvh_-_32px))] [border-radius:18px] [&_header]:[align-items:center] [&_header]:[padding:20px_24px] [&_header_h2]:[margin:0] [&_>_div.hospitality-order-edit-items]:[overflow-y:auto] [&_>_div.hospitality-order-edit-items]:[padding:22px_24px] [&_>_div.hospitality-order-edit-items]:[gap:16px]! [&_.hospitality-order-take-details]:[gap:16px] [&_:is(.hospitality-order-take-details_label,_.hospitality-order-request)]:[justify-content:stretch] [&_.hospitality-order-edit-row]:[padding:12px] [&_.hospitality-order-edit-row]:[border:1px_solid_var(--manage-line)] [&_.hospitality-order-edit-row]:[border-radius:10px] [&_.hospitality-order-add-item]:[padding:8px_0] [&_.hospitality-order-request_small]:[color:var(--manage-muted)] [&_.hospitality-order-take-total]:[justify-self:stretch] [&_.hospitality-order-take-total]:[padding-top:16px] [&_.hospitality-order-take-total]:[border-top:1px_solid_var(--manage-line)] [&_.hospitality-order-take-total]:[text-align:right] [&_footer]:[padding:16px_24px] [@media_(max-width:_700px)]:[max-height:calc(100dvh_-_24px)] [@media_(max-width:_700px)]:[&_>_div.hospitality-order-edit-items]:[padding:18px] [@media_(max-width:_700px)]:[&_.hospitality-order-take-details]:[grid-template-columns:1fr_1fr] [@media_(max-width:_700px)]:[&_.hospitality-order-take-total]:[text-align:right]"
const ordersStyleHospitalityOrderTakeDetails = "[display:grid] [grid-template-columns:1fr_1fr] [gap:10px] [&_label]:[display:grid]! [&_label]:[gap:6px]! [&_label]:[align-items:initial]! [&_select]:[width:100%] [&_select]:[min-height:38px] [&_select]:[border:1px_solid_var(--manage-line)] [&_select]:[border-radius:7px] [&_select]:[padding:0_9px] [&_select]:[background:var(--manage-surface)] [&_select]:[color:var(--manage-ink)] [&_input]:[width:100%] [&_input]:[min-height:38px] [&_input]:[border:1px_solid_var(--manage-line)] [&_input]:[border-radius:7px] [&_input]:[padding:0_9px] [&_input]:[background:var(--manage-surface)] [&_input]:[color:var(--manage-ink)] [&_small]:[color:var(--manage-muted)] [.manage-app--hospitality-theme-dark_&_:is(select,input)]:[border-color:#475a76] [.manage-app--hospitality-theme-dark_&_:is(select,input)]:[background:#101827] [.manage-app--hospitality-theme-dark_&_:is(select,input)]:[color:#f8fafc] [@media(max-width:700px)]:[grid-template-columns:1fr]"
const ordersStyleHospitalityOrderTakeTotal = "[justify-self:end] [color:var(--manage-ink)] [@media(max-width:700px)]:[justify-self:start]"
const ordersStyleHospitalityOrderDialog = "[width:min(430px,100%)] [overflow:hidden] [border:1px_solid_var(--manage-line)] [border-radius:14px] [background:var(--manage-surface)] [box-shadow:0_20px_50px_#09122066] [&_header]:[display:flex] [&_header]:[align-items:flex-start] [&_header]:[justify-content:space-between] [&_header]:[gap:14px] [&_header]:[border-bottom:1px_solid_var(--manage-line)] [&_header]:[padding:20px] [&_header_small]:[color:#6782a1] [&_h2]:[margin:5px_0_3px] [&_h2]:[color:var(--manage-ink)] [&_p]:[margin:0] [&_p]:[color:var(--manage-muted)] [&_header>button]:[border:0] [&_header>button]:[background:transparent] [&_header>button]:[color:var(--manage-muted)] [&_header>button]:[cursor:pointer] [&>label]:[display:grid] [&>label]:[gap:7px] [&>label]:[padding:18px_20px] [&>label]:[color:var(--manage-ink)] [&_textarea]:[width:100%] [&_textarea]:[min-height:86px] [&_textarea]:[border:1px_solid_var(--manage-line)] [&_textarea]:[border-radius:8px] [&_textarea]:[padding:9px] [&_textarea]:[background:var(--manage-surface)] [&_textarea]:[color:var(--manage-ink)] [&_select]:[width:100%] [&_select]:[min-height:42px] [&_select]:[border:1px_solid_var(--manage-line)] [&_select]:[border-radius:8px] [&_select]:[padding:9px] [&_select]:[background:var(--manage-surface)] [&_select]:[color:var(--manage-ink)] [&_textarea]:[resize:vertical] [&_footer]:[display:flex] [&_footer]:[justify-content:flex-end] [&_footer]:[gap:9px] [&_footer]:[border-top:1px_solid_var(--manage-line)] [&_footer]:[padding:14px_20px] [.manage-app--hospitality-theme-dark_&]:[border-color:#3a4b65] [.manage-app--hospitality-theme-dark_&]:[background:#1f2937] [.manage-app--hospitality-theme-dark_&_:is(header,footer)]:[border-color:rgba(148,163,184,.18)] [.manage-app--hospitality-theme-dark_&_:is(h2,label)]:[color:#f8fafc] [.manage-app--hospitality-theme-dark_&_:is(textarea,select)]:[border-color:#475a76] [.manage-app--hospitality-theme-dark_&_:is(textarea,select)]:[background:#101827] [.manage-app--hospitality-theme-dark_&_:is(textarea,select)]:[color:#f8fafc] [@media(max-width:700px)]:[&_footer]:[flex-direction:column-reverse] [@media(max-width:700px)]:[&_footer_.manage-button]:[width:100%]"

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
type Queue = "all" | "waiter" | "kitchen" | "ready";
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
    <>
    <article className={`hospitality-order-table max-[700px]:hidden ${ordersStyleHospitalityOrderTable}`}>
      <div>
        {image ? (
          <img src={image} alt={`QR code for ${table.name}`} />
        ) : (
          <QrCode size={40} />
        )}
      </div>
      <section>
        <strong className="type-supporting!">{table.name}</strong>
        <span className={`hospitality-table-state is-${tableState.tone} ${ordersStyleHospitalityTableState}`}>{tableState.label}</span>
        <small className="type-caption!">{table.session ? `${tableState.detail} � code ${table.session.accessCode}` : tableState.detail}</small>
        <div className={`hospitality-table-actions ${ordersStyleHospitalityTableActions}`}>
          {table.session ? (
            <button className={`manage-button is-danger  inline-flex min-h-8 items-center justify-center gap-2 rounded border border-(--manage-line) bg-(--manage-surface) px-3 py-1.5 type-label! text-(--manage-ink) no-underline cursor-pointer [&.is-primary]:border-(--manage-accent) [&.is-primary]:bg-(--manage-accent) [&.is-primary]:text-white [&.is-danger]:border-red-200 [&.is-danger]:text-red-700 disabled:cursor-wait disabled:opacity-60 ${workspaceStyleManageButton} ${ordersStyleManageButton}`} type="button" onClick={() => onReleaseSession(table, activeOrders.length > 0)}>Release table</button>
          ) : (
            <button className={`manage-button is-primary  inline-flex min-h-8 items-center justify-center gap-2 rounded border border-(--manage-line) bg-(--manage-surface) px-3 py-1.5 type-label! text-(--manage-ink) no-underline cursor-pointer [&.is-primary]:border-(--manage-accent) [&.is-primary]:bg-(--manage-accent) [&.is-primary]:text-white [&.is-danger]:border-red-200 [&.is-danger]:text-red-700 disabled:cursor-wait disabled:opacity-60 ${workspaceStyleManageButton} ${ordersStyleManageButton}`} type="button" onClick={() => onOpenSession(table)}>Open table</button>
          )}
          {canManageQr ? <a className={`manage-button  inline-flex min-h-8 items-center justify-center gap-2 rounded border border-(--manage-line) bg-(--manage-surface) px-3 py-1.5 type-label! text-(--manage-ink) no-underline cursor-pointer [&.is-primary]:border-(--manage-accent) [&.is-primary]:bg-(--manage-accent) [&.is-primary]:text-white [&.is-danger]:border-red-200 [&.is-danger]:text-red-700 disabled:cursor-wait disabled:opacity-60 ${workspaceStyleManageButton} ${ordersStyleManageButton}`} href={image || undefined} download={`${table.name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-qr.png`}>Download QR</a> : null}
        </div>
      </section>
    </article>
    <article className="hidden gap-3 rounded-xl border border-(--manage-line) bg-(--manage-surface) p-3.5 max-[700px]:grid">
      <header className="flex min-w-0 items-center justify-between gap-3 border-b border-(--manage-line) pb-3">
        <strong className="min-w-0 truncate text-(--manage-ink) type-supporting!">{table.name}</strong>
        <span className={`hospitality-table-state is-${tableState.tone} ${ordersStyleHospitalityTableState}`}>{tableState.label}</span>
      </header>
      <div className="grid min-w-0 grid-cols-[76px_minmax(0,1fr)] items-center gap-3">
        <div className="grid size-[76px] place-items-center overflow-hidden rounded-lg bg-(--manage-page)">
          {image ? <img src={image} alt={`QR code for ${table.name}`} className="size-[76px] object-cover" /> : <QrCode size={36} />}
        </div>
        <section className="min-w-0">
          <small className="block truncate text-(--manage-muted) type-caption!">{table.session ? `${tableState.detail} ? code ${table.session.accessCode}` : tableState.detail}</small>
          <div className="mt-3 flex min-w-0 gap-2">
            {table.session ? (
              <button className={`manage-button is-danger min-w-0 flex-1 inline-flex min-h-10 items-center justify-center gap-2 rounded-lg border border-(--manage-line) bg-(--manage-surface) px-3 type-label! text-(--manage-ink) cursor-pointer [&.is-danger]:border-red-200 [&.is-danger]:text-red-700 ${workspaceStyleManageButton} ${ordersStyleManageButton}`} type="button" onClick={() => onReleaseSession(table, activeOrders.length > 0)}>Release table</button>
            ) : (
              <button className={`manage-button is-primary min-w-0 flex-1 inline-flex min-h-10 items-center justify-center gap-2 rounded-lg border border-(--manage-accent) bg-(--manage-accent) px-3 type-label! text-white cursor-pointer ${workspaceStyleManageButton} ${ordersStyleManageButton}`} type="button" onClick={() => onOpenSession(table)}>Open table</button>
            )}
            {canManageQr ? <a className="grid size-10 shrink-0 place-items-center rounded-lg border border-(--manage-line) bg-(--manage-surface) text-(--manage-ink)" href={image || undefined} download={`${table.name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-qr.png`} aria-label={`Download QR code for ${table.name}`} title="Download QR"><Download size={17} /></a> : null}
          </div>
        </section>
      </div>
    </article>
    </>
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
  const [queue, setQueue] = useState<Queue>("all");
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
          const message = `Order #${order.number} from ${order.table}: ${order.items.map((item) => `${item.quantity}� ${item.name}`).join(', ')}`;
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
  const queueOrders = queue === "all"
    ? orders.filter((order) => ["new", "accepted", "preparing", "ready"].includes(order.status))
    : queue === "waiter"
      ? orders.filter((order) => ["new", "accepted", "ready"].includes(order.status))
      : queue === "kitchen"
        ? orders.filter((order) => ["accepted", "preparing"].includes(order.status))
        : orders.filter((order) => order.status === "ready");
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
    if (["all", "kitchen"].includes(queue) && order.status === "accepted")
      return (
        <button
          className={`hospitality-order-icon is-approve ${ordersStyleHospitalityOrderIcon}`}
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
    if (["all", "kitchen"].includes(queue) && order.status === "preparing")
      return (
        <button
          className={`hospitality-order-icon is-approve ${ordersStyleHospitalityOrderIcon}`}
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
    if (["all", "waiter", "ready"].includes(queue) && order.status === "ready")
      return (
        <button
          className={`hospitality-order-icon is-approve ${ordersStyleHospitalityOrderIcon}`}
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
    <div className={`hospitality-orders-page ${ordersStyleHospitalityOrdersPage}`}>
      {error ? (
        <div className="manage-alert flex items-center justify-between gap-3 border border-red-200 rounded-md bg-red-50 p-3 text-red-800 type-caption! [&.is-success]:border-emerald-200 [&.is-success]:bg-emerald-50 [&.is-success]:text-emerald-700 [&_.manage-button]:min-h-[30px] [&_.manage-button]:px-2.5 [&_.manage-button]:py-1.5 [&_.manage-button]:type-caption!" role="alert">
          <span>{error}</span>
          <button type="button" className={`manage-button  inline-flex min-h-8 items-center justify-center gap-2 rounded border border-(--manage-line) bg-(--manage-surface) px-3 py-1.5 type-label! text-(--manage-ink) no-underline cursor-pointer [&.is-primary]:border-(--manage-accent) [&.is-primary]:bg-(--manage-accent) [&.is-primary]:text-white [&.is-danger]:border-red-200 [&.is-danger]:text-red-700 disabled:cursor-wait disabled:opacity-60 ${workspaceStyleManageButton} ${ordersStyleManageButton}`} onClick={() => void load()}>Try again</button>
        </div>
      ) : null}
      {notice ? <div className="manage-alert is-success flex items-center justify-between gap-3 border border-red-200 rounded-md bg-red-50 p-3 text-red-800 type-caption! [&.is-success]:border-emerald-200 [&.is-success]:bg-emerald-50 [&.is-success]:text-emerald-700 [&_.manage-button]:min-h-[30px] [&_.manage-button]:px-2.5 [&_.manage-button]:py-1.5 [&_.manage-button]:type-caption!">{notice}</div> : null}

      <section aria-busy={loading} className={`hospitality-order-card hospitality-order-workspace min-w-0 max-w-full type-supporting max-[700px]:border-0! max-[700px]:bg-transparent! max-[700px]:shadow-none! [&_small]:type-caption! [&_button]:type-supporting! ${ordersStyleHospitalityOrderCard} ${ordersStyleHospitalityOrderWorkspace}`}>
        <header className="max-[700px]:grid! max-[700px]:grid-cols-2! max-[700px]:gap-2! max-[700px]:p-0!">
          <div className="max-[700px]:hidden">
            <h2 className="type-card-title!">{isKitchen ? "Kitchen orders" : "Orders"}</h2>
            <p className="type-body!">
              {isKitchen
                ? "Start preparation and mark completed dishes ready."
                : isReception
                  ? "See what needs attention, take a guest order, or check a table."
                : "Handle the next order, then switch to tables only when needed."}
            </p>
          </div>
          {(role === "owner" || role === "manager") && kitchenUrl ? (
            <a
              className={`manage-button order-kitchen max-[700px]:order-2! max-[700px]:w-full! max-[700px]:px-2! inline-flex min-h-8 items-center justify-center gap-2 rounded border border-(--manage-line) bg-(--manage-surface) px-3 py-1.5 type-label! text-(--manage-ink) no-underline cursor-pointer [&.is-primary]:border-(--manage-accent) [&.is-primary]:bg-(--manage-accent) [&.is-primary]:text-white [&.is-danger]:border-red-200 [&.is-danger]:text-red-700 disabled:cursor-wait disabled:opacity-60 ${workspaceStyleManageButton} ${ordersStyleManageButton}`}
              href={kitchenUrl}
              target="_blank"
              rel="noreferrer"
            >
              <ChefHat size={16} /> Kitchen Display
            </a>
          ) : null}
          {!isKitchen ? <button className={`manage-button order-take is-primary max-[700px]:order-1! max-[700px]:col-span-2! max-[700px]:w-full! max-[700px]:min-h-12! inline-flex min-h-8 items-center justify-center gap-2 rounded border border-(--manage-line) bg-(--manage-surface) px-3 py-1.5 type-label! text-(--manage-ink) no-underline cursor-pointer [&.is-primary]:border-(--manage-accent) [&.is-primary]:bg-(--manage-accent) [&.is-primary]:text-white [&.is-danger]:border-red-200 [&.is-danger]:text-red-700 disabled:cursor-wait disabled:opacity-60 ${workspaceStyleManageButton} ${ordersStyleManageButton}`} type="button" onClick={openTakeOrder} disabled={!tables.length || !menuItems.length}><Plus size={16} /> Take New Order</button> : null}
          {browserAlerts !== 'unsupported' ? (
            <button className={`manage-button order-alerts max-[700px]:order-3! max-[700px]:w-full! max-[700px]:px-2! inline-flex min-h-8 items-center justify-center gap-2 rounded border border-(--manage-line) bg-(--manage-surface) px-3 py-1.5 type-label! text-(--manage-ink) no-underline cursor-pointer [&.is-primary]:border-(--manage-accent) [&.is-primary]:bg-(--manage-accent) [&.is-primary]:text-white [&.is-danger]:border-red-200 [&.is-danger]:text-red-700 disabled:cursor-wait disabled:opacity-60 ${workspaceStyleManageButton} ${ordersStyleManageButton}`} type="button" disabled={browserAlerts === 'granted'} onClick={() => void enableBrowserAlerts()}>
              <BellRing size={16} /> {browserAlerts === 'granted' ? 'Alerts On' : 'Order Alerts'}
            </button>
          ) : null}
        </header>
        <div
          className={`hospitality-order-metrics min-w-0 max-w-full max-[700px]:mt-3 max-[700px]:p-0! max-[700px]:[&_span]:min-h-16! max-[700px]:[&_span]:min-w-0! max-[700px]:[&_span]:px-3! [&_strong]:type-card-title! [&_strong]:tabular-nums ${ordersStyleHospitalityOrderMetrics}`}
          aria-label="Live order counts"
        >
          <span className="is-attention">
            <Clock3 size={17} />
            <b className="type-supporting!">{counts.pending + waiterCalls.length}</b> Attention
          </span>
          <span>
            <ClipboardCheck size={17} />
            <b className="type-supporting!">{counts.verified + counts.preparing}</b> Preparing
          </span>
          <span className="is-ready">
            <BellRing size={17} />
            <b className="type-supporting!">{counts.ready}</b> Ready
          </span>
          <span className="is-tables">
            <QrCode size={17} />
            <b className="type-supporting!">{activeTables}/{tables.length}</b> Tables
          </span>
        </div>
        {!isKitchen ? (
          <nav className={`hospitality-order-view-tabs min-w-0 max-w-full max-[700px]:mt-3! max-[700px]:rounded-xl! max-[700px]:border! max-[700px]:border-(--manage-line)! max-[700px]:bg-(--manage-surface)! max-[700px]:p-1! ${ordersStyleHospitalityOrderViewTabs}`} aria-label="Order sections">
            <button type="button" className={workspaceView === "orders" ? "is-active" : ""} onClick={() => setWorkspaceView("orders")}>
              <ClipboardCheck size={17} /> Live orders
            </button>
            <button type="button" className={workspaceView === "tables" ? "is-active" : ""} onClick={() => setWorkspaceView("tables")}>
              <QrCode size={17} /> Tables <span>{activeTables}/{tables.length}</span>
            </button>
          </nav>
        ) : null}
        {workspaceView === "orders" || isKitchen ? <>
        {role === "owner" || role === "manager" ? (
          <nav
            className={`hospitality-order-queue-tabs min-w-0 max-w-full max-[700px]:overflow-x-auto max-[700px]:overscroll-x-contain max-[700px]:px-0! max-[700px]:pt-3! max-[700px]:[&_button]:flex-none! ${ordersStyleHospitalityOrderQueueTabs}`}
            aria-label="Order workspace"
          >
            <button
              type="button"
              className={queue === "all" ? "is-active" : ""}
              onClick={() => setQueue("all")}
            >
              All <span>{counts.pending + counts.verified + counts.preparing + counts.ready}</span>
            </button>
            <button
              type="button"
              className={queue === "waiter" ? "is-active" : ""}
              onClick={() => setQueue("waiter")}
            >
              <UserRound size={17} /> Waiter{" "}
              <span>{counts.pending + counts.ready}</span>
            </button>
            <button
              type="button"
              className={queue === "kitchen" ? "is-active" : ""}
              onClick={() => setQueue("kitchen")}
            >
              <ChefHat size={17} /> Kitchen{" "}
              <span>{counts.verified + counts.preparing}</span>
            </button>
            <button
              type="button"
              className={queue === "ready" ? "is-active" : ""}
              onClick={() => setQueue("ready")}
            >
              <BellRing size={17} /> Ready <span>{counts.ready}</span>
            </button>
          </nav>
        ) : null}
        {["all", "waiter"].includes(queue) && waiterCalls.length && !isKitchen ? (
          <section
            className={`hospitality-waiter-calls max-[700px]:mx-0! ${ordersStyleHospitalityWaiterCalls}`}
            aria-label="Waiter requests"
          >
            <header>
              <strong className="type-supporting!">Waiter requests</strong>
              <span>{waiterCalls.length} waiting</span>
            </header>
            {waiterCalls.map((call) => (
              <article key={call.id}>
                <div>
                  <b className="type-supporting!">{call.table}</b>
                  <small className="type-caption!">
                    {call.note || "Customer asked for assistance"} �{" "}
                    {orderAge(call.createdAt)}
                  </small>
                </div>
                <button
                  className={`hospitality-order-icon is-approve ${ordersStyleHospitalityOrderIcon}`}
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
        <div className={`hospitality-order-list hospitality-order-queue-list min-w-0 max-w-full max-[700px]:px-0! ${ordersStyleHospitalityOrderList} ${ordersStyleHospitalityOrderQueueList}`}>
          {queueOrders.map((order) => (
            <article key={order.id} className={`is-${order.status}`}>
              <div className={`hospitality-order-copy ${ordersStyleHospitalityOrderCopy}`}>
                <span className={`hospitality-order-status is-${order.status} ${ordersStyleHospitalityOrderStatus}`}>
                  {statusLabel[order.status]}
                </span>
                <strong className="type-supporting">
                  #{order.number} � {order.table}
                </strong>
                <small className="type-caption!">
                  {order.items
                    .map((item) => `${item.quantity}� ${item.name}`)
                    .join(", ")}
                </small>
                {order.note ? <small className="type-caption!">Request: {order.note}</small> : null}
                <small className={(`hospitality-order-age ${ordersStyleHospitalityOrderAge}`) + " type-caption!"}>
                  <Clock3 size={12} /> {orderAge(order.createdAt)}
                </small>
              </div>
              {!isKitchen ? (
                <div className={`hospitality-order-total ${ordersStyleHospitalityOrderTotal}`}>
                  <b className="type-supporting!">Rs. {order.finalTotal}</b>
                </div>
              ) : null}
              {order.status === "new" && !isKitchen ? (
                <div className={`hospitality-order-verify ${ordersStyleHospitalityOrderVerify}`}>
                  <label className="type-label!">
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
                    className={`hospitality-order-icon is-approve ${ordersStyleHospitalityOrderIcon}`}
                    type="button"
                    title="Approve order"
                    aria-label="Approve order"
                    onClick={() => void approve(order)}
                  >
                    <Check size={17} />
                  </button>
                  <button
                    className={`hospitality-order-icon ${ordersStyleHospitalityOrderIcon}`}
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
                        className={`hospitality-order-icon ${ordersStyleHospitalityOrderIcon}`}
                        type="button"
                        title="Merge duplicate order"
                        aria-label="Merge duplicate order"
                        onClick={() => openMerge(order)}
                      >
                        <GitMerge size={16} />
                      </button>
                      <button
                        className={`hospitality-order-icon is-reject ${ordersStyleHospitalityOrderIcon}`}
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
                <div className={`hospitality-order-active-actions ${ordersStyleHospitalityOrderActiveActions}`}>
                  {["accepted", "preparing"].includes(order.status) &&
                  !isKitchen ? (
                    <button
                      className={`hospitality-order-icon ${ordersStyleHospitalityOrderIcon}`}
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
                      className={`hospitality-order-icon ${ordersStyleHospitalityOrderIcon}`}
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
                      className={`hospitality-order-icon is-reject ${ordersStyleHospitalityOrderIcon}`}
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
            <div className={`hospitality-orders-empty is-queue min-w-0 max-w-full max-[700px]:min-h-52! max-[700px]:rounded-xl max-[700px]:border max-[700px]:border-(--manage-line) max-[700px]:px-4! ${ordersStyleHospitalityOrdersEmpty}`}>
              {queue === "all" ? <ClipboardCheck size={48} /> : queue === "waiter" ? <UserRound size={48} /> : queue === "ready" ? <BellRing size={48} /> : <ChefHat size={48} />}
              <strong className="type-supporting!">
                {queue === "all" ? "No active orders" : queue === "waiter" ? "No waiter actions right now" : queue === "ready" ? "Nothing is ready to serve" : "Kitchen queue is clear"}
              </strong>
              <p className="type-body!">
                {queue === "all" ? "New orders will appear here." : queue === "waiter" ? "New table orders and meals ready to serve will appear here." : queue === "ready" ? "Orders will appear here when the kitchen marks them ready." : "Verified orders will appear here once a waiter confirms them."}
              </p>
            </div>
          ) : null}
        </div>
        </> : null}
      </section>

      {!isKitchen && workspaceView === "tables" ? (
        <section className={`hospitality-order-card hospitality-order-table-workspace min-w-0 max-w-full max-[700px]:overflow-visible! max-[700px]:border-0! max-[700px]:bg-transparent! max-[700px]:shadow-none! ${ordersStyleHospitalityOrderCard} ${ordersStyleHospitalityOrderTableWorkspace}`}>
          <header className="max-[700px]:p-0! max-[700px]:pb-3!">
            <div>
              <h2 className="type-card-title!">Tables</h2>
              <p className="type-body!">
                Manage seating, sessions and QR codes.
              </p>
            </div>
          </header>
          {role === "owner" || role === "manager" ? <form className="max-[700px]:grid-cols-[minmax(0,1fr)_44px]! max-[700px]:gap-2! max-[700px]:border-0! max-[700px]:bg-transparent! max-[700px]:p-0! max-[700px]:pb-4! max-[700px]:[&_.form-label]:sr-only" onSubmit={createTable}>
              <Field label="Table name">
                <TextInput required value={tableName} onChange={(event) => setTableName(event.target.value)} placeholder="Table name" />
              </Field>
              <button className={`manage-button is-primary max-[700px]:size-11! max-[700px]:min-h-11! max-[700px]:p-0! inline-flex min-h-8 items-center justify-center gap-2 rounded border border-(--manage-line) bg-(--manage-surface) px-3 py-1.5 type-label! text-(--manage-ink) no-underline cursor-pointer [&.is-primary]:border-(--manage-accent) [&.is-primary]:bg-(--manage-accent) [&.is-primary]:text-white [&.is-danger]:border-red-200 [&.is-danger]:text-red-700 disabled:cursor-wait disabled:opacity-60 ${workspaceStyleManageButton} ${ordersStyleManageButton}`} aria-label="Add table"><Plus size={18} /><span className="max-[700px]:sr-only">Add table</span></button>
            </form> : <p className={(`hospitality-table-help ${ordersStyleHospitalityTableHelp}`) + " type-body!"}>Open a table before handing the current six-digit code to a guest.</p>}
          <div className={`hospitality-order-tables min-w-0 max-w-full max-[700px]:gap-3 ${ordersStyleHospitalityOrderTables}`}>
            {tables.map((table) => (
              <TableQr key={table.id} table={table} orders={orders} onOpenSession={openTableSession} onReleaseSession={releaseTableSession} canManageQr={role === "owner" || role === "manager"} />
            ))}
            {!tables.length ? (
              <div className={`hospitality-orders-empty ${ordersStyleHospitalityOrdersEmpty}`}>
                <QrCode size={43} />
                <strong className="type-supporting!">No table QR codes yet</strong>
                <p className="type-body!">Create a code above to start taking table orders.</p>
              </div>
            ) : null}
          </div>
        </section>
      ) : null}

      {editing ? (
        <div className={`hospitality-order-edit-backdrop ${ordersStyleHospitalityOrderEditBackdrop}`} role="presentation">
          <section
            className={`hospitality-order-edit hospitality-order-edit--expanded ${ordersStyleHospitalityOrderEdit}`}
            role="dialog"
            aria-modal="true"
            aria-labelledby="edit-order-title"
          >
            <header>
              <div>
                <small className="type-caption!">{statusLabel[editing.status].toUpperCase()}</small>
                <h2 className="type-card-title!" id="edit-order-title">Edit order #{editing.number}</h2>
                <p className="type-body!">
                  {editing.table} � add items or record any special request.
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
            <div className={`hospitality-order-edit-items ${ordersStyleHospitalityOrderEditItems}`}>
              {editing.items.map((item, index) => (
                <div
                  className={`hospitality-order-edit-row ${ordersStyleHospitalityOrderEditRow}`}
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
                        {menuItem.name} � Rs. {menuItem.price}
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
                    className={`hospitality-order-icon is-reject ${ordersStyleHospitalityOrderIcon}`}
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
                className={`hospitality-order-add-item ${ordersStyleHospitalityOrderAddItem}`}
                type="button"
                onClick={addMenuItem}
                disabled={!menuItems.length}
              >
                <Plus size={16} /> Add menu item
              </button>
              <label className={(`hospitality-order-request ${ordersStyleHospitalityOrderRequest}`) + " type-label!"}>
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
                className={`manage-button  inline-flex min-h-8 items-center justify-center gap-2 rounded border border-(--manage-line) bg-(--manage-surface) px-3 py-1.5 type-label! text-(--manage-ink) no-underline cursor-pointer [&.is-primary]:border-(--manage-accent) [&.is-primary]:bg-(--manage-accent) [&.is-primary]:text-white [&.is-danger]:border-red-200 [&.is-danger]:text-red-700 disabled:cursor-wait disabled:opacity-60 ${workspaceStyleManageButton} ${ordersStyleManageButton}`}
                type="button"
                onClick={() => setEditing(null)}
              >
                Cancel
              </button>
              <button
                className={`manage-button is-primary  inline-flex min-h-8 items-center justify-center gap-2 rounded border border-(--manage-line) bg-(--manage-surface) px-3 py-1.5 type-label! text-(--manage-ink) no-underline cursor-pointer [&.is-primary]:border-(--manage-accent) [&.is-primary]:bg-(--manage-accent) [&.is-primary]:text-white [&.is-danger]:border-red-200 [&.is-danger]:text-red-700 disabled:cursor-wait disabled:opacity-60 ${workspaceStyleManageButton} ${ordersStyleManageButton}`}
                type="button"
                onClick={() => void saveEdit()}
              >
                Save changes
              </button>
            </footer>
          </section>
        </div>
      ) : null}
      {takingOrder ? <div className={`hospitality-order-edit-backdrop ${ordersStyleHospitalityOrderEditBackdrop}`} role="presentation"><section className={`hospitality-order-edit hospitality-order-edit--expanded hospitality-take-order ${ordersStyleHospitalityOrderEdit} ${ordersStyleHospitalityTakeOrder}`} role="dialog" aria-modal="true" aria-labelledby="take-order-title"><header><div><h2 className="type-card-title!" id="take-order-title">Take order</h2></div><button type="button" onClick={() => setTakingOrder(false)} aria-label="Close"><X size={20} /></button></header><div className={`hospitality-order-edit-items ${ordersStyleHospitalityOrderEditItems}`}><div className={`hospitality-order-take-details ${ordersStyleHospitalityOrderTakeDetails}`}><Field label="Table"><SelectInput value={takenTableId} onChange={(event) => setTakenTableId(event.target.value)}>{tables.map((table) => <option key={table.id} value={table.id}>{table.name}</option>)}</SelectInput></Field><Field label="Customer name (optional)"><TextInput value={takenCustomerName} maxLength={120} onChange={(event) => setTakenCustomerName(event.target.value)} placeholder="Customer name" /></Field></div>{takenItems.map((item, index) => <div className={`hospitality-order-edit-row ${ordersStyleHospitalityOrderEditRow}`} key={`${item.menuItemId}-${index}`}><SelectInput aria-label={`Menu item ${index + 1}`} value={item.menuItemId} onChange={(event) => setTakenItems((items) => items.map((row, rowIndex) => rowIndex === index ? { ...row, menuItemId: Number(event.target.value) } : row))}>{menuItems.map((menuItem) => <option key={menuItem.id} value={menuItem.id}>{menuItem.name} � Rs. {menuItem.price}</option>)}</SelectInput><TextInput type="number" min="1" max="50" value={item.quantity} aria-label={`Quantity for item ${index + 1}`} onChange={(event) => setTakenItems((items) => items.map((row, rowIndex) => rowIndex === index ? { ...row, quantity: Math.max(1, Number(event.target.value) || 1) } : row))} /><TextInput value={item.note} aria-label={`Request for item ${index + 1}`} placeholder="Item request" maxLength={300} onChange={(event) => setTakenItems((items) => items.map((row, rowIndex) => rowIndex === index ? { ...row, note: event.target.value } : row))} /><button className={`hospitality-order-icon is-reject ${ordersStyleHospitalityOrderIcon}`} type="button" aria-label="Remove item" disabled={takenItems.length === 1} onClick={() => setTakenItems((items) => items.filter((_, rowIndex) => rowIndex !== index))}><Trash2 size={15} /></button></div>)}<button className={`hospitality-order-add-item ${ordersStyleHospitalityOrderAddItem}`} type="button" onClick={addTakenItem} disabled={!menuItems.length}><Plus size={16} /> Add item</button><label className={(`hospitality-order-request ${ordersStyleHospitalityOrderRequest}`) + " type-label!"}><span>Order request <small className="type-caption!">(optional)</small></span><TextArea value={takenNote} placeholder="Add a request" maxLength={1000} onChange={(event) => setTakenNote(event.target.value)} /></label><strong className={(`hospitality-order-take-total ${ordersStyleHospitalityOrderTakeTotal}`) + " type-supporting!"}>Total: Rs. {takenTotal.toFixed(2)}</strong></div><footer><button className={`manage-button  inline-flex min-h-8 items-center justify-center gap-2 rounded border border-(--manage-line) bg-(--manage-surface) px-3 py-1.5 type-label! text-(--manage-ink) no-underline cursor-pointer [&.is-primary]:border-(--manage-accent) [&.is-primary]:bg-(--manage-accent) [&.is-primary]:text-white [&.is-danger]:border-red-200 [&.is-danger]:text-red-700 disabled:cursor-wait disabled:opacity-60 ${workspaceStyleManageButton} ${ordersStyleManageButton}`} type="button" onClick={() => setTakingOrder(false)}>Cancel</button><button className={`manage-button is-primary  inline-flex min-h-8 items-center justify-center gap-2 rounded border border-(--manage-line) bg-(--manage-surface) px-3 py-1.5 type-label! text-(--manage-ink) no-underline cursor-pointer [&.is-primary]:border-(--manage-accent) [&.is-primary]:bg-(--manage-accent) [&.is-primary]:text-white [&.is-danger]:border-red-200 [&.is-danger]:text-red-700 disabled:cursor-wait disabled:opacity-60 ${workspaceStyleManageButton} ${ordersStyleManageButton}`} type="button" disabled={!takenTableId || !takenItems.length} onClick={() => void submitTakenOrder()}><Check size={16} /> Send to kitchen</button></footer></section></div> : null}
      {cancelling ? (
        <div className={`hospitality-order-edit-backdrop ${ordersStyleHospitalityOrderEditBackdrop}`} role="presentation">
          <section
            className={`hospitality-order-dialog ${ordersStyleHospitalityOrderDialog}`}
            role="dialog"
            aria-modal="true"
            aria-labelledby="cancel-order-title"
          >
            <header>
              <div>
                <small className="type-caption!">ORDER #{cancelling.number}</small>
                <h2 className="type-card-title!" id="cancel-order-title">Cancel this order?</h2>
                <p className="type-body!">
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
            <label className="type-label!">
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
                className={`manage-button  inline-flex min-h-8 items-center justify-center gap-2 rounded border border-(--manage-line) bg-(--manage-surface) px-3 py-1.5 type-label! text-(--manage-ink) no-underline cursor-pointer [&.is-primary]:border-(--manage-accent) [&.is-primary]:bg-(--manage-accent) [&.is-primary]:text-white [&.is-danger]:border-red-200 [&.is-danger]:text-red-700 disabled:cursor-wait disabled:opacity-60 ${workspaceStyleManageButton} ${ordersStyleManageButton}`}
                type="button"
                onClick={() => setCancelling(null)}
              >
                Keep order
              </button>
              <button
                className={`manage-button is-danger  inline-flex min-h-8 items-center justify-center gap-2 rounded border border-(--manage-line) bg-(--manage-surface) px-3 py-1.5 type-label! text-(--manage-ink) no-underline cursor-pointer [&.is-primary]:border-(--manage-accent) [&.is-primary]:bg-(--manage-accent) [&.is-primary]:text-white [&.is-danger]:border-red-200 [&.is-danger]:text-red-700 disabled:cursor-wait disabled:opacity-60 ${workspaceStyleManageButton} ${ordersStyleManageButton}`}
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
        <div className={`hospitality-order-edit-backdrop ${ordersStyleHospitalityOrderEditBackdrop}`} role="presentation">
          <section
            className={`hospitality-order-dialog ${ordersStyleHospitalityOrderDialog}`}
            role="dialog"
            aria-modal="true"
            aria-labelledby="merge-order-title"
          >
            <header>
              <div>
                <small className="type-caption!">{mergeTarget.table.toUpperCase()}</small>
                <h2 className="type-card-title!" id="merge-order-title">Merge duplicate order</h2>
                <p className="type-body!">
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
            <label className="type-label!">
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
                      #{order.number} � Rs. {order.total}
                    </option>
                  ))}
              </select>
            </label>
            <footer>
              <button
                className={`manage-button  inline-flex min-h-8 items-center justify-center gap-2 rounded border border-(--manage-line) bg-(--manage-surface) px-3 py-1.5 type-label! text-(--manage-ink) no-underline cursor-pointer [&.is-primary]:border-(--manage-accent) [&.is-primary]:bg-(--manage-accent) [&.is-primary]:text-white [&.is-danger]:border-red-200 [&.is-danger]:text-red-700 disabled:cursor-wait disabled:opacity-60 ${workspaceStyleManageButton} ${ordersStyleManageButton}`}
                type="button"
                onClick={() => setMergeTarget(null)}
              >
                Cancel
              </button>
              <button
                className={`manage-button is-primary  inline-flex min-h-8 items-center justify-center gap-2 rounded border border-(--manage-line) bg-(--manage-surface) px-3 py-1.5 type-label! text-(--manage-ink) no-underline cursor-pointer [&.is-primary]:border-(--manage-accent) [&.is-primary]:bg-(--manage-accent) [&.is-primary]:text-white [&.is-danger]:border-red-200 [&.is-danger]:text-red-700 disabled:cursor-wait disabled:opacity-60 ${workspaceStyleManageButton} ${ordersStyleManageButton}`}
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

