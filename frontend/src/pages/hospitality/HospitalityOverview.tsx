import { useCallback, useEffect, useRef, useState } from 'react'
import QRCode from 'qrcode'
import ArrowDownRight from 'lucide-react/dist/esm/icons/arrow-down-right.js'
import ArrowUpRight from 'lucide-react/dist/esm/icons/arrow-up-right.js'
import CalendarDays from 'lucide-react/dist/esm/icons/calendar-days.js'
import Check from 'lucide-react/dist/esm/icons/check.js'
import ChevronRight from 'lucide-react/dist/esm/icons/chevron-right.js'
import Clipboard from 'lucide-react/dist/esm/icons/clipboard.js'
import Download from 'lucide-react/dist/esm/icons/download.js'
import Eye from 'lucide-react/dist/esm/icons/eye.js'
import MessageSquare from 'lucide-react/dist/esm/icons/message-square.js'
import Plus from 'lucide-react/dist/esm/icons/plus.js'
import QrCode from 'lucide-react/dist/esm/icons/qr-code.js'
import Store from 'lucide-react/dist/esm/icons/store.js'
import Utensils from 'lucide-react/dist/esm/icons/utensils.js'
import Users from 'lucide-react/dist/esm/icons/users.js'
import X from 'lucide-react/dist/esm/icons/x.js'
import { organizationWorkspaceHref } from '../../lib/organizationRoute'

const workspaceStyleHospitalityMetricCard = "[min-width:0] [border:1px_solid_#dfe6ef] [border-radius:11px] [background:#fff] [display:grid] [grid-template-columns:44px_minmax(0,1fr)] [align-content:start] [column-gap:11px] [row-gap:6px] [padding:16px] [&_h2]:[align-self:end] [&_h2]:[margin:0] [&_h2]:[color:#354a66] [&_h2]:[font-size:12px] [&_h2]:[font-weight:700]"
const workspaceStyleHospitalityMetricIcon = "[display:grid] [width:42px] [height:42px] [grid-row:span_2] [place-items:center] [border-radius:50%] [&.is-blue]:[background:#e7f0ff] [&.is-blue]:[color:#1260e9] [&.is-green]:[background:#e1f8ed] [&.is-green]:[color:#169760] [&.is-amber]:[background:#fff2dc] [&.is-amber]:[color:#c27a00] [&.is-violet]:[background:#f1e8ff] [&.is-violet]:[color:#7b3fd0]"
const workspaceStyleHospitalityMetricValue = "[grid-column:2] [color:#102644] [font-size:28px] [line-height:1.12] [font-variant-numeric:tabular-nums]"
const workspaceStyleHospitalityMetricComparison = "[display:flex] [grid-column:1/-1] [align-items:center] [gap:4px] [margin:4px_0_0] [color:#708098] [font-size:10px] [&_span]:[margin-left:3px] [&.is-positive]:[color:#159767] [&.is-negative]:[color:#bf4250]"
const workspaceStyleHospitalityMetricNote = "[grid-column:1/-1] [color:#72819a] [font-size:9px]"
const workspaceStyleHospitalityOverviewPanel = "[min-width:0] [border:1px_solid_#dfe6ef] [border-radius:11px] [background:#fff] [padding:16px] [&>header]:[display:flex] [&>header]:[align-items:flex-start] [&>header]:[justify-content:space-between] [&>header]:[gap:12px] [&>header]:[margin-bottom:12px] [&>header_h2]:[margin:0] [&>header_h2]:[color:#102644] [&>header_h2]:[font-size:16px] [&>header_p]:[margin:4px_0_0] [&>header_p]:[color:#72819a] [&>header_p]:[font-size:10px] [&>header_p]:[line-height:1.45] [&>header>a]:[flex:none] [&>header>a]:[color:#0b6b56] [&>header>a]:[font-size:11px] [&>header>a]:[font-weight:700] [&>header>a]:[text-decoration:none] [@media(max-width:620px)]:[padding:13px]"
const workspaceStyleHospitalityVisitorsPanel = "[grid-column:1] [@media(max-width:1050px)]:[grid-column:auto] [@media(max-width:1050px)]:[grid-row:auto] [@media(max-width:960px)]:[grid-column:1/-1] [@media(max-width:960px)]:[order:4]"
const workspaceStyleHospitalityChartWrap = "[height:220px] [&_svg]:[width:100%] [&_svg]:[height:100%] [&_svg]:[overflow:visible] [@media(max-width:620px)]:[height:180px]"
const workspaceStyleHospitalityChartGridline = "[stroke:#e8edf4] [stroke-width:.45] [vector-effect:non-scaling-stroke]"
const workspaceStyleHospitalityChartLine = "[fill:none] [stroke:#0b765e] [stroke-width:2.3] [vector-effect:non-scaling-stroke] [stroke-linecap:round] [stroke-linejoin:round]"
const workspaceStyleHospitalityChartPoint = "[fill:#0b765e] [stroke:#fff] [stroke-width:1] [vector-effect:non-scaling-stroke]"
const workspaceStyleHospitalityChartLabels = "[display:flex] [justify-content:space-between] [gap:5px] [color:#72819a] [font-size:9px]"
const workspaceStyleHospitalityChartEmpty = "[display:grid] [min-height:198px] [place-items:center] [align-content:center] [padding:20px] [color:#72819a] [text-align:center] [&_span]:[display:grid] [&_span]:[width:42px] [&_span]:[height:42px] [&_span]:[place-items:center] [&_span]:[border-radius:50%] [&_span]:[background:#e5f5ef] [&_span]:[color:#0b765e] [&_strong]:[margin-top:10px] [&_strong]:[color:#304860] [&_strong]:[font-size:12px] [&_p]:[margin:4px_0_0] [&_p]:[font-size:10px]"
const workspaceStyleHospitalityQrBackdrop = "[position:fixed] [inset:0] [z-index:60] [display:grid] [place-items:center] [overflow:auto] [background:#0c1c32a8] [padding:20px] [@media(max-width:620px)]:[align-items:end] [@media(max-width:620px)]:[padding:10px]"
const workspaceStyleHospitalityQrDialog = "[position:relative] [width:min(100%,420px)] [border:1px_solid_#e0e7f0] [border-radius:14px] [background:#fff] [padding:24px] [color:#102644] [box-shadow:0_22px_70px_#09182b40] [&_h2]:[margin:0_42px_5px_0] [&_h2]:[font-size:19px] [&>p]:[margin:0] [&>p]:[color:#708098] [&>p]:[font-size:12px] [&>p]:[line-height:1.5] [@media(max-width:620px)]:[padding:20px]"
const workspaceStyleHospitalityQrClose = "[position:absolute] [top:14px] [right:14px] [display:grid] [width:34px] [height:34px] [place-items:center] [border:1px_solid_#e0e7f0] [border-radius:8px] [background:#fff] [color:#52657d] [cursor:pointer]"
const workspaceStyleHospitalityQrImage = "[display:block] [width:220px] [height:220px] [margin:18px_auto] [border:1px_solid_#e5eaf1] [border-radius:10px] [object-fit:contain] [@media(max-width:620px)]:[width:190px] [@media(max-width:620px)]:[height:190px]"
const workspaceStyleHospitalityQrLoading = "[display:grid] [place-items:center] [color:#718098] [font-size:12px]"
const workspaceStyleHospitalityQrUrl = "[display:grid] [gap:6px] [color:#344a66] [font-size:11px] [font-weight:700] [&_input]:[width:100%] [&_input]:[min-height:38px] [&_input]:[border:1px_solid_#dbe3ed] [&_input]:[border-radius:7px] [&_input]:[padding:8px] [&_input]:[color:#586b84] [&_input]:[font:inherit] [&_input]:[font-size:10px]"
const workspaceStyleHospitalityQrMessage = "[margin:8px_0_0]! [color:#16744d]! [font-size:11px]!"
const workspaceStyleHospitalityQrActions = "[display:flex] [justify-content:flex-end] [gap:8px] [margin-top:14px] [&_.manage-button]:[display:inline-flex] [&_.manage-button]:[align-items:center] [&_.manage-button]:[gap:7px] [&_.manage-button]:[min-height:38px] [&_.manage-button]:[border:1px_solid_#d9e2ec] [&_.manage-button]:[border-radius:8px] [&_.manage-button]:[padding:8px_12px] [&_.manage-button]:[color:#263d5a] [&_.manage-button]:[font-size:11px] [&_.manage-button]:[font-weight:700] [&_.manage-button]:[text-decoration:none] [&_.manage-button.is-primary]:[border-color:#0b5d4b] [&_.manage-button.is-primary]:[background:#0b5d4b] [&_.manage-button.is-primary]:[color:#fff] [&_[aria-disabled=true]]:[pointer-events:none] [&_[aria-disabled=true]]:[opacity:.55]"
const workspaceStyleHospitalityOverview = "[display:grid] [gap:16px] [min-width:0] [color:#102644] [@media(max-width:620px)]:[gap:12px] [@media(max-width:960px)]:[gap:12px] [@media(max-width:960px)]:[display:flex] [@media(max-width:960px)]:[flex-direction:column]"
const workspaceStyleHospitalityOverviewHeading = "[display:flex] [align-items:center] [justify-content:space-between] [gap:16px] [&_h2]:[margin:0] [&_h2]:[color:#102644] [&_h2]:[font-size:24px] [&_h2]:[line-height:1.2] [&_p]:[margin:5px_0_0] [&_p]:[color:#61738c] [&_p]:[font-size:13px] [@media(max-width:620px)]:[align-items:flex-start] [@media(max-width:620px)]:[flex-direction:column] [@media(max-width:620px)]:[&_h2]:[font-size:21px] [@media(max-width:960px)]:[&>div]:[display:none] [@media(max-width:960px)]:[display:flex] [@media(max-width:960px)]:[order:0] [@media(max-width:960px)]:[align-items:center] [@media(max-width:960px)]:[justify-content:flex-end] [@media(max-width:960px)]:[flex-direction:row]"
const workspaceStyleHospitalityDateFilter = "[display:flex] [min-width:156px] [min-height:42px] [align-items:center] [gap:9px] [border:1px_solid_#d8e1ed] [border-radius:9px] [background:#fff]! [padding:0_11px] [color:#111827]! [&_select]:[width:100%] [&_select]:[border:0] [&_select]:[background:transparent] [&_select]:[color:#1f3451] [&_select]:[font:inherit] [&_select]:[font-size:12px] [&_select]:[outline:0] [position:relative] [color-scheme:light] [@media(max-width:620px)]:[width:100%] [@media(max-width:960px)]:[width:auto] [@media(max-width:960px)]:[min-height:40px] [@media(max-width:960px)]:[border-radius:9px] [@media(max-width:960px)]:[padding-inline:11px] [@media(max-width:960px)]:[&_select]:[font-size:12px] [@media(max-width:960px)]:[&_select]:[font-weight:600] [@media(max-width:960px)]:[min-width:132px]"
const workspaceStyleHospitalityDateMenu = "[position:relative] [min-width:0] [flex:1] [&_summary]:[position:relative] [&_summary]:[display:block] [&_summary]:[min-height:30px] [&_summary]:[padding:6px_24px_6px_0] [&_summary]:[color:#111827] [&_summary]:[font-size:12px] [&_summary]:[font-weight:600] [&_summary]:[line-height:18px] [&_summary]:[list-style:none] [&_summary]:[cursor:pointer] [&_summary::-webkit-details-marker]:[display:none] [&_summary::after]:[position:absolute] [&_summary::after]:[right:3px] [&_summary::after]:[top:50%] [&_summary::after]:[width:7px] [&_summary::after]:[height:7px] [&_summary::after]:[border-right:2px_solid_#111827] [&_summary::after]:[border-bottom:2px_solid_#111827] [&_summary::after]:[transform:translateY(-65%)_rotate(45deg)] [&[open]_summary::after]:[transform:translateY(-30%)_rotate(225deg)] [&>div]:[position:absolute] [&>div]:[z-index:20] [&>div]:[right:-11px] [&>div]:[top:calc(100%_+_8px)] [&>div]:[display:grid] [&>div]:[min-width:156px] [&>div]:[overflow:hidden] [&>div]:[border:1px_solid_#d8e1ed] [&>div]:[border-radius:8px] [&>div]:[background:#fff] [&>div]:[box-shadow:0_12px_26px_rgba(15,23,42,.16)] [&_button]:[min-height:38px] [&_button]:[border:0] [&_button]:[background:#fff] [&_button]:[padding:8px_12px] [&_button]:[color:#111827] [&_button]:[font:600_12px/1.2_inherit] [&_button]:[text-align:left] [&_button]:[cursor:pointer] [&_button:hover]:[background:#eff6ff] [&_button:hover]:[color:#1d4ed8] [&_button.is-active]:[background:#eff6ff] [&_button.is-active]:[color:#1d4ed8]"
const workspaceStyleHospitalityOverviewLoading = "[display:grid] [min-height:260px] [place-items:center] [border:1px_solid_#dfe6ef] [border-radius:11px] [background:#fff] [color:#72819a] [font-size:13px]"
const workspaceStyleHospitalityReadiness = "[display:grid] [grid-template-columns:minmax(0,1fr)_minmax(220px,.55fr)_auto] [align-items:center] [gap:20px] [border:1px_solid_#bfe0d4] [border-radius:12px] [background:linear-gradient(100deg,#f0faf6,#fff)] [padding:20px] [&_h2]:[margin:0] [&_h2]:[color:#123d35] [&_h2]:[font-size:18px] [&_p]:[margin:5px_0_0] [&_p]:[color:#58736d] [&_p]:[font-size:11px] [&_p]:[line-height:1.5] [&>.manage-button]:[display:inline-flex] [&>.manage-button]:[min-height:40px] [&>.manage-button]:[align-items:center] [&>.manage-button]:[justify-content:center] [&>.manage-button]:[gap:7px] [&>.manage-button]:[border:1px_solid_#0b5d4b] [&>.manage-button]:[border-radius:8px] [&>.manage-button]:[background:#0b5d4b] [&>.manage-button]:[padding:9px_13px] [&>.manage-button]:[color:#fff] [&>.manage-button]:[font-size:11px] [&>.manage-button]:[font-weight:800] [&>.manage-button]:[white-space:nowrap] [&>.manage-button]:[cursor:pointer] [@media(max-width:1050px)]:[grid-template-columns:minmax(0,1fr)_minmax(210px,.7fr)_auto] [@media(max-width:760px)]:[grid-template-columns:1fr] [@media(max-width:760px)]:[&>.manage-button]:[justify-self:start] [@media(max-width:620px)]:[gap:12px] [@media(max-width:620px)]:[padding:16px] [@media(max-width:620px)]:[&_h2]:[font-size:16px] [@media(max-width:960px)]:[grid-template-columns:1fr] [@media(max-width:960px)]:[padding:14px] [@media(max-width:960px)]:[&>div:first-child]:[order:0] [@media(max-width:960px)]:[order:3] [@media(max-width:960px)]:[gap:10px] [@media(max-width:960px)]:[border-radius:12px] [@media(max-width:960px)]:[&_h2]:[font-size:15px]"
const workspaceStyleHospitalityReadinessProgress = "[display:grid] [gap:7px] [&_span]:[display:flex] [&_span]:[justify-content:space-between] [&_span]:[gap:10px] [&_span]:[color:#4c6b64] [&_span]:[font-size:10px] [&_strong]:[color:#183e37] [&_i]:[display:block] [&_i]:[height:7px] [&_i]:[overflow:hidden] [&_i]:[border-radius:99px] [&_i]:[background:#dcebe6] [&_b]:[display:block] [&_b]:[height:100%] [&_b]:[border-radius:inherit] [&_b]:[background:#0b765e] [&_b]:[transition:width_.25s_ease] [@media(max-width:960px)]:[grid-row:auto] [@media(max-width:960px)]:[order:1] [@media(max-width:960px)]:[&_span]:[font-size:11px]"
const workspaceStyleHospitalityReadinessActions = "[display:flex] [align-items:center] [gap:8px] [flex-wrap:wrap] [&_.manage-button]:[white-space:nowrap] [@media(max-width:760px)]:[width:100%] [@media(max-width:760px)]:[&_.manage-button]:[flex:1] [@media(max-width:960px)]:[order:3] [@media(max-width:620px)]:[&_.manage-button]:[min-height:42px] [@media(max-width:960px)]:[display:none]"
const workspaceStyleHospitalityMobileSetupTasks = "[display:none]! [@media(max-width:960px)]:[display:block]! [@media(max-width:960px)]:[order:2] [@media(max-width:960px)]:[border-top:1px_solid_#dce8e3] [@media(max-width:960px)]:[padding-top:8px] [@media(max-width:960px)]:[&_summary]:[display:flex] [@media(max-width:960px)]:[&_summary]:[min-height:40px] [@media(max-width:960px)]:[&_summary]:[align-items:center] [@media(max-width:960px)]:[&_summary]:[justify-content:space-between] [@media(max-width:960px)]:[&_summary]:[color:#0b6b56] [@media(max-width:960px)]:[&_summary]:[font-size:12px] [@media(max-width:960px)]:[&_summary]:[font-weight:700] [@media(max-width:960px)]:[&_summary]:[cursor:pointer] [@media(max-width:960px)]:[&_summary]:[list-style:none] [@media(max-width:960px)]:[&_summary::-webkit-details-marker]:[display:none] [@media(max-width:960px)]:[&[open]_summary_svg]:[transform:rotate(90deg)] [@media(max-width:960px)]:[&>div]:[display:grid] [@media(max-width:960px)]:[&>div]:[border-top:1px_solid_#e4ece9] [@media(max-width:960px)]:[&_article]:[display:grid] [@media(max-width:960px)]:[&_article]:[grid-template-columns:18px_minmax(0,1fr)_auto] [@media(max-width:960px)]:[&_article]:[align-items:center] [@media(max-width:960px)]:[&_article]:[gap:8px] [@media(max-width:960px)]:[&_article]:[min-height:46px] [@media(max-width:960px)]:[&_article]:[border-bottom:1px_solid_#e4ece9] [@media(max-width:960px)]:[&_article:last-child]:[border-bottom:0] [@media(max-width:960px)]:[&_strong]:[font-size:12px] [@media(max-width:960px)]:[&_:is(a,button)]:[display:inline-flex] [@media(max-width:960px)]:[&_:is(a,button)]:[align-items:center] [@media(max-width:960px)]:[&_:is(a,button)]:[gap:2px] [@media(max-width:960px)]:[&_:is(a,button)]:[border:0] [@media(max-width:960px)]:[&_:is(a,button)]:[background:transparent] [@media(max-width:960px)]:[&_:is(a,button)]:[padding:8px_0] [@media(max-width:960px)]:[&_:is(a,button)]:[color:#0b6b56] [@media(max-width:960px)]:[&_:is(a,button)]:[font:700_11px/1.2_inherit] [@media(max-width:960px)]:[&_:is(a,button)]:[text-decoration:none]"
const workspaceStyleHospitalitySetupCheck = "[display:grid] [width:18px] [height:18px] [flex:none] [place-items:center] [border:1px_solid_#aab8c9] [border-radius:50%] [color:#fff]"
const workspaceStyleHospitalityAttentionPanel = "[border:1px_solid_#e2e8ef] [border-radius:12px] [background:#fff] [&>header]:[display:flex] [&>header]:[align-items:flex-start] [&>header]:[justify-content:space-between] [&>header]:[padding:16px_18px_12px] [&_h2]:[margin:0] [&_h2]:[color:#102644] [&_h2]:[font-size:16px] [&_header_p]:[margin:4px_0_0] [&_header_p]:[color:#72819a] [&_header_p]:[font-size:10px] [@media(max-width:960px)]:[display:none]"
const workspaceStyleHospitalityAttentionList = "[display:grid] [grid-template-columns:repeat(2,minmax(0,1fr))] [border-top:1px_solid_#edf1f6] [&_article]:[display:grid] [&_article]:[grid-template-columns:19px_minmax(0,1fr)_auto] [&_article]:[align-items:center] [&_article]:[gap:11px] [&_article]:[padding:13px_18px] [&_article]:[border-bottom:1px_solid_#edf1f6] [&_article:nth-child(odd)]:[border-right:1px_solid_#edf1f6] [&_article:nth-last-child(-n+2)]:[border-bottom:0] [&_strong]:[display:block] [&_strong]:[color:#243a58] [&_strong]:[font-size:11px] [&_small]:[display:block] [&_small]:[margin-top:3px] [&_small]:[color:#72819a] [&_small]:[font-size:9px] [&_small]:[line-height:1.4] [&_a]:[display:inline-flex] [&_a]:[align-items:center] [&_a]:[gap:3px] [&_a]:[border:0] [&_a]:[background:transparent] [&_a]:[padding:4px] [&_a]:[color:#0b6b56] [&_a]:[font:inherit] [&_a]:[font-size:10px] [&_a]:[font-weight:800] [&_a]:[text-decoration:none] [&_a]:[cursor:pointer] [&_button]:[display:inline-flex] [&_button]:[align-items:center] [&_button]:[gap:3px] [&_button]:[border:0] [&_button]:[background:transparent] [&_button]:[padding:4px] [&_button]:[color:#0b6b56] [&_button]:[font:inherit] [&_button]:[font-size:10px] [&_button]:[font-weight:800] [&_button]:[text-decoration:none] [&_button]:[cursor:pointer] [@media(max-width:760px)]:[grid-template-columns:1fr] [@media(max-width:760px)]:[&_article]:[border-right:0] [@media(max-width:760px)]:[&_article]:[border-bottom:1px_solid_#edf1f6] [@media(max-width:760px)]:[&_article:nth-child(odd)]:[border-right:0] [@media(max-width:760px)]:[&_article:nth-child(odd)]:[border-bottom:1px_solid_#edf1f6] [@media(max-width:760px)]:[&_article:nth-last-child(-n+2)]:[border-right:0] [@media(max-width:760px)]:[&_article:nth-last-child(-n+2)]:[border-bottom:1px_solid_#edf1f6] [@media(max-width:760px)]:[&_article:last-child]:[border-bottom:0] [@media(max-width:620px)]:[&_article]:[grid-template-columns:19px_minmax(0,1fr)] [@media(max-width:620px)]:[&_a]:[grid-column:2] [@media(max-width:620px)]:[&_a]:[justify-self:start] [@media(max-width:620px)]:[&_a]:[padding-left:0] [@media(max-width:620px)]:[&_button]:[grid-column:2] [@media(max-width:620px)]:[&_button]:[justify-self:start] [@media(max-width:620px)]:[&_button]:[padding-left:0] [@media(max-width:960px)]:[grid-template-columns:1fr] [@media(max-width:960px)]:[&_article]:[border-right:0] [@media(max-width:960px)]:[&_article]:[border-bottom:1px_solid_#edf1f6] [@media(max-width:960px)]:[&_article:nth-child(odd)]:[border-right:0] [@media(max-width:960px)]:[&_article:nth-child(odd)]:[border-bottom:1px_solid_#edf1f6] [@media(max-width:960px)]:[&_article:nth-last-child(-n+2)]:[border-right:0] [@media(max-width:960px)]:[&_article:nth-last-child(-n+2)]:[border-bottom:1px_solid_#edf1f6] [@media(max-width:960px)]:[&_article:last-child]:[border-bottom:0]"
const workspaceStyleHospitalityAttentionComplete = "[display:flex] [align-items:center] [gap:8px] [border-top:1px_solid_#e8f0ed] [padding:15px_18px] [color:#176d59] [font-size:11px] [font-weight:700]"
const workspaceStyleHospitalityActivitySummary = "[&>header]:[display:flex] [&>header]:[align-items:flex-start] [&>header]:[justify-content:space-between] [&>header]:[padding:16px_18px_12px] [&_h2]:[margin:0] [&_h2]:[color:#102644] [&_h2]:[font-size:16px] [&_header_p]:[margin:4px_0_0] [&_header_p]:[color:#72819a] [&_header_p]:[font-size:10px] [min-width:0] [border:1px_solid_#dfe6ef] [border-radius:12px] [background:#fff] [&.is-refreshing]:[opacity:.68] [&>div]:[display:grid] [&>div]:[grid-template-columns:repeat(4,minmax(0,1fr))] [&>div]:[border-top:1px_solid_#edf1f6] [&_article]:[display:flex] [&_article]:[align-items:center] [&_article]:[gap:11px] [&_article]:[padding:15px_18px] [&_article]:[border-left:1px_solid_#edf1f6] [&_article:first-child]:[border-left:0] [&_article>svg]:[flex:none] [&_article>svg]:[color:#0b765e] [&_article>span]:[display:grid] [&_article>span]:[min-width:0] [&_small]:[overflow:hidden] [&_small]:[color:#607189] [&_small]:[font-size:9px] [&_small]:[font-weight:700] [&_small]:[text-overflow:ellipsis] [&_small]:[white-space:nowrap] [&_strong]:[margin-top:2px] [&_strong]:[color:#102644] [&_strong]:[font-size:22px] [&_strong]:[font-variant-numeric:tabular-nums] [&_em]:[color:#8794a7] [&_em]:[font-size:8px] [&_em]:[font-style:normal] [@media(max-width:1050px)]:[&>div]:[grid-template-columns:repeat(2,minmax(0,1fr))] [@media(max-width:1050px)]:[&_article:nth-child(3)]:[border-left:0] [@media(max-width:1050px)]:[&_article:nth-child(3)]:[border-top:1px_solid_#edf1f6] [@media(max-width:1050px)]:[&_article:nth-child(4)]:[border-top:1px_solid_#edf1f6] [@media(max-width:620px)]:[&_article]:[padding:11px] [@media(max-width:620px)]:[&_small]:[font-size:10px] [@media(max-width:620px)]:[&_strong]:[font-size:21px] [@media(max-width:960px)]:[&>header]:[display:none] [@media(max-width:960px)]:[&>div]:[grid-template-columns:repeat(2,minmax(0,1fr))] [@media(max-width:960px)]:[&>div]:[border:0] [@media(max-width:960px)]:[&>div]:[gap:10px] [@media(max-width:960px)]:[&_article]:[min-height:80px] [@media(max-width:960px)]:[&_article]:[border:1px_solid_#dfe6ef] [@media(max-width:960px)]:[&_article]:[border-radius:12px] [@media(max-width:960px)]:[&_article]:[padding:12px] [@media(max-width:960px)]:[&_article]:[gap:10px] [@media(max-width:960px)]:[&_article]:[background:#fff] [@media(max-width:960px)]:[&_article:nth-child(n)]:[min-height:80px] [@media(max-width:960px)]:[&_article:nth-child(n)]:[border:1px_solid_#dfe6ef] [@media(max-width:960px)]:[&_article:nth-child(n)]:[border-radius:12px] [@media(max-width:960px)]:[&_article:nth-child(n)]:[padding:12px] [@media(max-width:960px)]:[&_article:nth-child(n)]:[gap:10px] [@media(max-width:960px)]:[&_article:nth-child(n)]:[background:#fff] [@media(max-width:960px)]:[&_article>svg]:[width:20px] [@media(max-width:960px)]:[&_article>svg]:[height:20px] [@media(max-width:960px)]:[&_small]:[font-size:12px] [@media(max-width:960px)]:[&_small]:[white-space:normal] [@media(max-width:960px)]:[&_strong]:[font-size:22px] [@media(max-width:960px)]:[&_em]:[font-size:11px] [@media(max-width:620px)]:[&>div]:[gap:9px] [@media(max-width:620px)]:[&_article]:[min-height:76px] [@media(max-width:620px)]:[&_article:nth-child(n)]:[min-height:76px] [@media(max-width:620px)]:[&_article:nth-child(n)]:[padding:11px] [@media(max-width:960px)]:[order:1] [@media(max-width:960px)]:[border:0] [@media(max-width:960px)]:[background:transparent] [@media(max-width:960px)]:[&_small]:[line-height:1.25] [@media(max-width:960px)]:[&_strong]:[line-height:1.15] [@media(max-width:960px)]:[&_em]:[line-height:1.2]"
const workspaceStyleHospitalityActivityMetricsDesktop = "[@media(max-width:960px)]:[display:none]!"
const workspaceStyleHospitalityActivityMetricsMobile = "[display:none]! [@media(max-width:960px)]:[display:grid]!"
const workspaceStyleHospitalityOverviewGrid = "[display:grid] [grid-template-columns:minmax(0,1.25fr)_minmax(310px,.75fr)] [gap:13px] [@media(max-width:1050px)]:[grid-template-columns:1fr] [@media(max-width:960px)]:[grid-template-columns:repeat(2,minmax(0,1fr))] [@media(max-width:960px)]:[gap:14px] [@media(max-width:620px)]:[grid-template-columns:1fr] [@media(max-width:960px)]:[display:contents]"
const workspaceStyleHospitalityRecentFeedback = "[grid-column:1] [@media(max-width:1050px)]:[grid-column:auto] [@media(max-width:1050px)]:[grid-row:auto] [@media(max-width:960px)]:[grid-column:1/-1] [@media(max-width:960px)]:[order:5]"
const workspaceStyleHospitalityFeedbackList = "[display:grid] [&_article]:[display:grid] [&_article]:[grid-template-columns:88px_minmax(0,1fr)_auto] [&_article]:[align-items:start] [&_article]:[gap:10px] [&_article]:[border-top:1px_solid_#edf1f6] [&_article]:[padding:12px_0] [&_article:first-child]:[border-top:0] [@media(max-width:620px)]:[&_article]:[grid-template-columns:1fr_auto] [@media(max-width:620px)]:[&_article]:[gap:6px]"
const workspaceStyleHospitalityFeedbackRating = "[color:#e9a814] [font-size:14px] [letter-spacing:1px] [white-space:nowrap] [&_span]:[color:#dce3ed] [@media(max-width:620px)]:[grid-column:1]"
const workspaceStyleHospitalityFeedbackCopy = "[min-width:0] [&_strong]:[display:flex] [&_strong]:[justify-content:space-between] [&_strong]:[gap:8px] [&_strong]:[color:#243a58] [&_strong]:[font-size:11px] [&_time]:[flex:none] [&_time]:[color:#8190a6] [&_time]:[font-size:9px] [&_time]:[font-weight:500] [&_p]:[overflow-wrap:anywhere] [&_p]:[margin:5px_0_0] [&_p]:[color:#586b84] [&_p]:[font-size:11px] [&_p]:[line-height:1.45] [@media(max-width:620px)]:[grid-column:1/-1] [@media(max-width:620px)]:[grid-row:2]"
const workspaceStyleHospitalityFeedbackStatus = "[border-radius:99px] [background:#f0f3f7] [padding:5px_8px] [color:#62738a] [font-size:9px] [font-weight:700] [text-transform:capitalize] [&.is-new]:[background:#eaf2ff] [&.is-new]:[color:#1b61c8] [&.is-resolved]:[background:#e5f7ee] [&.is-resolved]:[color:#178354] [&.is-archived]:[background:#f2f3f5] [&.is-archived]:[color:#758093] [@media(max-width:620px)]:[grid-column:2] [@media(max-width:620px)]:[grid-row:1]"
const workspaceStyleHospitalityOverviewEmpty = "[display:grid] [min-height:130px] [place-items:center] [padding:20px] [color:#72819a] [font-size:12px] [text-align:center]"
const workspaceStyleHospitalityQuickPanel = "[grid-column:2] [grid-row:1/span_2] [@media(max-width:1050px)]:[grid-column:auto] [@media(max-width:1050px)]:[grid-row:auto] [@media(max-width:960px)]:[grid-column:auto] [@media(max-width:620px)]:[grid-column:auto] [@media(max-width:960px)]:[order:2] [@media(max-width:960px)]:[padding:14px] [@media(max-width:960px)]:[&>header]:[margin-bottom:10px]"
const workspaceStyleHospitalityQuickList = "[display:grid] [gap:8px] [@media(max-width:960px)]:[grid-template-columns:repeat(2,minmax(0,1fr))] [@media(max-width:960px)]:[gap:8px]"
const workspaceStyleHospitalityQuickActionMobile = "[display:none]! [@media(max-width:960px)]:[display:grid]!"
const workspaceStyleHospitalityQuickActionDesktop = "[@media(max-width:960px)]:[display:none]"

const workspaceStyleManageButton = "[.hospitality-feedback>&.is-primary]:[justify-content:center] [.hospitality-feedback>&.is-primary]:[background:#0b4bcb] [.hospitality-feedback>&.is-primary]:[color:#fff]"

type Feedback = { id: number; rating: number; comment: string; status: string; created_at: string }
export type HospitalityOverviewData = {
  days: number
  metrics: { profileViews: number; menuOpens: number; googleReviewClicks: number; feedbackSubmissions: number }
  previousMetrics: { profileViews: number; menuOpens: number; googleReviewClicks: number; feedbackSubmissions: number }
  dailyVisits: Array<{ date: string; count: number }>
  recentFeedback: Feedback[]
  setup: Array<{ key: string; label: string; complete: boolean }>
  readiness: { profileReady: boolean; menuItemCount: number; feedbackEnabled: boolean }
  organizations: Array<{ id: number; name: string }>
  trackingNotes: { profileViews: string; googleReviewClicks: string }
  enabledModules?: string[]
  loyaltyMetrics?: { activeMembers: number; activityCount: number; earnedCount: number; redeemedCount: number } | null
}

const metricDetails = [
  { key: 'profileViews', label: 'Profile views', icon: Eye, tint: 'blue' },
  { key: 'menuOpens', label: 'Menu opens', icon: Utensils, tint: 'green' },
  { key: 'googleReviewClicks', label: 'Google review clicks', icon: Store, tint: 'amber' },
  { key: 'feedbackSubmissions', label: 'Feedback submitted', icon: MessageSquare, tint: 'violet' },
] as const

export function MetricCard({ label, value, previous, icon, tint, note }: {
  label: string; value: number; previous: number; icon: typeof Eye; tint: string; note?: string
}) {
  const Icon = icon
  const change = previous > 0 ? Math.round(((value - previous) / previous) * 100) : null
  return (
    <article className={`hospitality-metric-card ${workspaceStyleHospitalityMetricCard}`}>
      <div className={`hospitality-metric-icon is-${tint} ${workspaceStyleHospitalityMetricIcon}`}><Icon size={19} aria-hidden="true" /></div>
      <h2 className="type-section-title!">{label}</h2>
      <strong className={`hospitality-metric-value ${workspaceStyleHospitalityMetricValue}`}>{value.toLocaleString()}</strong>
      {change === null ? <p className={`hospitality-metric-comparison ${workspaceStyleHospitalityMetricComparison}`}>{previous === 0 ? 'No prior-period data' : 'Comparison unavailable'}</p> : (
        <p className={`hospitality-metric-comparison ${change >= 0 ? 'is-positive' : 'is-negative'} ${workspaceStyleHospitalityMetricComparison}`}>
          {change >= 0 ? <ArrowUpRight size={15} /> : <ArrowDownRight size={15} />}
          {Math.abs(change)}% <span>vs previous period</span>
        </p>
      )}
      {note ? <small className={`hospitality-metric-note ${workspaceStyleHospitalityMetricNote}`}>{note}</small> : null}
    </article>
  )
}

function VisitorsChart({ values }: { values: HospitalityOverviewData['dailyVisits'] }) {
  const max = Math.max(1, ...values.map((point) => point.count))
  const points = values.map((point, index) => ({
    ...point,
    x: values.length < 2 ? 50 : 8 + (index / (values.length - 1)) * 84,
    y: 90 - (point.count / max) * 76,
  }))
  const polyline = points.map((point) => `${point.x},${point.y}`).join(' ')
  const hasData = values.some((point) => point.count > 0)
  return (
    <section className={`border-(--manage-line)! bg-(--manage-surface)! text-(--manage-ink)! shadow-none! [&_h2]:text-(--manage-ink)! hospitality-overview-panel hospitality-visitors-panel ${workspaceStyleHospitalityOverviewPanel} ${workspaceStyleHospitalityVisitorsPanel}`}>
      <header><div><h2 className="type-section-title!">Daily profile visits</h2></div></header>
      {hasData ? <>
        <div className={`hospitality-chart-wrap ${workspaceStyleHospitalityChartWrap}`}>
          <svg viewBox="0 0 100 100" role="img" aria-label={`Daily profile visits: ${values.map((point) => `${point.date}, ${point.count}`).join('; ')}`} preserveAspectRatio="none">
            {[20, 40, 60, 80].map((y) => <line key={y} x1="7" x2="94" y1={y} y2={y} className={`hospitality-chart-gridline text-(--manage-muted)! ${workspaceStyleHospitalityChartGridline}`} />)}
            <polyline points={polyline} className={`hospitality-chart-line ${workspaceStyleHospitalityChartLine}`} />
            {points.map((point) => <circle key={point.date} cx={point.x} cy={point.y} r="1.3" className={`hospitality-chart-point ${workspaceStyleHospitalityChartPoint}`}><title>{point.date}: {point.count} visits</title></circle>)}
          </svg>
        </div>
        <div className={`hospitality-chart-labels text-(--manage-muted)! ${workspaceStyleHospitalityChartLabels}`} aria-hidden="true">
          {points.filter((_, index) => index === 0 || index === points.length - 1 || index % Math.ceil(points.length / 5) === 0).map((point) => (
            <span key={point.date}>{new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric' }).format(new Date(`${point.date}T12:00:00`))}</span>
          ))}
        </div>
      </> : <div className={`hospitality-chart-empty type-caption text-(--manage-muted)! ${workspaceStyleHospitalityChartEmpty}`}><span><ArrowUpRight size={21} /></span><strong>No activity yet</strong></div>}
    </section>
  )
}

function relativeDate(value: string) {
  const elapsed = Math.max(0, Date.now() - new Date(value).getTime())
  const hours = Math.floor(elapsed / 3600000)
  if (hours < 1) return 'Just now'
  if (hours < 24) return `${hours}h ago`
  const days = Math.floor(hours / 24)
  return days === 1 ? '1 day ago' : `${days} days ago`
}

function ShareQrDialog({ url, name, onClose, onDownloaded }: { url: string; name: string; onClose: () => void; onDownloaded: () => void }) {
  const [image, setImage] = useState('')
  const [message, setMessage] = useState('')
  const closeButton = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    closeButton.current?.focus()
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        onClose()
      }
      if (event.key !== 'Tab') return
      const dialog = closeButton.current?.closest<HTMLElement>('[role="dialog"]')
      const focusable = dialog ? Array.from(dialog.querySelectorAll<HTMLElement>('a[href], button:not(:disabled), input:not(:disabled)')) : []
      if (!focusable.length) return
      const first = focusable[0]
      const last = focusable[focusable.length - 1]
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus() }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus() }
    }
    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [onClose])
  useEffect(() => {
    let active = true
    void QRCode.toDataURL(url, { width: 280, margin: 2, color: { dark: '#102644', light: '#ffffff' } })
      .then((result) => { if (active) setImage(result) })
      .catch(() => { if (active) setMessage('Could not generate the QR code. Please try again.') })
    return () => { active = false }
  }, [url])
  async function copyLink() {
    try { await navigator.clipboard.writeText(url); setMessage('Profile link copied.') }
    catch { setMessage('Copy is unavailable in this browser. You can select the profile link below.') }
  }
  return (
    <div className={`hospitality-qr-backdrop ${workspaceStyleHospitalityQrBackdrop}`} role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose() }}>
      <section className={`hospitality-qr-dialog ${workspaceStyleHospitalityQrDialog}`} role="dialog" aria-modal="true" aria-labelledby="hospitality-qr-title">
        <button ref={closeButton} className={`hospitality-qr-close ${workspaceStyleHospitalityQrClose}`} type="button" onClick={onClose} aria-label="Close QR code"><X size={19} /></button>
        <h2 id="hospitality-qr-title">Share {name}</h2>
        {image ? <img className={`hospitality-qr-image ${workspaceStyleHospitalityQrImage}`} src={image} alt={`QR code for ${name} public profile`} /> : <div className={`hospitality-qr-image hospitality-qr-loading ${workspaceStyleHospitalityQrImage} ${workspaceStyleHospitalityQrLoading}`}>Preparing QR code…</div>}
        <label className={`hospitality-qr-url ${workspaceStyleHospitalityQrUrl}`}>Profile link<input readOnly value={url} onFocus={(event) => event.currentTarget.select()} /></label>
        {message ? <p className={`hospitality-qr-message ${workspaceStyleHospitalityQrMessage}`} role="status">{message}</p> : null}
        <div className={`hospitality-qr-actions ${workspaceStyleHospitalityQrActions}`}>
          <button type="button" className={`manage-button ${workspaceStyleManageButton}`} onClick={() => void copyLink()}><Clipboard size={15} />Copy link</button>
          <a className={`manage-button is-primary ${workspaceStyleManageButton}`} href={image || undefined} download={`${name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-profile-qr.png`} aria-disabled={!image} onClick={onDownloaded}><Download size={15} />Download QR</a>
        </div>
      </section>
    </div>
  )
}

function QuickAction({ href, icon: Icon, title, onClick, className = '' }: { href?: string; icon: typeof Plus; title: string; onClick?: () => void; className?: string }) {
  const content = <><span className="grid size-9 place-items-center rounded-full bg-[#e5f5ef] text-[#0b765e]"><Icon size={19} aria-hidden="true" /></span><span className="min-w-0 type-body">{title}</span><ChevronRight className="max-md:hidden" size={17} aria-hidden="true" /></>
  const classes = `grid min-h-14 w-full grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-2.5 rounded-xl border border-current/15 px-3 py-2 text-left text-inherit no-underline hover:bg-black/5 dark:hover:bg-white/5 max-md:grid-cols-[auto_minmax(0,1fr)] ${className}`.trim()
  return href ? <a className={classes} href={href}>{content}</a> : <button className={classes} type="button" onClick={onClick}>{content}</button>
}

export function HospitalityOverview({ organizationId, publicIdentifier, organizationName, days, onDaysChange, data, loading, error, onRetry }: {
  organizationId: number; publicIdentifier: string; organizationName: string; days: number; onDaysChange: (days: number) => void
  data: HospitalityOverviewData | null; loading: boolean; error: string; onRetry: () => void
}) {
  const [shareOpen, setShareOpen] = useState(false)
  const qrStorageKey = `tap2connect:venue:${organizationId}:qr-downloaded`
  const [qrDownloaded, setQrDownloaded] = useState(() => window.localStorage.getItem(qrStorageKey) === 'true')
  const publicUrl = `${window.location.origin}/venue/${publicIdentifier}/`
  const closeShareDialog = useCallback(() => setShareOpen(false), [])
  const markQrDownloaded = useCallback(() => {
    window.localStorage.setItem(qrStorageKey, 'true')
    setQrDownloaded(true)
  }, [qrStorageKey])
  const checklist = data ? [
    ...data.setup.slice(0, 2),
    { key: 'qr', label: 'QR code downloaded and ready to test', complete: qrDownloaded },
    ...data.setup.slice(2),
  ] : []
  const doneCount = checklist.filter((step) => step.complete).length
  const progress = checklist.length ? Math.round((doneCount / checklist.length) * 100) : 0
  const readyForCustomers = Boolean(data?.readiness.profileReady && data.readiness.menuItemCount > 0 && data.readiness.feedbackEnabled && qrDownloaded)
  const incompleteSteps = checklist.filter((step) => !step.complete)
  const hasLoyalty = Boolean(data?.enabledModules?.includes('loyalty') && data.loyaltyMetrics)
  const stepActions: Record<string, { label: string; href?: string; onClick?: () => void }> = {
    profile: { label: 'Complete profile', href: organizationWorkspaceHref(organizationId, 'profile') },
    menu: { label: 'Add menu item', href: organizationWorkspaceHref(organizationId, 'menu', 'action=add-item') },
    qr: { label: 'Download QR', onClick: () => setShareOpen(true) },
    feedback: { label: 'Enable feedback', href: organizationWorkspaceHref(organizationId, 'profile') },
  }

  return (
    <div className={`hospitality-overview ${workspaceStyleHospitalityOverview}`}>
      <div className={`hospitality-overview-heading ${workspaceStyleHospitalityOverviewHeading}`}>
        <div><h2 className="type-section-title!">{organizationName}</h2></div>
        <div className={`hospitality-date-filter ${workspaceStyleHospitalityDateFilter}`}><CalendarDays size={16} aria-hidden="true" />
          <details className={`hospitality-date-menu ${workspaceStyleHospitalityDateMenu}`}>
            <summary aria-label="Overview date range">Last {days} days</summary>
            <div role="menu">
              {[7, 30, 90].map((option) => <button key={option} type="button" role="menuitem" className={days === option ? 'is-active' : ''} onClick={(event) => { onDaysChange(option); event.currentTarget.closest('details')?.removeAttribute('open') }}>Last {option} days</button>)}
            </div>
          </details>
        </div>
      </div>
      {error ? <div className="manage-alert" role="alert">{error} <button type="button" onClick={onRetry}>Retry</button></div> : null}
      {loading && !data ? <div className={`hospitality-overview-loading ${workspaceStyleHospitalityOverviewLoading}`} role="status">Loading your overview…</div> : null}
      {data ? <>
        <section className={`border-(--manage-line)! bg-(--manage-surface)! text-(--manage-ink)! shadow-none! [&_h2]:text-(--manage-ink)! hospitality-readiness [[class*=hospitality-theme-dark]_&]:bg-(--manage-selected)! ${workspaceStyleHospitalityReadiness}`}>
          <div><h2 className="type-section-title!">{readyForCustomers ? `${organizationName} is ready` : `Set up ${organizationName}`}</h2></div>
          <div className={`hospitality-readiness-progress [&_span]:text-(--manage-ink)! [&_strong]:text-(--manage-ink)! ${workspaceStyleHospitalityReadinessProgress}`}><span>Pilot setup <strong>{doneCount} of {checklist.length} complete</strong></span><i><b style={{ width: `${progress}%` }} /></i></div>
          <div className={`hospitality-readiness-actions ${workspaceStyleHospitalityReadinessActions}`}>
            {!readyForCustomers && !data.readiness.profileReady ? <a className={`manage-button ${workspaceStyleManageButton}`} href={organizationWorkspaceHref(organizationId, 'profile')}><Check size={15} />Complete profile</a> : null}
            <button type="button" className={`manage-button is-primary ${workspaceStyleManageButton}`} onClick={() => setShareOpen(true)}><QrCode size={15} />Share QR code</button>
          </div>
          {incompleteSteps.length ? <details className={`hospitality-mobile-setup-tasks border-(--manage-line)! [&_article]:border-(--manage-line)! [&>div]:border-(--manage-line)! [&_strong]:text-(--manage-ink)! ${workspaceStyleHospitalityMobileSetupTasks}`}><summary>View {incompleteSteps.length} setup {incompleteSteps.length === 1 ? 'task' : 'tasks'}<ChevronRight size={16} /></summary><div>{incompleteSteps.map((step) => {
            const action = stepActions[step.key]
            return <article key={step.key}><span className={`hospitality-setup-check ${workspaceStyleHospitalitySetupCheck}`} /><strong>{step.label}</strong>{action.href ? <a href={action.href}>{action.label}<ChevronRight size={15} /></a> : <button type="button" onClick={action.onClick}>{action.label}<ChevronRight size={15} /></button>}</article>
          })}</div></details> : null}
        </section>
        <section className={`border-(--manage-line)! bg-(--manage-surface)! text-(--manage-ink)! shadow-none! [&_h2]:text-(--manage-ink)! hospitality-attention-panel [[class*=hospitality-theme-dark]_&]:bg-(--manage-selected)! ${workspaceStyleHospitalityAttentionPanel}`}>
          <header><div><h2 className="type-section-title!">{incompleteSteps.length ? 'Needs attention' : 'Setup complete'}</h2></div></header>
          {incompleteSteps.length ? <div className={`hospitality-attention-list ${workspaceStyleHospitalityAttentionList}`}>{incompleteSteps.map((step) => {
            const action = stepActions[step.key]
            return <article key={step.key}><span className={`hospitality-setup-check ${workspaceStyleHospitalitySetupCheck}`} aria-label="Incomplete" /><div><strong>{step.label}</strong></div>{action.href ? <a href={action.href}>{action.label}<ChevronRight size={15} /></a> : <button type="button" onClick={action.onClick}>{action.label}<ChevronRight size={15} /></button>}</article>
          })}</div> : <div className={`hospitality-attention-complete ${workspaceStyleHospitalityAttentionComplete}`}><Check size={17} />No setup blockers. You can begin the café pilot.</div>}
        </section>
        <section className={`border-(--manage-line)! bg-(--manage-surface)! text-(--manage-ink)! shadow-none! [&_h2]:text-(--manage-ink)! hospitality-activity-summary [&_article]:border-(--manage-line)! max-[960px]:border-transparent! max-[960px]:bg-transparent! max-[960px]:[&_article]:bg-(--manage-surface)! ${loading ? ' is-refreshing' : ''} ${workspaceStyleHospitalityActivitySummary}`} aria-busy={loading}>
          <header><div><h2 className="type-section-title!">Customer activity</h2></div></header>
          <div className={`hospitality-activity-metrics hospitality-activity-metrics--desktop ${workspaceStyleHospitalityActivityMetricsDesktop}`}>{metricDetails.map(({ key, label, icon: Icon }) => <article key={key}><Icon size={19} /><span><small className="type-supporting!">{label}</small><strong className="type-section-title! tabular-nums">{data.metrics[key].toLocaleString()}</strong><em className="type-caption! not-italic">Last {days} days</em></span></article>)}</div>
          <div className={`hospitality-activity-metrics hospitality-activity-metrics--mobile ${workspaceStyleHospitalityActivityMetricsMobile}`}>{(hasLoyalty ? [
            { key: 'profileViews', label: 'Profile views', icon: Eye, value: data.metrics.profileViews },
            { key: 'menuOpens', label: 'Menu opens', icon: Utensils, value: data.metrics.menuOpens },
            { key: 'activeMembers', label: 'Active members', icon: Users, value: data.loyaltyMetrics!.activeMembers },
            { key: 'loyaltyActivity', label: 'Loyalty activity', icon: QrCode, value: data.loyaltyMetrics!.activityCount },
          ] : metricDetails.map(({ key, label, icon }) => ({ key, label, icon, value: data.metrics[key] }))).map(({ key, label, icon: Icon, value }) => <article key={key}><Icon size={19} /><span><small className="type-supporting!">{label}</small><strong className="type-section-title! tabular-nums">{value.toLocaleString()}</strong><em>{key === 'activeMembers' ? 'Current total' : `Last ${days} days`}</em></span></article>)}</div>
        </section>
        <div className={`hospitality-overview-grid ${workspaceStyleHospitalityOverviewGrid}`}>
          <VisitorsChart values={data.dailyVisits} />
          <section className={`border-(--manage-line)! bg-(--manage-surface)! text-(--manage-ink)! shadow-none! [&_h2]:text-(--manage-ink)! hospitality-overview-panel hospitality-recent-feedback ${workspaceStyleHospitalityOverviewPanel} ${workspaceStyleHospitalityRecentFeedback}`}>
            <header><div><h2 className="type-section-title!">Recent feedback</h2></div><a href={organizationWorkspaceHref(organizationId, 'feedback')}>View all</a></header>
            {data.recentFeedback.length ? <div className={`hospitality-feedback-list ${workspaceStyleHospitalityFeedbackList}`}>{data.recentFeedback.map((entry) => <article key={entry.id}>
              <div className={`hospitality-feedback-rating ${workspaceStyleHospitalityFeedbackRating}`} aria-label={`${entry.rating} out of 5 stars`}>{'★'.repeat(entry.rating)}<span>{'★'.repeat(5 - entry.rating)}</span></div>
              <div className={`hospitality-feedback-copy ${workspaceStyleHospitalityFeedbackCopy}`}><strong>Anonymous customer <time dateTime={entry.created_at}>{relativeDate(entry.created_at)}</time></strong><p>{entry.comment || 'Rating only; no comment provided.'}</p></div>
              <span className={`hospitality-feedback-status is-${entry.status} ${workspaceStyleHospitalityFeedbackStatus}`}>{entry.status}</span>
            </article>)}</div> : <div className={`hospitality-overview-empty type-caption text-(--manage-muted)! ${workspaceStyleHospitalityOverviewEmpty}`}>No feedback yet.</div>}
          </section>
          <section className={`border-(--manage-line)! bg-(--manage-surface)! text-(--manage-ink)! shadow-none! [&_h2]:text-(--manage-ink)! hospitality-overview-panel hospitality-quick-panel ${workspaceStyleHospitalityOverviewPanel} ${workspaceStyleHospitalityQuickPanel}`}>
            <header><div><h2 className="type-section-title!">Quick actions</h2></div></header>
            <div className={`hospitality-quick-list ${workspaceStyleHospitalityQuickList}`}>
              {hasLoyalty ? <QuickAction className={`hospitality-quick-action--mobile ${workspaceStyleHospitalityQuickActionMobile}`} href={organizationWorkspaceHref(organizationId, 'members', 'scan=1')} icon={QrCode} title="Scan member" /> : null}
              <QuickAction href={organizationWorkspaceHref(organizationId, 'menu', 'action=add-item')} icon={Plus} title="Add menu item" />
              <QuickAction href={organizationWorkspaceHref(organizationId, 'profile')} icon={Store} title="Edit profile" />
              <QuickAction className={`hospitality-quick-action--desktop ${workspaceStyleHospitalityQuickActionDesktop}`} href={organizationWorkspaceHref(organizationId, 'staff')} icon={QrCode} title="QR & NFC touchpoints" />
              <QuickAction icon={QrCode} title="Share or download QR" onClick={() => setShareOpen(true)} />
            </div>
          </section>
        </div>
      </> : null}
      {shareOpen ? <ShareQrDialog url={publicUrl} name={organizationName} onClose={closeShareDialog} onDownloaded={markQrDownloaded} /> : null}
    </div>
  )
}

