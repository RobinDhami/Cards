import { formGridClass } from '../../components/manage/FormControls'
import { useCallback, useEffect, useRef, useState } from "react";
import { useTheme } from '../../lib/theme'
import type { CSSProperties, FormEvent, ReactNode } from "react";
import { BrandLoader } from "../../components/BrandLoader";
import { create } from "zustand";
import QRCode from "qrcode";
import MessageSquare from "lucide-react/dist/esm/icons/message-square.js";
import Bell from "lucide-react/dist/esm/icons/bell.js";
import LockKeyhole from "lucide-react/dist/esm/icons/lock-keyhole.js";
import Eye from "lucide-react/dist/esm/icons/eye.js";
import Moon from "lucide-react/dist/esm/icons/moon.js";
import Sun from "lucide-react/dist/esm/icons/sun.js";
import ExternalLink from "lucide-react/dist/esm/icons/external-link.js";
import ImageIcon from "lucide-react/dist/esm/icons/image.js";
import MoreHorizontal from "lucide-react/dist/esm/icons/more-horizontal.js";
import Pencil from "lucide-react/dist/esm/icons/pencil.js";
import Plus from "lucide-react/dist/esm/icons/plus.js";
import Save from "lucide-react/dist/esm/icons/save.js";
import Search from "lucide-react/dist/esm/icons/search.js";
import ArrowLeft from "lucide-react/dist/esm/icons/arrow-left.js";
import ChevronRight from "lucide-react/dist/esm/icons/chevron-right.js";
import Share2 from "lucide-react/dist/esm/icons/share-2.js";
import Leaf from "lucide-react/dist/esm/icons/leaf.js";
import MapPin from "lucide-react/dist/esm/icons/map-pin.js";
import Phone from "lucide-react/dist/esm/icons/phone.js";
import Coffee from "lucide-react/dist/esm/icons/coffee.js";
import Gift from "lucide-react/dist/esm/icons/gift.js";
import Star from "lucide-react/dist/esm/icons/star.js";
import Tag from "lucide-react/dist/esm/icons/tag.js";
import Trash2 from "lucide-react/dist/esm/icons/trash-2.js";
import Utensils from "lucide-react/dist/esm/icons/utensils.js";
import UserPlus from "lucide-react/dist/esm/icons/user-plus.js";
import X from "lucide-react/dist/esm/icons/x.js";
import QrCode from "lucide-react/dist/esm/icons/qr-code.js";
import ShoppingCart from "lucide-react/dist/esm/icons/shopping-cart.js";
import ReceiptText from "lucide-react/dist/esm/icons/receipt-text.js";
import Headphones from "lucide-react/dist/esm/icons/headphones.js";
import LogOut from "lucide-react/dist/esm/icons/log-out.js";
import { FaApple } from "react-icons/fa6";
import { SocialIcon } from "../../components/social/SocialIcon";
import { socialIconAssets } from "../../components/social/socialIconAssets";
import {
  Field,
  FileInput,
  FormSection,
  SelectInput,
  TextInput,
  TextArea,
} from "../../components/manage/FormControls";
import { ManageShell } from "../../components/manage/ManageShell";
import { MediaDropZone } from '../../components/manage/MediaDropZone'
import { DashboardHeaderTools } from "../../components/manage/DashboardHeaderTools";
import { Heading, Text } from "../../design-system/typography";
import { apiFetch, apiHref, displayError, jsonBody, queryString } from "../../lib/api";
import { currentOrganizationId, organizationWorkspaceHref, vanityDashboardMatch } from "../../lib/organizationRoute";
import { schoolWorkspaceNav } from "../school/schoolWorkspaceNav";
import { HospitalityOverview } from "./HospitalityOverview";
import type { HospitalityOverviewData } from "./HospitalityOverview";
import { HospitalityBusinessProfile } from "./HospitalityBusinessProfile";
import { HospitalityMenuManagement } from "./HospitalityMenuManagement";
import { HospitalityFeedback } from "./HospitalityFeedback";
import { HospitalityStaffCards } from "./HospitalityStaffCards";
import { HospitalityAnalytics } from "./HospitalityAnalytics";
import { HospitalityRewardsProgram } from "./HospitalityRewardsProgram";
import { HospitalityRewardsMembers } from "./HospitalityRewardsMembers";
import { HospitalityActivityNotifications } from "./HospitalityActivityNotifications";
import { HospitalityOrders } from "./HospitalityOrders";
import { HospitalityBills } from "./HospitalityBills";
import { HospitalityInventory } from "./HospitalityInventory";

const workspaceStyleHospitalityMobileMoreBackdrop = "[display:none] [@media_(max-width:960px)]:[position:fixed] [@media_(max-width:960px)]:[z-index:46] [@media_(max-width:960px)]:[inset:0] [@media_(max-width:960px)]:[display:block] [@media_(max-width:960px)]:[border:0] [@media_(max-width:960px)]:[background:rgba(15,23,42,.35)]"
const workspaceStyleHospitalityMobileNav = "[display:none] [@media_(max-width:960px)]:[position:fixed] [@media_(max-width:960px)]:[z-index:45] [@media_(max-width:960px)]:[right:0] [@media_(max-width:960px)]:[bottom:0] [@media_(max-width:960px)]:[left:0] [@media_(max-width:960px)]:[display:grid] [@media_(max-width:960px)]:[grid-template-columns:repeat(2,minmax(0,1fr))_66px_repeat(2,minmax(0,1fr))] [@media_(max-width:960px)]:[min-height:68px] [@media_(max-width:960px)]:[align-items:end] [@media_(max-width:960px)]:[border-top:1px_solid_#e2e8f0] [@media_(max-width:960px)]:[background:rgba(255,255,255,.97)] [@media_(max-width:960px)]:[padding:7px_max(8px,env(safe-area-inset-right))_calc(7px_+_env(safe-area-inset-bottom))_max(8px,env(safe-area-inset-left))] [@media_(max-width:960px)]:[box-shadow:0_-8px_24px_rgba(15,23,42,.08)] [@media_(max-width:960px)]:[backdrop-filter:blur(12px)] [@media_(max-width:960px)]:[&>a:not(.hospitality-mobile-scan)]:[display:grid] [@media_(max-width:960px)]:[&>a:not(.hospitality-mobile-scan)]:[min-height:50px] [@media_(max-width:960px)]:[&>a:not(.hospitality-mobile-scan)]:[place-items:center] [@media_(max-width:960px)]:[&>a:not(.hospitality-mobile-scan)]:[align-content:center] [@media_(max-width:960px)]:[&>a:not(.hospitality-mobile-scan)]:[gap:3px] [@media_(max-width:960px)]:[&>a:not(.hospitality-mobile-scan)]:[border:0] [@media_(max-width:960px)]:[&>a:not(.hospitality-mobile-scan)]:[background:transparent] [@media_(max-width:960px)]:[&>a:not(.hospitality-mobile-scan)]:[color:#64748b] [@media_(max-width:960px)]:[&>a:not(.hospitality-mobile-scan)]:[font:600_10px/1.1_inherit] [@media_(max-width:960px)]:[&>a:not(.hospitality-mobile-scan)]:[text-decoration:none] [@media_(max-width:960px)]:[&>button]:[display:grid] [@media_(max-width:960px)]:[&>button]:[min-height:50px] [@media_(max-width:960px)]:[&>button]:[place-items:center] [@media_(max-width:960px)]:[&>button]:[align-content:center] [@media_(max-width:960px)]:[&>button]:[gap:3px] [@media_(max-width:960px)]:[&>button]:[border:0] [@media_(max-width:960px)]:[&>button]:[background:transparent] [@media_(max-width:960px)]:[&>button]:[color:#64748b] [@media_(max-width:960px)]:[&>button]:[font:600_10px/1.1_inherit] [@media_(max-width:960px)]:[&>button]:[text-decoration:none] [@media_(max-width:960px)]:[&>a.is-active]:[color:#2563eb] [@media_(max-width:960px)]:[&>button.is-active]:[color:#2563eb] [@media_(max-width:960px)]:[&>a_svg]:[stroke-width:2] [@media_(max-width:960px)]:[&>button_svg]:[stroke-width:2] [@media_(max-width:520px)]:[grid-template-columns:repeat(2,minmax(0,1fr))_58px_repeat(2,minmax(0,1fr))] [@media_(max-width:520px)]:[min-height:66px]"
const workspaceStyleHospitalityMobileScan = "[@media_(max-width:960px)]:[display:grid] [@media_(max-width:960px)]:[align-self:start] [@media_(max-width:960px)]:[justify-items:center] [@media_(max-width:960px)]:[gap:3px] [@media_(max-width:960px)]:[margin-top:-30px] [@media_(max-width:960px)]:[color:#2563eb] [@media_(max-width:960px)]:[text-decoration:none] [@media_(max-width:960px)]:[font:700_10px/1.1_inherit] [@media_(max-width:960px)]:[&>span]:[display:grid] [@media_(max-width:960px)]:[&>span]:[width:58px] [@media_(max-width:960px)]:[&>span]:[height:58px] [@media_(max-width:960px)]:[&>span]:[place-items:center] [@media_(max-width:960px)]:[&>span]:[border:4px_solid_#f8fafc] [@media_(max-width:960px)]:[&>span]:[border-radius:50%] [@media_(max-width:960px)]:[&>span]:[background:#2563eb] [@media_(max-width:960px)]:[&>span]:[color:#fff] [@media_(max-width:960px)]:[&>span]:[box-shadow:0_7px_18px_rgba(37,99,235,.3)] [@media_(max-width:960px)]:[&_small]:[font:700_10px/1.1_inherit] [@media_(max-width:520px)]:[&>span]:[width:54px] [@media_(max-width:520px)]:[&>span]:[height:54px]"
const workspaceStyleHospitalityMobileMoreSheet = "[display:none] [@media_(max-width:960px)]:[position:fixed] [@media_(max-width:960px)]:[z-index:47] [@media_(max-width:960px)]:[right:0] [@media_(max-width:960px)]:[bottom:calc(68px_+_env(safe-area-inset-bottom))] [@media_(max-width:960px)]:[left:0] [@media_(max-width:960px)]:[display:block] [@media_(max-width:960px)]:[overflow:hidden] [@media_(max-width:960px)]:[border-radius:18px_18px_0_0] [@media_(max-width:960px)]:[background:#fff] [@media_(max-width:960px)]:[box-shadow:0_-18px_48px_rgba(15,23,42,.2)] [@media_(max-width:960px)]:[&_header]:[display:flex] [@media_(max-width:960px)]:[&_header]:[align-items:center] [@media_(max-width:960px)]:[&_header]:[justify-content:space-between] [@media_(max-width:960px)]:[&_header]:[border-bottom:1px_solid_#e6edf5] [@media_(max-width:960px)]:[&_header]:[padding:15px_18px] [@media_(max-width:960px)]:[&_header_strong]:[font-size:15px] [@media_(max-width:960px)]:[&_header_strong]:[color:#0f172a] [@media_(max-width:960px)]:[&_header_button]:[display:grid] [@media_(max-width:960px)]:[&_header_button]:[width:44px] [@media_(max-width:960px)]:[&_header_button]:[height:44px] [@media_(max-width:960px)]:[&_header_button]:[place-items:center] [@media_(max-width:960px)]:[&_header_button]:[border:1px_solid_#dbe4ee] [@media_(max-width:960px)]:[&_header_button]:[border-radius:10px] [@media_(max-width:960px)]:[&_header_button]:[background:#fff] [@media_(max-width:960px)]:[&_header_button]:[color:#334155] [@media_(max-width:960px)]:[&>div]:[display:grid] [@media_(max-width:960px)]:[&>div]:[grid-template-columns:1fr_1fr] [@media_(max-width:960px)]:[&>div]:[padding:8px] [@media_(max-width:960px)]:[&_:is(a,.hospitality-mobile-more-action)]:[display:flex] [@media_(max-width:960px)]:[&_:is(a,.hospitality-mobile-more-action)]:[min-height:48px] [@media_(max-width:960px)]:[&_:is(a,.hospitality-mobile-more-action)]:[align-items:center] [@media_(max-width:960px)]:[&_:is(a,.hospitality-mobile-more-action)]:[gap:9px] [@media_(max-width:960px)]:[&_:is(a,.hospitality-mobile-more-action)]:[border:0] [@media_(max-width:960px)]:[&_:is(a,.hospitality-mobile-more-action)]:[border-radius:9px] [@media_(max-width:960px)]:[&_:is(a,.hospitality-mobile-more-action)]:[background:transparent] [@media_(max-width:960px)]:[&_:is(a,.hospitality-mobile-more-action)]:[padding:12px] [@media_(max-width:960px)]:[&_:is(a,.hospitality-mobile-more-action)]:[color:#334155] [@media_(max-width:960px)]:[&_:is(a,.hospitality-mobile-more-action)]:[font:600_12px/1.2_inherit] [@media_(max-width:960px)]:[&_:is(a,.hospitality-mobile-more-action)]:[text-align:left] [@media_(max-width:960px)]:[&_:is(a,.hospitality-mobile-more-action)]:[text-decoration:none] [@media_(max-width:960px)]:[&_a.is-active]:[background:#eff6ff] [@media_(max-width:960px)]:[&_a.is-active]:[color:#2563eb] [@media_(max-width:960px)]:[&_:is(a,.hospitality-mobile-more-action)_svg:last-child]:[margin-left:auto] [@media_(max-width:960px)]:[&_:is(a,.hospitality-mobile-more-action)_svg:last-child]:[color:#94a3b8] [&_.hospitality-mobile-more-action.is-sign-out]:[color:#b4232d]"
const workspaceStyleHospitalityVisualGrid = "[display:grid] [grid-template-columns:repeat(2,minmax(0,1fr))] [gap:16px] [margin-bottom:16px] [&>article]:[padding:22px] [&_header_h2]:[margin:0] [&_header_h2]:[color:#203f4c] [&_header_h2]:[font-size:17px] [&_header_p]:[margin:5px_0_18px] [&_header_p]:[color:#78909b] [&_header_p]:[font-size:12px] [@media(max-width:900px)]:[grid-template-columns:1fr]"
const workspaceStyleHospitalityDonutLayout = "[display:grid] [grid-template-columns:180px_1fr] [align-items:center] [gap:24px] [@media(max-width:520px)]:[grid-template-columns:1fr] [@media(max-width:520px)]:[justify-items:center]"
const workspaceStyleHospitalityDonut = "[position:relative] [display:grid] [width:170px] [height:170px] [place-items:center] [border-radius:50%] [&::after]:[content:''] [&::after]:[position:absolute] [&::after]:[inset:28px] [&::after]:[border-radius:50%] [&::after]:[background:#fff] [&::after]:[box-shadow:inset_0_0_0_1px_#edf2f4] [&>span]:[position:relative] [&>span]:[z-index:1] [&>span]:[text-align:center] [&_strong]:[display:block] [&_small]:[display:block] [&_strong]:[color:#173f49] [&_strong]:[font-size:28px] [&_small]:[color:#78909b] [&_small]:[font-size:10px]"
const workspaceStyleHospitalityChartLegend = "[display:grid] [gap:9px] [&>div]:[display:grid] [&>div]:[grid-template-columns:10px_1fr_auto] [&>div]:[align-items:center] [&>div]:[gap:8px] [&>div]:[color:#536b76] [&>div]:[font-size:11px] [&_i]:[width:9px] [&_i]:[height:9px] [&_i]:[border-radius:3px] [&_strong]:[color:#244753] [@media(max-width:520px)]:[width:100%]"
const workspaceStyleHospitalityTrendCard = "[&_svg]:[width:100%] [&_svg]:[height:190px] [&_svg]:[overflow:visible] [&_svg]:[border-bottom:1px_solid_#e4ecef]"
const workspaceStyleHospitalityTrendLabels = "[display:flex] [justify-content:space-between] [gap:12px] [margin-top:8px] [color:#82929b] [font-size:10px] [&_strong]:[color:#0f766e]"
const workspaceStyleHospitalityChartEmpty = "[display:grid] [min-height:190px] [place-items:center] [color:#7b8f99] [font-size:12px] [text-align:center]"
const workspaceStyleHospitalityAnalytics = "[display:grid] [gap:16px]"
const workspaceStyleHospitalityAnalyticsGrid = "[display:grid] [grid-template-columns:repeat(3,minmax(0,1fr))] [gap:14px] [&_article]:[display:flex] [&_article]:[min-height:116px] [&_article]:[flex-direction:column] [&_article]:[justify-content:space-between] [&_article]:[padding:20px] [&_article]:[background:linear-gradient(145deg,#fff,#f3faf9)] [&_span]:[color:#687d89] [&_span]:[font-size:12px] [&_span]:[font-weight:700] [&_strong]:[color:#123f4b] [&_strong]:[font-size:32px] [@media(max-width:800px)]:[grid-template-columns:repeat(2,minmax(0,1fr))]"
const workspaceStyleHospitalityAnalyticsColumns = "[display:grid] [grid-template-columns:repeat(2,minmax(0,1fr))] [gap:16px] [&>.manage-card]:[padding:22px] [&_header_h2]:[margin:0] [&_header_h2]:[color:#203f4c] [&_header_h2]:[font-size:17px] [&_header_p]:[margin:5px_0_20px] [&_header_p]:[color:#78909b] [&_header_p]:[font-size:12px] [@media(max-width:800px)]:[grid-template-columns:1fr]"
const workspaceStyleHospitalityDailyChart = "[display:grid] [gap:11px] [&>div]:[display:grid] [&>div]:[grid-template-columns:72px_1fr_34px] [&>div]:[align-items:center] [&>div]:[gap:9px] [&>div]:[font-size:12px] [&_i]:[overflow:hidden] [&_i]:[height:8px] [&_i]:[border-radius:99px] [&_i]:[background:#e6eff2] [&_i_b]:[display:block] [&_i_b]:[height:100%] [&_i_b]:[border-radius:inherit] [&_i_b]:[background:linear-gradient(90deg,#0b7e87,#32b5a4)] [&_strong]:[text-align:right] [&_strong]:[color:#375663]"
const workspaceStyleHospitalityRatingBreakdown = "[display:grid] [gap:11px] [&>div]:[display:grid] [&>div]:[grid-template-columns:72px_1fr_34px] [&>div]:[align-items:center] [&>div]:[gap:9px] [&>div]:[font-size:12px] [&_i]:[overflow:hidden] [&_i]:[height:8px] [&_i]:[border-radius:99px] [&_i]:[background:#e6eff2] [&_i_b]:[display:block] [&_i_b]:[height:100%] [&_i_b]:[border-radius:inherit] [&_i_b]:[background:linear-gradient(90deg,#e6a91e,#f2cd64)] [&_strong]:[text-align:right] [&_strong]:[color:#375663]"
const workspaceStyleHospitalityRanking = "[display:grid] [gap:11px] [&_div]:[display:flex] [&_div]:[justify-content:space-between] [&_div]:[padding:11px_12px] [&_div]:[border-radius:10px] [&_div]:[background:#f5f9fa] [&_div]:[color:#4b6470] [&_strong]:[color:#0a7881]"
const workspaceStyleHospitalityMenuManager = "[display:grid] [grid-template-columns:230px_minmax(0,1fr)] [gap:12px] [min-height:calc(100vh_-_108px)] [transition:margin-right_.2s_ease] [&.is-drawer-open]:[margin-right:378px] [@media(max-width:1250px)]:[&.is-drawer-open]:[margin-right:0] [@media(max-width:850px)]:[grid-template-columns:1fr]"
const workspaceStyleHospitalityMenuRail = "[overflow:hidden] [border:1px_solid_#dfe6ee] [border-radius:9px] [background:#fff] [align-self:stretch] [padding:10px] [&>button]:[display:flex] [&>button]:[width:100%] [&>button]:[min-height:43px] [&>button]:[align-items:center] [&>button]:[gap:9px] [&>button]:[border:0] [&>button]:[border-bottom:1px_solid_#edf1f5] [&>button]:[background:#fff] [&>button]:[padding:9px_10px] [&>button]:[color:#233550] [&>button]:[text-align:left] [&>button]:[cursor:pointer] [&>button_strong]:[min-width:0] [&>button_strong]:[flex:1] [&>button_strong]:[font-size:11px] [&>button>span]:[display:grid] [&>button>span]:[min-width:27px] [&>button>span]:[height:27px] [&>button>span]:[place-items:center] [&>button>span]:[border-radius:50%] [&>button>span]:[background:#f0f4f7] [&>button>span]:[color:#31445c] [&>button>span]:[font-size:10px] [&>button>span]:[font-weight:750] [&>button.is-active]:[border-bottom-color:transparent] [&>button.is-active]:[border-radius:7px] [&>button.is-active]:[background:#eaf3ff] [&>button.is-active]:[color:#0b3f78] [&>button.is-active>span]:[background:#d9e9fb] [&>.hospitality-add-category]:[justify-content:center] [&>.hospitality-add-category]:[margin-top:8px] [&>.hospitality-add-category]:[border:1px_solid_#d5dfea] [&>.hospitality-add-category]:[border-radius:7px] [&>.hospitality-add-category]:[font-weight:750] [@media(max-width:850px)]:[align-self:auto]"
const workspaceStyleHospitalityMenuRailHeading = "[display:flex] [align-items:center] [justify-content:space-between] [padding:4px_6px_10px] [&_h2]:[margin:0] [&_h2]:[color:#101f38] [&_h2]:[font-size:15px] [&_h2]:[line-height:1.3] [&>span]:[color:#718096] [&>span]:[font-size:10px]"
const workspaceStyleHospitalityCategoryCreate = "[display:grid] [gap:8px] [margin-top:8px] [padding:9px] [border:1px_solid_#dce5ed] [border-radius:8px] [background:#f8fafc] [&>div]:[display:flex] [&>div]:[justify-content:flex-end] [&>div]:[gap:6px] [&_.manage-button]:[min-height:30px] [&_.manage-button]:[padding:6px_9px]"
const workspaceStyleManageButton = "[.hospitality-feedback>&.is-primary]:[justify-content:center] [.hospitality-feedback>&.is-primary]:[background:#0b4bcb] [.hospitality-feedback>&.is-primary]:[color:#fff]"
const workspaceStyleHospitalityMenuFilters = "[&_button]:[display:flex] [&_button]:[width:100%] [&_button]:[min-height:43px] [&_button]:[align-items:center] [&_button]:[gap:9px] [&_button]:[border:0] [&_button]:[border-bottom:1px_solid_#edf1f5] [&_button]:[background:#fff] [&_button]:[padding:9px_10px] [&_button]:[color:#233550] [&_button]:[text-align:left] [&_button]:[cursor:pointer] [&_button_strong]:[min-width:0] [&_button_strong]:[flex:1] [&_button_strong]:[font-size:11px] [&_button>span]:[display:grid] [&_button>span]:[min-width:27px] [&_button>span]:[height:27px] [&_button>span]:[place-items:center] [&_button>span]:[border-radius:50%] [&_button>span]:[background:#f0f4f7] [&_button>span]:[color:#31445c] [&_button>span]:[font-size:10px] [&_button>span]:[font-weight:750] [&_button.is-active]:[border-bottom-color:transparent] [&_button.is-active]:[border-radius:7px] [&_button.is-active]:[background:#eaf3ff] [&_button.is-active]:[color:#0b3f78] [&_button.is-active>span]:[background:#d9e9fb] [margin-top:20px] [border-top:1px_solid_#e2e8f0] [padding-top:12px] [&_h3]:[margin:0] [&_h3]:[padding:0_6px_8px] [&_h3]:[color:#10223d] [&_h3]:[font-size:12px] [&_button_svg]:[color:#38516f] [@media(max-width:850px)]:[display:grid] [@media(max-width:850px)]:[grid-template-columns:1fr_1fr] [@media(max-width:850px)]:[gap:6px] [@media(max-width:850px)]:[&_h3]:[grid-column:1/-1]"
const workspaceStyleHospitalityMenuTablePanel = "[overflow:hidden] [border:1px_solid_#dfe6ee] [border-radius:9px] [background:#fff] [&_h2]:[margin:0] [&_h2]:[color:#101f38] [&_h2]:[font-size:15px] [&_h2]:[line-height:1.3] [min-width:0] [padding:12px] [&>header]:[display:flex] [&>header]:[align-items:flex-start] [&>header]:[justify-content:space-between] [&>header]:[gap:14px] [&>header]:[padding:3px_6px_14px] [&>header_p]:[margin:4px_0_0] [&>header_p]:[color:#718096] [&>header_p]:[font-size:10px] [&_.manage-button.is-primary]:[background:#123c68] [@media(max-width:520px)]:[padding:9px]"
const workspaceStyleHospitalityMenuToolbar = "[display:grid] [grid-template-columns:minmax(0,1fr)_165px] [gap:8px] [margin-bottom:12px] [&>label]:[display:flex] [&>label]:[min-height:38px] [&>label]:[align-items:center] [&>label]:[gap:8px] [&>label]:[border:1px_solid_#d5dfea] [&>label]:[border-radius:7px] [&>label]:[padding:0_11px] [&>label]:[color:#61738a] [&_input]:[width:100%] [&_input]:[border:0] [&_input]:[background:transparent] [&_input]:[color:#1e293b] [&_input]:[font:inherit] [&_input]:[font-size:11px] [&_input]:[outline:0] [@media(max-width:520px)]:[grid-template-columns:1fr]"
const workspaceStyleHospitalityMenuTable = "[overflow:hidden] [border-top:1px_solid_#e5eaf0]"
const workspaceStyleHospitalityMenuTableHead = "[display:grid] [grid-template-columns:minmax(240px,1fr)_110px_112px_30px] [align-items:center] [gap:10px] [min-height:40px] [background:#f8fafc] [padding:0_10px] [color:#40516a] [font-size:9px] [font-weight:800] [@media(max-width:850px)]:[grid-template-columns:minmax(190px,1fr)_90px_30px] [@media(max-width:850px)]:[&_span:nth-child(3)]:[display:none] [@media(max-width:520px)]:[display:none]"
const workspaceStyleHospitalityMenuRow = "[display:grid] [grid-template-columns:minmax(240px,1fr)_110px_112px_30px] [align-items:center] [gap:10px] [min-height:70px] [border-top:1px_solid_#e7ecf1] [padding:9px_10px] [&>b]:[color:#152945] [&>b]:[font-size:10px] [@media(max-width:850px)]:[grid-template-columns:minmax(190px,1fr)_90px_30px] [@media(max-width:850px)]:[&>.hospitality-availability]:[display:none] [@media(max-width:520px)]:[grid-template-columns:minmax(0,1fr)_auto_28px] [@media(max-width:520px)]:[&>b]:[white-space:nowrap]"
const workspaceStyleHospitalityMenuItemMain = "[display:flex] [min-width:0] [align-items:center] [gap:11px] [&>img]:[width:50px] [&>img]:[height:50px] [&>img]:[flex:none] [&>img]:[border-radius:7px] [&>img]:[object-fit:cover] [&>div]:[min-width:0] [&_strong]:[display:flex] [&_strong]:[min-width:0] [&_strong]:[align-items:center] [&_strong]:[gap:6px] [&_strong]:[color:#10223d] [&_strong]:[font-size:11px] [&_strong_small]:[border-radius:99px] [&_strong_small]:[background:#fff0cb] [&_strong_small]:[padding:4px_7px] [&_strong_small]:[color:#7b5b18] [&_strong_small]:[font-size:8px] [&_strong_small]:[white-space:nowrap] [&>div>span]:[display:block] [&>div>span]:[margin-top:4px] [&>div>span]:[color:#718096] [&>div>span]:[font-size:10px] [@media(max-width:520px)]:[&>img]:[width:42px] [@media(max-width:520px)]:[&>img]:[height:42px] [@media(max-width:520px)]:[&_strong]:[align-items:flex-start] [@media(max-width:520px)]:[&_strong]:[flex-direction:column] [@media(max-width:520px)]:[&_strong_small]:[display:none]"
const workspaceStyleHospitalityMenuRowPlaceholder = "[width:50px] [height:50px] [flex:none] [border-radius:7px] [object-fit:cover] [display:grid] [place-items:center] [background:#edf4f6] [color:#4f6c79] [@media(max-width:520px)]:[width:42px] [@media(max-width:520px)]:[height:42px]"
const workspaceStyleHospitalityAvailability = "[display:inline-flex] [min-height:29px] [align-items:center] [justify-content:center] [gap:6px] [border:0] [border-radius:99px] [background:#e2f7ea] [padding:6px_9px] [color:#18814c] [font-size:9px] [font-weight:800] [cursor:pointer] [&_i]:[width:7px] [&_i]:[height:7px] [&_i]:[border-radius:50%] [&_i]:[background:#22aa66] [&.is-unavailable]:[background:#fde7e9] [&.is-unavailable]:[color:#b83f4a] [&.is-unavailable_i]:[background:#dc4b58]"
const workspaceStyleHospitalityRowMenu = "[display:grid] [width:28px] [height:28px] [place-items:center] [border:0] [border-radius:6px] [background:transparent] [color:#36516e] [cursor:pointer] [&:hover]:[background:#edf3f7]"
const workspaceStyleHospitalityMenuEmpty = "[display:grid] [min-height:240px] [place-items:center] [align-content:center] [gap:7px] [color:#78909e] [text-align:center] [&_strong]:[color:#2a4456] [&_strong]:[font-size:12px] [&_p]:[margin:0] [&_p]:[font-size:10px]"
const workspaceStyleHospitalityDrawerBackdrop = "[position:fixed] [inset:0] [z-index:34] [border:0] [background:rgba(15,23,42,.12)] [cursor:default] [@media(max-width:1250px)]:[background:rgba(15,23,42,.28)]"
const workspaceStyleHospitalityItemDrawer = "[position:fixed] [top:0] [right:0] [bottom:0] [z-index:35] [display:flex] [width:378px] [flex-direction:column] [border-left:1px_solid_#dbe3eb] [background:#fff] [box-shadow:-16px_0_35px_rgba(15,23,42,.12)] [&>header]:[display:flex] [&>header]:[align-items:flex-start] [&>header]:[justify-content:space-between] [&>header]:[padding:19px_20px_16px] [&>header_h2]:[margin:0] [&>header_h2]:[color:#10213a] [&>header_h2]:[font-size:18px] [&>header_p]:[margin:4px_0_0] [&>header_p]:[color:#718096] [&>header_p]:[font-size:10px] [&>header_button]:[display:grid] [&>header_button]:[width:30px] [&>header_button]:[height:30px] [&>header_button]:[place-items:center] [&>header_button]:[border:0] [&>header_button]:[background:transparent] [&>header_button]:[color:#273a54] [&>header_button]:[cursor:pointer] [&>form]:[display:flex] [&>form]:[min-height:0] [&>form]:[flex:1] [&>form]:[flex-direction:column] [&_.form-label]:[font-size:10px] [&_.form-control]:[min-height:40px] [&_footer]:[display:grid] [&_footer]:[grid-template-columns:1fr_1.2fr] [&_footer]:[gap:9px] [&_footer]:[margin-top:auto] [&_footer]:[border-top:1px_solid_#e3e8ee] [&_footer]:[padding:14px_20px] [&_footer]:[background:#fff] [&_footer_.manage-button]:[min-height:40px] [&_footer_.is-primary]:[background:#123c68] [@media(max-width:520px)]:[width:min(100%,390px)]"
const workspaceStyleHospitalityDrawerFields = "[display:grid] [gap:14px] [overflow-y:auto] [padding:10px_20px_20px] [@media(max-width:520px)]:[padding-inline:16px]"
const workspaceStyleHospitalityPhotoUpload = "[display:grid] [min-height:94px] [place-items:center] [align-content:center] [gap:5px] [border:1px_dashed_#cbd8e4] [border-radius:8px] [color:#314e6d] [cursor:pointer] [&_strong]:[font-size:10px] [&_small]:[color:#8492a6] [&_small]:[font-size:8px] [&_input]:[position:absolute] [&_input]:[width:1px] [&_input]:[height:1px] [&_input]:[opacity:0]"
const workspaceStyleHospitalityDrawerToggle = "[display:flex] [align-items:center] [gap:10px] [border-top:1px_solid_#edf1f4] [padding:12px_3px] [color:#233650] [&>span]:[min-width:0] [&>span]:[flex:1] [&_strong]:[display:block] [&_small]:[display:block] [&_strong]:[font-size:10px] [&_small]:[margin-top:3px] [&_small]:[color:#8291a4] [&_small]:[font-size:8px] [&_input]:[position:absolute] [&_input]:[opacity:0] [&_i]:[position:relative] [&_i]:[width:34px] [&_i]:[height:19px] [&_i]:[border-radius:99px] [&_i]:[background:#cbd5e1] [&_i::after]:[content:''] [&_i::after]:[position:absolute] [&_i::after]:[top:2px] [&_i::after]:[left:2px] [&_i::after]:[width:15px] [&_i::after]:[height:15px] [&_i::after]:[border-radius:50%] [&_i::after]:[background:#fff] [&_i::after]:[transition:.15s_ease] [&_input:checked+i]:[background:#123c68] [&_input:checked+i::after]:[transform:translateX(15px)]"
const workspaceStyleHospitalityDrawerCheck = "[display:flex] [align-items:center] [gap:10px] [border-top:1px_solid_#edf1f4] [padding:12px_3px] [color:#233650] [&>span]:[min-width:0] [&>span]:[flex:1] [&_strong]:[display:block] [&_small]:[display:block] [&_strong]:[font-size:10px] [&_small]:[margin-top:3px] [&_small]:[color:#8291a4] [&_small]:[font-size:8px] [&>input]:[width:15px] [&>input]:[height:15px] [&>input]:[accent-color:#123c68]"
const workspaceStyleHospitalityOfferSettings = "[border-top:1px_solid_#edf1f4] [&>button]:[display:flex] [&>button]:[width:100%] [&>button]:[align-items:center] [&>button]:[gap:10px] [&>button]:[border:0] [&>button]:[background:transparent] [&>button]:[padding:14px_3px] [&>button]:[color:#233650] [&>button]:[text-align:left] [&>button]:[cursor:pointer] [&>button>span]:[flex:1] [&>button_strong]:[display:block] [&>button_small]:[display:block] [&>button_strong]:[font-size:10px] [&>button_small]:[margin-top:3px] [&>button_small]:[color:#8291a4] [&>button_small]:[font-size:8px] [&>div]:[display:grid] [&>div]:[gap:11px] [&>div]:[padding:0_3px_10px]"
const workspaceStyleHospitalityProfileGrid = "[display:grid] [grid-template-columns:minmax(0,1.4fr)_minmax(280px,.8fr)] [gap:16px] [@media(max-width:800px)]:[grid-template-columns:1fr]"
const workspaceStyleHospitalityContactSource = "[grid-column:1/-1] [margin:12px_0_18px] [padding:16px] [border:1px_solid_#dfe8ee] [border-radius:12px] [background:#f8fbfc] [&>div_strong]:[display:block] [&>div_span]:[display:block] [&>div_strong]:[color:#203d4a] [&>div_strong]:[font-size:14px] [&>div_span]:[color:#748793] [&>div_span]:[font-size:11px] [&_dl_dt]:[color:#748793] [&_dl_dt]:[font-size:11px] [&_dl]:[display:grid] [&_dl]:[grid-template-columns:repeat(2,minmax(0,1fr))] [&_dl]:[gap:9px_18px] [&_dl]:[margin:14px_0] [&_dl_div]:[min-width:0] [&_dl_dd]:[overflow-wrap:anywhere] [&_dl_dd]:[margin:3px_0_0] [&_dl_dd]:[color:#29414d] [&_dl_dd]:[font-size:12px] [&_dl_dd_a]:[display:inline-flex] [&_dl_dd_a]:[align-items:center] [&_dl_dd_a]:[gap:5px] [&_dl_dd_a]:[color:#0b4bcb] [&_dl_dd_a]:[font-size:11px] [&_dl_dd_a]:[font-weight:700] [&>a]:[display:inline-flex] [&>a]:[align-items:center] [&>a]:[gap:5px] [&>a]:[color:#0b4bcb] [&>a]:[font-size:11px] [&>a]:[font-weight:700] [&>a]:[text-decoration:none] [@media(max-width:650px)]:[&_dl]:[grid-template-columns:1fr]"
const workspaceStyleHospitalityCheckRow = "[display:flex] [align-items:center] [gap:8px] [color:#526674] [font-size:14px] [margin:4px_0_18px]"
const workspaceStyleHospitalityProfileSaved = "[align-self:center] [color:#15803d] [font-size:12px] [font-weight:700]"
const workspaceStyleHospitalityLinkForm = "[display:grid] [gap:9px]"
const workspaceStyleHospitalityLinksAdmin = "[display:grid] [gap:8px] [margin-top:16px] [&_div]:[display:grid] [&_div]:[gap:3px] [&_div]:[padding:10px_12px] [&_div]:[border-radius:10px] [&_div]:[background:#f6f9fb] [&_span]:[overflow:hidden] [&_span]:[color:#718392] [&_span]:[font-size:12px] [&_span]:[text-overflow:ellipsis] [&_span]:[white-space:nowrap] [&>div]:[position:relative] [&_.hospitality-link-actions]:[display:flex] [&_.hospitality-link-actions]:[gap:8px] [&_.hospitality-link-actions]:[white-space:normal]"
const workspaceStyleHospitalityLinkActions = "[&_button]:[display:inline-flex] [&_button]:[align-items:center] [&_button]:[gap:4px] [&_button]:[border:0] [&_button]:[background:transparent] [&_button]:[padding:3px_0] [&_button]:[color:#426177] [&_button]:[font:inherit] [&_button]:[font-size:11px] [&_button]:[cursor:pointer] [&_button:last-child]:[color:#a43b43]"
const workspaceStyleHospitalityMenuAdmin = "[display:grid] [gap:16px] [grid-template-columns:300px_minmax(0,1fr)] [align-items:start] [&>section.manage-card:first-child]:[grid-row:1/span_2] [&>section.manage-card:first-child]:[border:0] [&>section.manage-card:first-child]:[background:transparent] [&>section.manage-card:first-child>.form-section]:[position:sticky] [&>section.manage-card:first-child>.form-section]:[top:90px] [&>.form-section]:[grid-column:2] [&>.hospitality-item-grid]:[grid-column:2] [&_.form-section-body>.form-grid>.manage-button]:[justify-self:start] [&_.form-section-body>.form-grid>.manage-button]:[min-width:150px] [&_.form-file]:[min-height:72px] [&_.hospitality-checks]:[padding:10px_12px] [&_.hospitality-checks]:[border-radius:8px] [&_.hospitality-checks]:[background:#f7fafb] [@media(max-width:900px)]:[grid-template-columns:1fr] [@media(max-width:900px)]:[&>section.manage-card:first-child]:[grid-row:auto] [@media(max-width:900px)]:[&>section.manage-card:first-child>.form-section]:[position:static] [@media(max-width:900px)]:[&>.form-section]:[grid-column:1] [@media(max-width:900px)]:[&>.hospitality-item-grid]:[grid-column:1]"
const workspaceStyleHospitalityInlineForm = "[display:grid] [gap:8px] [&_input]:[flex:1] [grid-template-columns:1fr] [&_.manage-button]:[width:100%]"
const workspaceStyleHospitalityCategoryList = "[display:grid] [gap:8px] [margin-top:12px] [max-height:420px] [overflow-y:auto]"
const workspaceStyleHospitalityCategory = "[display:flex] [justify-content:space-between] [padding:11px] [border:1px_solid_#e2e8f0] [border-radius:8px] [&_small]:[color:#41616c] [align-items:center] [border-color:#dbe5eb] [background:#f8fbfc] [&_strong]:[font-size:11px] [&_small]:[padding:3px_7px] [&_small]:[border-radius:99px] [&_small]:[background:#e7f2f4]"
const workspaceStyleHospitalityCategoryPicker = "[display:flex] [flex-wrap:wrap] [gap:8px] [margin-bottom:10px] [&_button]:[border:1px_solid_#cbdce4] [&_button]:[border-radius:99px] [&_button]:[background:#fff] [&_button]:[padding:8px_13px] [&_button]:[color:#46616e] [&_button]:[font-weight:700] [&_button]:[cursor:pointer] [&_button.is-selected]:[border-color:#118a91] [&_button.is-selected]:[background:#e4f7f5] [&_button.is-selected]:[color:#075c65] [&_button.is-selected]:[box-shadow:0_0_0_3px_#118a9118] [padding:10px] [border:1px_solid_#d8e5ea] [border-radius:8px] [background:#f7fafb]"
const workspaceStyleHospitalityChecks = "[&_label]:[display:flex] [&_label]:[align-items:center] [&_label]:[gap:8px] [&_label]:[color:#526674] [&_label]:[font-size:14px] [display:flex] [gap:18px] [grid-column:1/-1] [@media(max-width:800px)]:[flex-direction:column]"
const workspaceStyleHospitalityItemGrid = "[display:grid] [grid-template-columns:repeat(auto-fill,minmax(250px,1fr))] [gap:14px]"
const workspaceStyleHospitalityItemCard = "[display:grid] [grid-template-columns:84px_1fr] [gap:13px] [overflow:hidden] [border:1px_solid_#dfe9ee] [border-radius:15px] [background:#fff] [box-shadow:0_5px_14px_#123b4a0b] [&>div]:[position:relative] [&>div]:[min-height:100px] [&_img]:[width:100%] [&_img]:[height:100%] [&_img]:[min-height:100px] [&_img]:[object-fit:cover] [&>div_span]:[position:absolute] [&>div_span]:[bottom:6px] [&>div_span]:[left:6px] [&>div_span]:[padding:3px_6px] [&>div_span]:[border-radius:5px] [&>div_span]:[background:#ffffffdd] [&>div_span]:[color:#365766] [&>div_span]:[font-size:10px] [&>div_span]:[font-weight:800] [&_section]:[padding:14px_12px_14px_0] [&_section_strong]:[display:block] [&_section_b]:[display:block] [&_section_b]:[margin-top:5px] [&_section_b]:[color:#0c7884] [&_section_p]:[margin:6px_0] [&_section_p]:[color:#718392] [&_section_p]:[font-size:12px] [&_section_small]:[color:#946a00] [&_section_small]:[font-weight:800] [&_section_small]:[font-size:11px]"
const workspaceStyleHospitalityItemPlaceholder = "[width:100%] [height:100%] [min-height:100px] [object-fit:cover] [display:grid] [place-items:center] [background:linear-gradient(145deg,#dff3f0,#eef5f7)] [color:#118a91]"
const workspaceStyleHospitalityFeedbackAdmin = "[display:grid] [gap:12px]"
const workspaceStyleHospitalityFeedbackSummary = "[display:flex] [align-items:baseline] [gap:10px] [padding:22px] [border-radius:16px] [background:#fff7dc] [border:1px_solid_#f3df9c] [color:#755d1a] [&_strong]:[font-size:34px] [&_strong]:[color:#a77500]"
const workspaceStyleHospitalityFeedbackCard = "[display:grid] [grid-template-columns:1fr_1.7fr_135px] [align-items:center] [gap:18px] [padding:18px_20px] [border:1px_solid_#e0e9ee] [border-radius:15px] [background:#fff] [&_strong]:[color:#d09100] [&_strong]:[letter-spacing:1px] [&_small]:[display:block] [&_small]:[margin-top:5px] [&_small]:[color:#8493a0] [&_small]:[font-size:11px] [&_p]:[margin:0] [&_p]:[color:#465d6b] [@media(max-width:800px)]:[grid-template-columns:1fr]"
const workspaceStyleMutedStars = "[color:#dbe3e8] [letter-spacing:1px]"
const workspaceStyleHospitalityEmpty = "[text-align:center] [padding:46px_20px] [color:#68808c] [&_svg]:[color:#118a91] [&_h3]:[margin:10px_0_4px] [&_h3]:[color:#274654] [&_p]:[margin:0]"
const workspaceStyleHospitalityPublicState = "[min-height:100vh] [display:grid] [place-items:center]"

export type Venue = {
  organization: { id: number; name: string; slogan?: string };
  venue: {
    publicIdentifier: string;
    type: string;
    description: string;
    logo: string;
    coverImage: string;
    primaryColor: string;
    secondaryColor: string;
    phone: string;
    whatsapp: string;
    email: string;
    website: string;
    address: string;
    mapUrl: string;
    googleReviewUrl: string;
    reservationUrl: string;
    openingHours: string;
    openingSchedule: Record<string, { closed: boolean; intervals: Array<{ start: string; end: string }> }>;
    whatsappSameAsPhone: boolean;
  };
  categories: Category[];
  links: Link[];
  rating: { average: number; count: number };
  feedbackEnabled: boolean;
  loyalty?: { enabled: boolean; programName: string; programType: 'rewards' | 'points' | 'stamps'; stampGoal: number; pointsToReward: number; pointsPerCurrency: string };
  ordering?: { enabled: boolean };
  sourceConflicts?: string[];
};
type Category = {
  id?: number;
  name: string;
  slug: string;
  display_order?: number;
  is_active?: boolean;
  items?: Item[];
};
type Item = {
  id?: number;
  category_id?: number;
  name: string;
  description: string;
  price: string;
  original_price?: string;
  originalPrice?: string;
  offer_label?: string;
  dietary_info?: string;
  is_vegetarian?: boolean;
  is_available?: boolean;
  isAvailable?: boolean;
  is_published?: boolean;
  is_today_special?: boolean;
  is_offer?: boolean;
  isTodaySpecial?: boolean;
  isOffer?: boolean;
  offerLabel?: string;
  image?: string;
  display_order?: number;
  priceVariants?: Array<{ label: string; price: string }>;
  addOns?: Array<{ name: string; price: string }>;
  spiceLevels?: string[];
};
type PublicTableOrder = {
  publicIdentifier: string;
  number: number;
  status: string;
  createdAt: string;
};

const publicTableOrderStatus: Record<string, { label: string; detail: string }> = {
  new: { label: "Awaiting confirmation", detail: "Your caf� team is checking your order." },
  accepted: { label: "Confirmed", detail: "Your order has been received by the kitchen." },
  preparing: { label: "Preparing", detail: "Your food is being prepared." },
  ready: { label: "Ready to serve", detail: "Your order is ready and will be brought to your table." },
  completed: { label: "Served", detail: "Enjoy your meal." },
  cancelled: { label: "Cancelled", detail: "Please ask a waiter if you need help with this order." },
  expired: { label: "Expired", detail: "Please ask a waiter if you would still like this order." },
};

type CafeFeedbackDraft = {
  rating: number;
  comment: string;
  shareContact: boolean;
  contactName: string;
  contactEmail: string;
  contactPhone: string;
  company_website: string;
  source: string;
};

type LoyaltyMembership = {
  memberId: string;
  name?: string;
  stampCount: number;
  stampGoal: number;
  rewardsRedeemed: number;
  isActive: boolean;
  rewardBalance?: string;
};

const newCafeFeedbackDraft = (source: string): CafeFeedbackDraft => ({
  rating: 0, comment: "", shareContact: false, contactName: "", contactEmail: "", contactPhone: "", company_website: "", source,
});

type PublicCafeUIState = {
  activeTab: "home" | "menu";
  feedback: CafeFeedbackDraft;
  selectedCategory: string | null;
  menuSearch: string;
  shareMessage: string;
  sendingFeedback: boolean;
  feedbackMessage: string;
  selectedMenuItem: Item | null;
  loyaltySheet: "closed" | "join" | "card";
  loyaltyPhone: string;
  loyaltyName: string;
  joiningLoyalty: boolean;
  loyaltyMessage: string;
  loyaltyMembership: LoyaltyMembership | null;
  reset: (source: string, activeTab: "home" | "menu") => void;
  setActiveTab: (activeTab: "home" | "menu") => void;
  setFeedback: (feedback: CafeFeedbackDraft) => void;
  setSelectedCategory: (selectedCategory: string | null) => void;
  setMenuSearch: (menuSearch: string) => void;
  setShareMessage: (shareMessage: string) => void;
  setSendingFeedback: (sendingFeedback: boolean) => void;
  setFeedbackMessage: (feedbackMessage: string) => void;
  setSelectedMenuItem: (selectedMenuItem: Item | null) => void;
  setLoyaltySheet: (loyaltySheet: "closed" | "join" | "card") => void;
  setLoyaltyPhone: (loyaltyPhone: string) => void;
  setLoyaltyName: (loyaltyName: string) => void;
  setJoiningLoyalty: (joiningLoyalty: boolean) => void;
  setLoyaltyMessage: (loyaltyMessage: string) => void;
  setLoyaltyMembership: (loyaltyMembership: LoyaltyMembership | null) => void;
};

const usePublicCafeUIStore = create<PublicCafeUIState>((set) => ({
  activeTab: "home",
  feedback: newCafeFeedbackDraft("public_profile"),
  selectedCategory: null,
  menuSearch: "",
  shareMessage: "",
  sendingFeedback: false,
  feedbackMessage: "",
  selectedMenuItem: null,
  loyaltySheet: "closed",
  loyaltyPhone: "",
  loyaltyName: "",
  joiningLoyalty: false,
  loyaltyMessage: "",
  loyaltyMembership: null,
  reset: (source, activeTab) => set({ activeTab, feedback: newCafeFeedbackDraft(source), selectedCategory: null, menuSearch: "", shareMessage: "", sendingFeedback: false, feedbackMessage: "", selectedMenuItem: null, loyaltySheet: "closed", loyaltyPhone: "", loyaltyName: "", joiningLoyalty: false, loyaltyMessage: "", loyaltyMembership: null }),
  setActiveTab: (activeTab) => set({ activeTab }),
  setFeedback: (feedback) => set({ feedback }),
  setSelectedCategory: (selectedCategory) => set({ selectedCategory }),
  setMenuSearch: (menuSearch) => set({ menuSearch }),
  setShareMessage: (shareMessage) => set({ shareMessage }),
  setSendingFeedback: (sendingFeedback) => set({ sendingFeedback }),
  setFeedbackMessage: (feedbackMessage) => set({ feedbackMessage }),
  setSelectedMenuItem: (selectedMenuItem) => set({ selectedMenuItem }),
  setLoyaltySheet: (loyaltySheet) => set({ loyaltySheet }),
  setLoyaltyPhone: (loyaltyPhone) => set({ loyaltyPhone }),
  setLoyaltyName: (loyaltyName) => set({ loyaltyName }),
  setJoiningLoyalty: (joiningLoyalty) => set({ joiningLoyalty }),
  setLoyaltyMessage: (loyaltyMessage) => set({ loyaltyMessage }),
  setLoyaltyMembership: (loyaltyMembership) => set({ loyaltyMembership }),
}));
type Link = { id: number; link_type: string; label: string; value: string; icon?: string; display_order?: number; is_active?: boolean; legacy?: boolean };
type OrganizationContact = { address: string; phone: string; email: string; website: string; mapUrl: string };
type Feedback = {
  id: number;
  rating: number;
  comment: string;
  status: string;
  created_at: string;
};
type DraftItem = {
  category_id: string;
  name: string;
  description: string;
  price: string;
  original_price: string;
  offer_label: string;
  is_offer: boolean;
  is_today_special: boolean;
  is_available: boolean;
  image: File | null;
};

const itemIsOffer = (item: Item) => Boolean(item.is_offer || item.isOffer);
const itemIsTodaySpecial = (item: Item) => Boolean(item.is_today_special || item.isTodaySpecial);
const itemOfferLabel = (item: Item) => item.offer_label || item.offerLabel || "Offer";
const itemOriginalPrice = (item: Item) => item.original_price || item.originalPrice || "";
const itemHasReducedPrice = (item: Item) => {
  const original = Number(itemOriginalPrice(item));
  const current = Number(item.price);
  return itemIsOffer(item) && Number.isFinite(original) && Number.isFinite(current) && original > current;
};
type LegacyAnalytics = {
  totals: Record<string, number>;
  feedback: { count: number; average: number; ratingBreakdown: Record<string, number> };
  daily: Array<{ date: string; count: number }>;
  socialClicks: Array<{ target: string; count: number }>;
  menuItems: Array<{ target: string; count: number }>;
};
type HospitalityShell = {
  isSuperAdmin: boolean;
  role: string;
  capabilities: string[];
  currentSchool: {
    id: number;
    name: string;
    logo: string;
    organizationType: string;
    themePrimary: string;
  } | null;
  schools: Array<{ id: number; name: string }>;
  user: { displayName: string };
};
type HospitalityAdminSection = "overview" | "profile" | "menu" | "feedback" | "staff" | "loyalty" | "members" | "orders" | "bills" | "inventory" | "analytics";

function organizationId() {
  return currentOrganizationId();
}

function hospitalityAdminSection(): HospitalityAdminSection {
  const section = vanityDashboardMatch()?.[2] || new URLSearchParams(window.location.search).get("tab");
  return section === "profile" || section === "menu" || section === "feedback" || section === "staff" || section === "loyalty" || section === "members" || section === "orders" || section === "bills" || section === "inventory" || section === "analytics"
    ? section
    : "overview";
}

const hospitalitySectionDetails: Record<
  HospitalityAdminSection,
  { title: string; subtitle?: string }
> = {
  overview: { title: "Overview" },
  profile: { title: "Profile" },
  menu: { title: "Menu" },
  feedback: { title: "Feedback" },
  staff: { title: "Employees" },
  loyalty: { title: "Rewards program" },
  members: { title: "Loyalty members" },
  orders: { title: "Ordering" },
  bills: { title: "Bills" },
  inventory: { title: "Inventory" },
  analytics: { title: "Analytics" },
};

function VenueShell({
  shell,
  publicIdentifier,
  section,
  children,
}: {
  shell: HospitalityShell;
  publicIdentifier: string;
  section: HospitalityAdminSection;
  children: ReactNode;
}) {
  const school = shell.currentSchool;
  const details = hospitalitySectionDetails[section];
  const baseNavigation = schoolWorkspaceNav(school?.id, shell.isSuperAdmin, "hospitality", shell.capabilities);
  // Navigation is driven by the effective capability list so all-rounder staff
  // see every extra workspace area assigned to them in Settings.
  const navigation = baseNavigation;
  const [moreOpen, setMoreOpen] = useState(false);
  const [isSigningOut, setIsSigningOut] = useState(false);
  const { darkTheme, toggleTheme } = useTheme()
  async function signOut() {
    if (isSigningOut) return;
    setIsSigningOut(true);
    try {
      const response = await apiFetch<{ redirectPath?: string }>("/api/session/logout/", { method: "POST" });
      window.location.assign(response.redirectPath || "/login/");
    } catch {
      window.location.assign("/logout/");
    }
  }
  return (
    <ManageShell
      brand={school?.name || "Hospitality"}
      logo={school?.logo}
      className={`manage-app--hospitality ${darkTheme ? "manage-app--hospitality-theme-dark" : "manage-app--hospitality-theme-light"}`}
      nav={navigation}
      title={details.title}
      subtitle={details.subtitle}
      userName={shell.user.displayName}
      userAvatar={school?.logo}
      userRole=""
      accent="#2563eb"
      showNotifications={false}
      schoolOptions={shell.schools.length > 1 ? shell.schools : undefined}
      selectedSchool={school?.id ?? null}
      workspaceSelectorLabel="Organization workspace"
      onSchoolChange={(schoolId) => {
        window.location.href = organizationWorkspaceHref(schoolId);
      }}
      actions={
        <>
          {school?.id ? <HospitalityActivityNotifications organizationId={school.id} /> : null}
          {school?.id ? <DashboardHeaderTools nav={navigation} organizationId={school.id} enableSupport canRaiseSupport={!shell.isSuperAdmin} /> : null}
          <button type="button" className="manage-icon-button hospitality-theme-toggle border-(--manage-line)! bg-(--manage-surface)! text-(--manage-ink)! [[class*=hospitality-theme-dark]_&]:bg-(--manage-selected)! [[class*=hospitality-theme-dark]_&]:text-amber-300! inline-grid size-8 place-items-center rounded-md border border-(--manage-line) bg-(--manage-surface) text-(--manage-ink) cursor-pointer hover:border-(--t2c-theme-border-strong) hover:bg-(--manage-selected) hover:text-primary" onClick={toggleTheme} aria-label={darkTheme ? "Use light theme" : "Use dark theme"} title={darkTheme ? "Use light theme" : "Use dark theme"}>
            {darkTheme ? <Sun size={16} /> : <Moon size={16} />}
          </button>
          <a
            className="manage-icon-button hospitality-preview-action inline-grid size-8 place-items-center rounded-md border border-(--manage-line) bg-(--manage-surface) text-(--manage-ink) cursor-pointer hover:border-(--t2c-theme-border-strong) hover:bg-(--manage-selected) hover:text-primary"
            href={`/venue/${publicIdentifier}/?preview=dashboard`}
            target="_blank"
            rel="noreferrer"
            aria-label="Preview profile"
            title="Preview profile"
          >
            <Eye size={16} />
          </a>
        </>
      }
    >
      {children}
      {school?.id ? <HospitalityMobileNav organizationId={school.id} section={section} navigation={navigation} moreOpen={moreOpen} onMoreOpenChange={setMoreOpen} darkTheme={darkTheme} onToggleTheme={toggleTheme} onSignOut={() => void signOut()} isSigningOut={isSigningOut} /> : null}
    </ManageShell>
  );
}

function HospitalityMobileNav({ organizationId, section, navigation, moreOpen, onMoreOpenChange, darkTheme, onToggleTheme, onSignOut, isSigningOut }: {
  organizationId: number;
  section: HospitalityAdminSection;
  navigation: ReturnType<typeof schoolWorkspaceNav>;
  moreOpen: boolean;
  onMoreOpenChange: (open: boolean) => void;
  darkTheme: boolean;
  onToggleTheme: () => void;
  onSignOut: () => void;
  isSigningOut: boolean;
}) {
  const primary = [
    { label: 'Bills', section: 'bills' as const, icon: ReceiptText, href: organizationWorkspaceHref(organizationId, 'bills') },
    { label: 'Menu', section: 'menu' as const, icon: Utensils, href: organizationWorkspaceHref(organizationId, 'menu') },
    { label: 'Ordering', section: 'orders' as const, icon: ShoppingCart, href: organizationWorkspaceHref(organizationId, 'orders') },
  ];
  const moreItems = navigation.filter((item) => !['Bills', 'Menu', 'Ordering'].includes(item.label));
  const moreIsActive = moreItems.some((item) => item.active);
  return <>
    {moreOpen ? <button className={`hospitality-mobile-more-backdrop ${workspaceStyleHospitalityMobileMoreBackdrop}`} type="button" aria-label="Close more navigation" onClick={() => onMoreOpenChange(false)} /> : null}
    <nav className={`hospitality-mobile-nav ${workspaceStyleHospitalityMobileNav}`} aria-label="Mobile workspace navigation">
      {primary.slice(0, 2).map((item) => {
        const Icon = item.icon;
        return <a key={item.section} className={section === item.section ? 'is-active' : ''} href={item.href}><Icon size={20} /><span>{item.label}</span></a>;
      })}
      <a className={`hospitality-mobile-scan ${workspaceStyleHospitalityMobileScan}`} href={organizationWorkspaceHref(organizationId, 'members', 'scan=1')} aria-label="Scan member QR"><span><QrCode size={23} /></span><small>Scan</small></a>
      {primary.slice(2).map((item) => {
        const Icon = item.icon;
        return <a key={item.section} className={section === item.section ? 'is-active' : ''} href={item.href}><Icon size={20} /><span>{item.label}</span></a>;
      })}
      <button className={moreIsActive ? 'is-active' : ''} type="button" aria-label="More navigation options" aria-expanded={moreOpen} onClick={() => onMoreOpenChange(!moreOpen)}><MoreHorizontal size={21} /><span>More</span></button>
    </nav>
    {moreOpen ? <section className={`hospitality-mobile-more-sheet ${workspaceStyleHospitalityMobileMoreSheet}`} role="dialog" aria-modal="true" aria-label="More workspace sections"><header><strong>More</strong><button type="button" onClick={() => onMoreOpenChange(false)} aria-label="Close more navigation"><X size={18} /></button></header><div>{moreItems.map((item) => { const Icon = item.icon; return <a key={item.href} className={item.active ? 'is-active' : ''} href={item.href} onClick={() => onMoreOpenChange(false)}><Icon size={19} /><span>{item.label}</span><ChevronRight size={17} /></a> })}<a href={organizationWorkspaceHref(organizationId, 'support')} onClick={() => onMoreOpenChange(false)}><Headphones size={19} /><span>Support</span><ChevronRight size={17} /></a><button className="hospitality-mobile-more-action" type="button" onClick={onToggleTheme}>{darkTheme ? <Sun size={19} /> : <Moon size={19} />}<span>{darkTheme ? 'Light theme' : 'Dark theme'}</span><ChevronRight size={17} /></button><button className="hospitality-mobile-more-action is-sign-out" type="button" onClick={onSignOut} disabled={isSigningOut}><LogOut size={19} /><span>{isSigningOut ? 'Signing out.' : 'Sign out'}</span><ChevronRight size={17} /></button></div></section> : null}
  </>;
}

const emptyItem: DraftItem = {
  category_id: "",
  name: "",
  description: "",
  price: "",
  original_price: "",
  offer_label: "",
  is_offer: false,
  is_today_special: false,
  is_available: true,
  image: null,
};
const analyticsColors = [
  "#0f766e",
  "#2563eb",
  "#e59f18",
  "#db5c5c",
  "#7c3aed",
  "#0891b2",
  "#65a30d",
  "#be185d",
];

export function HospitalityAnalyticsVisuals({ analytics }: { analytics: LegacyAnalytics }) {
  const socialTotal = analytics.socialClicks.reduce(
    (sum, entry) => sum + entry.count,
    0,
  );
  let cursor = 0;
  const socialGradient = analytics.socialClicks.length
    ? `conic-gradient(${analytics.socialClicks
        .map((entry, index) => {
          const start = cursor;
          cursor += socialTotal ? (entry.count / socialTotal) * 100 : 0;
          return `${analyticsColors[index % analyticsColors.length]} ${start}% ${cursor}%`;
        })
        .join(",")})`
    : "#e7eef1";
  const trendMax = Math.max(1, ...analytics.daily.map((entry) => entry.count));
  const points = analytics.daily
    .map(
      (entry, index) =>
        `${analytics.daily.length === 1 ? 50 : (index / (analytics.daily.length - 1)) * 100},${92 - (entry.count / trendMax) * 78}`,
    )
    .join(" ");
  return (
    <section className={`hospitality-visual-grid ${workspaceStyleHospitalityVisualGrid}`}>
      <article className="manage-card hospitality-donut-card [border-width:0.5px] border-(--manage-line) rounded-md bg-(--manage-surface)">
        <header>
          <h2>Social click share</h2>
          <p>
            Dynamic distribution across every active social and contact channel.
          </p>
        </header>
        <div className={`hospitality-donut-layout ${workspaceStyleHospitalityDonutLayout}`}>
          <div
            className={`hospitality-donut ${workspaceStyleHospitalityDonut}`}
            style={{ background: socialGradient }}
          >
            <span>
              <strong>{socialTotal}</strong>
              <small>total clicks</small>
            </span>
          </div>
          <div className={`hospitality-chart-legend ${workspaceStyleHospitalityChartLegend}`}>
            {analytics.socialClicks.length ? (
              analytics.socialClicks.map((entry, index) => (
                <div key={entry.target}>
                  <i
                    style={{
                      background:
                        analyticsColors[index % analyticsColors.length],
                    }}
                  />
                  <span>{entry.target || "Other"}</span>
                  <strong>
                    {socialTotal
                      ? Math.round((entry.count / socialTotal) * 100)
                      : 0}
                    %
                  </strong>
                </div>
              ))
            ) : (
              <p>No social clicks yet.</p>
            )}
          </div>
        </div>
      </article>
      <article className={`manage-card hospitality-trend-card  [border-width:0.5px] border-(--manage-line) rounded-md bg-(--manage-surface) ${workspaceStyleHospitalityTrendCard}`}>
        <header>
          <h2>Engagement trend</h2>
          <p>All tracked profile actions over the latest active days.</p>
        </header>
        {analytics.daily.length ? (
          <>
            <svg
              viewBox="0 0 100 100"
              role="img"
              aria-label="Engagement trend line"
            >
              <defs>
                <linearGradient
                  id="hospitalityTrendFill"
                  x1="0"
                  x2="0"
                  y1="0"
                  y2="1"
                >
                  <stop offset="0%" stopColor="#0f766e" stopOpacity=".28" />
                  <stop offset="100%" stopColor="#0f766e" stopOpacity="0" />
                </linearGradient>
              </defs>
              <polygon
                points={`0,100 ${points} 100,100`}
                fill="url(#hospitalityTrendFill)"
              />
              <polyline
                points={points}
                fill="none"
                stroke="#0f766e"
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            <div className={`hospitality-trend-labels ${workspaceStyleHospitalityTrendLabels}`}>
              <span>{analytics.daily[0]?.date}</span>
              <strong>
                {analytics.daily.reduce((sum, entry) => sum + entry.count, 0)}{" "}
                actions
              </strong>
              <span>{analytics.daily.at(-1)?.date}</span>
            </div>
          </>
        ) : (
          <div className={`hospitality-chart-empty ${workspaceStyleHospitalityChartEmpty}`}>
            Activity will appear as customers interact with the profile.
          </div>
        )}
      </article>
    </section>
  );
}

export function AnalyticsPanel({ analytics }: { analytics: LegacyAnalytics }) {
  const metrics = [
    ["Profile views", analytics.totals.profile_view],
    ["Menu opens", analytics.totals.menu_open],
    ["Menu item clicks", analytics.totals.menu_item_click],
    ["Rating clicks", analytics.totals.rating_click],
    ["Feedback received", analytics.feedback.count],
    ["Social clicks", analytics.totals.social_click],
  ] as const;
  const largestDaily = Math.max(
    1,
    ...analytics.daily.map((entry) => entry.count),
  );
  return (
    <section className={`hospitality-analytics ${workspaceStyleHospitalityAnalytics}`}>
      <div className={`hospitality-analytics-grid ${workspaceStyleHospitalityAnalyticsGrid}`}>
        {metrics.map(([label, value]) => (
          <article className="manage-card [border-width:0.5px] border-(--manage-line) rounded-md bg-(--manage-surface)" key={label}>
            <span>{label}</span>
            <strong>{value.toLocaleString()}</strong>
          </article>
        ))}
      </div>
      <div className={`hospitality-analytics-columns ${workspaceStyleHospitalityAnalyticsColumns}`}>
        <section className="manage-card [border-width:0.5px] border-(--manage-line) rounded-md bg-(--manage-surface)">
          <header>
            <div>
              <h2>Engagement activity</h2>
              <p>Tracked public-profile actions over the last 14 days.</p>
            </div>
          </header>
          <div className={`hospitality-daily-chart ${workspaceStyleHospitalityDailyChart}`}>
            {analytics.daily.length ? (
              analytics.daily.map((entry) => (
                <div key={entry.date}>
                  <span>
                    {new Date(`${entry.date}T00:00:00`).toLocaleDateString(
                      undefined,
                      { month: "short", day: "numeric" },
                    )}
                  </span>
                  <i>
                    <b
                      style={{
                        width: `${(entry.count / largestDaily) * 100}%`,
                      }}
                    />
                  </i>
                  <strong>{entry.count}</strong>
                </div>
              ))
            ) : (
              <p>No tracked activity yet.</p>
            )}
          </div>
        </section>
        <section className={`manage-card hospitality-rating-breakdown  [border-width:0.5px] border-(--manage-line) rounded-md bg-(--manage-surface) ${workspaceStyleHospitalityRatingBreakdown}`}>
          <header>
            <div>
              <h2>Customer ratings</h2>
              <p>
                {Number(analytics.feedback.average).toFixed(1)} average from{" "}
                {analytics.feedback.count} feedback submissions.
              </p>
            </div>
          </header>
          {[5, 4, 3, 2, 1].map((rating) => (
            <div key={rating}>
              <span>{rating} stars</span>
              <i>
                <b
                  style={{
                    width: `${analytics.feedback.count ? ((analytics.feedback.ratingBreakdown[String(rating)] || 0) / analytics.feedback.count) * 100 : 0}%`,
                  }}
                />
              </i>
              <strong>
                {analytics.feedback.ratingBreakdown[String(rating)] || 0}
              </strong>
            </div>
          ))}
        </section>
      </div>
      <div className={`hospitality-analytics-columns ${workspaceStyleHospitalityAnalyticsColumns}`}>
        <section className="manage-card [border-width:0.5px] border-(--manage-line) rounded-md bg-(--manage-surface)">
          <header>
            <div>
              <h2>Social media clicks</h2>
              <p>Every public social and contact link.</p>
            </div>
          </header>
          <div className={`hospitality-ranking ${workspaceStyleHospitalityRanking}`}>
            {analytics.socialClicks.length ? (
              analytics.socialClicks.map((entry) => (
                <div key={entry.target}>
                  <span>{entry.target || "Other"}</span>
                  <strong>{entry.count}</strong>
                </div>
              ))
            ) : (
              <p>No social clicks yet.</p>
            )}
          </div>
        </section>
        <section className="manage-card [border-width:0.5px] border-(--manage-line) rounded-md bg-(--manage-surface)">
          <header>
            <div>
              <h2>Most clicked menu items</h2>
              <p>Items customers showed interest in.</p>
            </div>
          </header>
          <div className={`hospitality-ranking ${workspaceStyleHospitalityRanking}`}>
            {analytics.menuItems.length ? (
              analytics.menuItems.map((entry) => (
                <div key={entry.target}>
                  <span>{entry.target || "Menu item"}</span>
                  <strong>{entry.count}</strong>
                </div>
              ))
            ) : (
              <p>No menu-item clicks yet.</p>
            )}
          </div>
        </section>
      </div>
    </section>
  );
}

type MenuRow = Item & { categoryName: string };

function menuPrice(value: string) {
  const amount = Number(value);
  return Number.isFinite(amount)
    ? `NPR ${amount.toLocaleString(undefined, { maximumFractionDigits: 2 })}`
    : value;
}

export function HospitalityMenuManager({
  venue,
  item,
  setItem,
  categoryName,
  setCategoryName,
  onAddCategory,
  onAddItem,
  onToggleAvailability,
}: {
  venue: Venue;
  item: DraftItem;
  setItem: (item: DraftItem) => void;
  categoryName: string;
  setCategoryName: (name: string) => void;
  onAddCategory: (event: FormEvent<HTMLFormElement>) => Promise<void>;
  onAddItem: (event: FormEvent<HTMLFormElement>) => Promise<boolean>;
  onToggleAvailability: (item: Item) => Promise<void>;
}) {
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [selectedFilter, setSelectedFilter] = useState<
    "all" | "special" | "offers"
  >("all");
  const [availability, setAvailability] = useState("all");
  const [query, setQuery] = useState("");
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [categoryFormOpen, setCategoryFormOpen] = useState(false);
  const [offerSettingsOpen, setOfferSettingsOpen] = useState(false);
  const [saving, setSaving] = useState(false);

  const rows: MenuRow[] = venue.categories.flatMap((category) =>
    (category.items || []).map((entry) => ({
      ...entry,
      categoryName: category.name,
    })),
  );
  const normalizedQuery = query.trim().toLowerCase();
  const visibleRows = rows.filter((entry) => {
    if (
      selectedCategory !== "all" &&
      String(entry.category_id) !== selectedCategory
    )
      return false;
    if (selectedFilter === "special" && !entry.is_today_special) return false;
    if (selectedFilter === "offers" && !entry.is_offer) return false;
    if (availability === "available" && entry.is_available === false)
      return false;
    if (availability === "unavailable" && entry.is_available !== false)
      return false;
    return (
      !normalizedQuery ||
      entry.name.toLowerCase().includes(normalizedQuery) ||
      entry.categoryName.toLowerCase().includes(normalizedQuery)
    );
  });
  const specialCount = rows.filter((entry) => entry.is_today_special).length;
  const offerCount = rows.filter((entry) => entry.is_offer).length;
  const selectedCategoryName =
    venue.categories.find(
      (category) => String(category.id) === selectedCategory,
    )?.name || "All items";

  function openItemDrawer() {
    const preferredCategory =
      selectedCategory !== "all"
        ? selectedCategory
        : String(venue.categories[0]?.id || "");
    setItem({ ...emptyItem, category_id: preferredCategory });
    setOfferSettingsOpen(false);
    setDrawerOpen(true);
  }

  useEffect(() => {
    if (new URLSearchParams(window.location.search).get("action") !== "add-item") return;
    setItem({ ...emptyItem, category_id: String(venue.categories[0]?.id || "") });
    setDrawerOpen(true);
    window.history.replaceState({}, "", `${window.location.pathname}?tab=menu`);
  }, [venue.categories, setItem]);

  async function submitItem(event: FormEvent<HTMLFormElement>) {
    setSaving(true);
    const saved = await onAddItem(event);
    setSaving(false);
    if (saved) setDrawerOpen(false);
  }

  return (
    <div
      className={`hospitality-menu-manager${drawerOpen ? " is-drawer-open" : ""} ${workspaceStyleHospitalityMenuManager}`}
    >
      <aside className={`hospitality-menu-rail ${workspaceStyleHospitalityMenuRail}`}>
        <div className={`hospitality-menu-rail-heading ${workspaceStyleHospitalityMenuRailHeading}`}>
          <h2>Categories</h2>
          <span>{rows.length} items</span>
        </div>
        <button
          type="button"
          className={selectedCategory === "all" ? "is-active" : ""}
          onClick={() => {
            setSelectedCategory("all");
            setSelectedFilter("all");
          }}
        >
          <strong>All items</strong>
          <span>{rows.length}</span>
        </button>
        {venue.categories.map((category) => (
          <button
            type="button"
            className={
              selectedCategory === String(category.id) ? "is-active" : ""
            }
            key={category.id}
            onClick={() => {
              setSelectedCategory(String(category.id));
              setSelectedFilter("all");
            }}
          >
            <strong>{category.name}</strong>
            <span>{category.items?.length || 0}</span>
          </button>
        ))}
        {categoryFormOpen ? (
          <form
            className={`hospitality-category-create ${workspaceStyleHospitalityCategoryCreate}`}
            onSubmit={async (event) => {
              await onAddCategory(event);
              setCategoryFormOpen(false);
            }}
          >
            <TextInput
              autoFocus
              value={categoryName}
              onChange={(event) => setCategoryName(event.target.value)}
              placeholder="Category name"
              required
            />
            <div>
              <button
                type="button"
                className={`manage-button  inline-flex min-h-8 items-center justify-center gap-2 rounded border border-(--manage-line) bg-(--manage-surface) px-3 py-1.5 text-sm font-normal text-(--manage-ink) no-underline cursor-pointer [&.is-primary]:border-(--manage-accent) [&.is-primary]:bg-(--manage-accent) [&.is-primary]:text-white [&.is-danger]:border-red-200 [&.is-danger]:text-red-700 disabled:cursor-wait disabled:opacity-60 ${workspaceStyleManageButton}`}
                onClick={() => setCategoryFormOpen(false)}
              >
                Cancel
              </button>
              <button className={`manage-button is-primary  inline-flex min-h-8 items-center justify-center gap-2 rounded border border-(--manage-line) bg-(--manage-surface) px-3 py-1.5 text-sm font-normal text-(--manage-ink) no-underline cursor-pointer [&.is-primary]:border-(--manage-accent) [&.is-primary]:bg-(--manage-accent) [&.is-primary]:text-white [&.is-danger]:border-red-200 [&.is-danger]:text-red-700 disabled:cursor-wait disabled:opacity-60 ${workspaceStyleManageButton}`}>Add</button>
            </div>
          </form>
        ) : (
          <button
            type="button"
            className="hospitality-add-category"
            onClick={() => setCategoryFormOpen(true)}
          >
            <Plus size={15} /> Add category
          </button>
        )}
        <div className={`hospitality-menu-filters ${workspaceStyleHospitalityMenuFilters}`}>
          <h3>Filters</h3>
          <button
            type="button"
            className={selectedFilter === "special" ? "is-active" : ""}
            onClick={() => {
              setSelectedCategory("all");
              setSelectedFilter(
                selectedFilter === "special" ? "all" : "special",
              );
            }}
          >
            <Star size={15} />
            <strong>Today&apos;s special</strong>
            <span>{specialCount}</span>
          </button>
          <button
            type="button"
            className={selectedFilter === "offers" ? "is-active" : ""}
            onClick={() => {
              setSelectedCategory("all");
              setSelectedFilter(
                selectedFilter === "offers" ? "all" : "offers",
              );
            }}
          >
            <Tag size={15} />
            <strong>Offers</strong>
            <span>{offerCount}</span>
          </button>
        </div>
      </aside>

      <section className={`hospitality-menu-table-panel ${workspaceStyleHospitalityMenuTablePanel}`}>
        <header>
          <div>
            <h2>{selectedCategoryName}</h2>
            <p>{visibleRows.length} menu items</p>
          </div>
          <button
            type="button"
            className={`manage-button is-primary  inline-flex min-h-8 items-center justify-center gap-2 rounded border border-(--manage-line) bg-(--manage-surface) px-3 py-1.5 text-sm font-normal text-(--manage-ink) no-underline cursor-pointer [&.is-primary]:border-(--manage-accent) [&.is-primary]:bg-(--manage-accent) [&.is-primary]:text-white [&.is-danger]:border-red-200 [&.is-danger]:text-red-700 disabled:cursor-wait disabled:opacity-60 ${workspaceStyleManageButton}`}
            onClick={openItemDrawer}
            disabled={!venue.categories.length}
          >
            <Plus size={15} /> Add item
          </button>
        </header>
        <div className={`hospitality-menu-toolbar ${workspaceStyleHospitalityMenuToolbar}`}>
          <label>
            <Search size={16} />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search menu items."
            />
          </label>
          <SelectInput
            aria-label="Filter by availability"
            value={availability}
            onChange={(event) => setAvailability(event.target.value)}
          >
            <option value="all">Availability</option>
            <option value="available">Available</option>
            <option value="unavailable">Unavailable</option>
          </SelectInput>
        </div>
        <div className={`hospitality-menu-table ${workspaceStyleHospitalityMenuTable}`}>
          <div className={`hospitality-menu-table-head ${workspaceStyleHospitalityMenuTableHead}`}>
            <span>Item</span>
            <span>Price</span>
            <span>Status</span>
            <span />
          </div>
          {visibleRows.map((entry) => (
            <article className={`hospitality-menu-row ${workspaceStyleHospitalityMenuRow}`} key={entry.id}>
              <div className={`hospitality-menu-item-main ${workspaceStyleHospitalityMenuItemMain}`}>
                {entry.image ? (
                  <img src={entry.image} alt="" />
                ) : (
                  <span className={`hospitality-menu-row-placeholder ${workspaceStyleHospitalityMenuRowPlaceholder}`}>
                    <Utensils size={18} />
                  </span>
                )}
                <div>
                  <strong>
                    {entry.name}
                    {entry.is_today_special ? (
                      <small>Today&apos;s special</small>
                    ) : null}
                    {entry.is_offer ? (
                      <small>{entry.offer_label || "Offer"}</small>
                    ) : null}
                  </strong>
                  <span>{entry.categoryName}</span>
                </div>
              </div>
              <b>{menuPrice(entry.price)}</b>
              <button
                type="button"
                className={`hospitality-availability ${entry.is_available === false ? "is-unavailable" : ""} ${workspaceStyleHospitalityAvailability}`}
                onClick={() => void onToggleAvailability(entry)}
              >
                <i />
                {entry.is_available === false ? "Unavailable" : "Available"}
              </button>
              <button
                type="button"
                className={`hospitality-row-menu ${workspaceStyleHospitalityRowMenu}`}
                title="Toggle availability"
                aria-label={`Toggle availability for ${entry.name}`}
                onClick={() => void onToggleAvailability(entry)}
              >
                <MoreHorizontal size={17} />
              </button>
            </article>
          ))}
          {!visibleRows.length ? (
            <div className={`hospitality-menu-empty ${workspaceStyleHospitalityMenuEmpty}`}>
              <Utensils size={22} />
              <strong>No menu items found</strong>
              <p>Change the filters or add a new item to this menu.</p>
            </div>
          ) : null}
        </div>
      </section>

      {drawerOpen ? (
        <>
          <button
            type="button"
            className={`hospitality-drawer-backdrop ${workspaceStyleHospitalityDrawerBackdrop}`}
            aria-label="Close add item panel"
            onClick={() => setDrawerOpen(false)}
          />
          <aside className={`hospitality-item-drawer ${workspaceStyleHospitalityItemDrawer}`} aria-label="Add menu item">
            <header>
              <div>
                <h2>Add item</h2>
                <p>Create a new menu item.</p>
              </div>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                aria-label="Close add item panel"
              >
                <X size={20} />
              </button>
            </header>
            <form onSubmit={(event) => void submitItem(event)}>
              <div className={`hospitality-drawer-fields ${workspaceStyleHospitalityDrawerFields}`}>
                <Field label="Item name">
                  <TextInput
                    required
                    value={item.name}
                    onChange={(event) =>
                      setItem({ ...item, name: event.target.value })
                    }
                    placeholder="e.g. Chicken Momo"
                  />
                </Field>
                <Field label="Category">
                  <SelectInput
                    required
                    value={item.category_id}
                    onChange={(event) =>
                      setItem({ ...item, category_id: event.target.value })
                    }
                  >
                    <option value="">Select a category</option>
                    {venue.categories.map((category) => (
                      <option key={category.id} value={category.id}>
                        {category.name}
                      </option>
                    ))}
                  </SelectInput>
                </Field>
                <Field label="Price (NPR)">
                  <TextInput
                    required
                    inputMode="decimal"
                    value={item.price}
                    onChange={(event) =>
                      setItem({ ...item, price: event.target.value })
                    }
                    placeholder="e.g. 220"
                  />
                </Field>
                <Field label="Description (optional)">
                  <TextArea
                    value={item.description}
                    onChange={(event) =>
                      setItem({ ...item, description: event.target.value })
                    }
                    placeholder="Ingredients, preparation method, or what customers should know"
                  />
                </Field>
                <Field label="Photo (optional)">
                  <MediaDropZone accept="image/jpeg,image/png,image/webp" onFile={(file) => setItem({ ...item, image: file })}>
                  <label className={`hospitality-photo-upload ${workspaceStyleHospitalityPhotoUpload}`}>
                    <ImageIcon size={21} />
                    <strong>{item.image?.name || "+ Upload photo"}</strong>
                    <small>Drop or choose a JPG, PNG or WebP</small>
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      onChange={(event) =>
                        setItem({
                          ...item,
                          image: event.target.files?.[0] || null,
                        })
                      }
                    />
                  </label>
                  </MediaDropZone>
                </Field>
                <label className={`hospitality-drawer-toggle ${workspaceStyleHospitalityDrawerToggle}`}>
                  <span>
                    <strong>Available</strong>
                    <small>Item will be visible on the menu</small>
                  </span>
                  <input
                    type="checkbox"
                    checked={item.is_available}
                    onChange={(event) =>
                      setItem({ ...item, is_available: event.target.checked })
                    }
                  />
                  <i />
                </label>
                <label className={`hospitality-drawer-check ${workspaceStyleHospitalityDrawerCheck}`}>
                  <input
                    type="checkbox"
                    checked={item.is_today_special}
                    onChange={(event) =>
                      setItem({
                        ...item,
                        is_today_special: event.target.checked,
                      })
                    }
                  />
                  <span>
                    <strong>Today&apos;s special</strong>
                    <small>Highlight this item as today&apos;s special</small>
                  </span>
                </label>
                <div className={`hospitality-offer-settings ${workspaceStyleHospitalityOfferSettings}`}>
                  <button
                    type="button"
                    onClick={() => setOfferSettingsOpen((current) => !current)}
                  >
                    <Tag size={17} />
                    <span>
                      <strong>Offer settings</strong>
                      <small>Add discount or special offer for this item</small>
                    </span>
                    <b>{offerSettingsOpen ? "-" : "+"}</b>
                  </button>
                  {offerSettingsOpen ? (
                    <div>
                      <label className={`hospitality-drawer-check ${workspaceStyleHospitalityDrawerCheck}`}>
                        <input
                          type="checkbox"
                          checked={item.is_offer}
                          onChange={(event) =>
                            setItem({ ...item, is_offer: event.target.checked })
                          }
                        />
                        <span><strong>Show as offer</strong></span>
                      </label>
                      <Field label="Original price">
                        <TextInput
                          inputMode="decimal"
                          value={item.original_price}
                          onChange={(event) =>
                            setItem({
                              ...item,
                              original_price: event.target.value,
                            })
                          }
                          placeholder="Optional"
                        />
                      </Field>
                      <Field label="Offer label">
                        <TextInput
                          value={item.offer_label}
                          onChange={(event) =>
                            setItem({ ...item, offer_label: event.target.value })
                          }
                          placeholder="e.g. 10% off"
                        />
                      </Field>
                    </div>
                  ) : null}
                </div>
              </div>
              <footer>
                <button
                  type="button"
                  className={`manage-button  inline-flex min-h-8 items-center justify-center gap-2 rounded border border-(--manage-line) bg-(--manage-surface) px-3 py-1.5 text-sm font-normal text-(--manage-ink) no-underline cursor-pointer [&.is-primary]:border-(--manage-accent) [&.is-primary]:bg-(--manage-accent) [&.is-primary]:text-white [&.is-danger]:border-red-200 [&.is-danger]:text-red-700 disabled:cursor-wait disabled:opacity-60 ${workspaceStyleManageButton}`}
                  onClick={() => setDrawerOpen(false)}
                >
                  Cancel
                </button>
                <button
                  className={`manage-button is-primary  inline-flex min-h-8 items-center justify-center gap-2 rounded border border-(--manage-line) bg-(--manage-surface) px-3 py-1.5 text-sm font-normal text-(--manage-ink) no-underline cursor-pointer [&.is-primary]:border-(--manage-accent) [&.is-primary]:bg-(--manage-accent) [&.is-primary]:text-white [&.is-danger]:border-red-200 [&.is-danger]:text-red-700 disabled:cursor-wait disabled:opacity-60 ${workspaceStyleManageButton}`}
                  disabled={saving}
                >
                  {saving ? "Saving." : "Save item"}
                </button>
              </footer>
            </form>
          </aside>
        </>
      ) : null}
    </div>
  );
}

function HospitalityAdminPanel() {
  const id = organizationId();
  const [shell, setShell] = useState<HospitalityShell | null>(null);
  const [venue, setVenue] = useState<Venue | null>(null);
  const [feedback, setFeedback] = useState<Feedback[]>([]);
  const [overviewData, setOverviewData] = useState<HospitalityOverviewData | null>(null);
  const [organizationOptions, setOrganizationOptions] = useState<Array<{ id: number; name: string }> | null>(null);
  const [overviewDays, setOverviewDays] = useState(7);
  const [overviewLoading, setOverviewLoading] = useState(false);
  const [overviewError, setOverviewError] = useState("");
  const [organizationContact, setOrganizationContact] = useState<OrganizationContact>({ address: "", phone: "", email: "", website: "", mapUrl: "" });
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [coverFile, setCoverFile] = useState<File | null>(null);
  const [profileSaving, setProfileSaving] = useState(false);
  const [profileSaved, setProfileSaved] = useState(false);
  const activeTab = hospitalityAdminSection();
  const legacyProfileEnabled = false;
  const [categoryName, setCategoryName] = useState("");
  const [item, setItem] = useState<DraftItem>(emptyItem);
  const [link, setLink] = useState<{ id?: number; link_type: string; label: string; value: string }>({
    link_type: "instagram",
    label: "Instagram",
    value: "",
  });
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    try {
      const [settingsPayload, payload] = await Promise.all([
        apiFetch<{ shell: HospitalityShell }>(
          `/api/organizations/${id}/venue/settings/`,
          { signal: AbortSignal.timeout(15000) },
        ),
        apiFetch<Venue>(
          `/api/organizations/${id}/venue/`,
          { signal: AbortSignal.timeout(15000) },
        ),
      ]);
      setShell(settingsPayload.shell);
      setVenue(payload);
      setOrganizationContact({ address: "", phone: "", email: "", website: "", mapUrl: "" });

      const canReadMenu = settingsPayload.shell.capabilities.includes("menu");
      const canReadFeedback = settingsPayload.shell.capabilities.includes("feedback");
      const [categories, items, feedbackPayload] = await Promise.all([
        canReadMenu
          ? apiFetch<{ categories: Category[] }>(`/api/organizations/${id}/venue/menu/categories/`)
          : Promise.resolve({ categories: [] }),
        canReadMenu
          ? apiFetch<{ items: Item[] }>(`/api/organizations/${id}/venue/menu/items/`)
          : Promise.resolve({ items: [] }),
        canReadFeedback
          ? apiFetch<{ feedback: Feedback[] }>(`/api/organizations/${id}/venue/feedback/`)
          : Promise.resolve({ feedback: [] }),
      ]);
      const byCategory = new Map<number, Item[]>();
      items.items.forEach((entry) => {
        if (entry.category_id)
          byCategory.set(entry.category_id, [
            ...(byCategory.get(entry.category_id) || []),
            entry,
          ]);
      });
      setVenue((current) => current ? {
        ...current,
        categories: categories.categories.map((entry) => ({
          ...entry,
          items: byCategory.get(entry.id || 0) || [],
        })),
      } : current);
      setItem((current) =>
        current.category_id || !categories.categories[0]?.id
          ? current
          : { ...current, category_id: String(categories.categories[0].id) },
      );
      setFeedback(feedbackPayload.feedback);
    } catch (reason) {
      setError(displayError(reason));
    }
  }, [id]);

  useEffect(() => {
    void load();
  }, [load]);

  useEffect(() => {
    if (!shell) return;
    const capabilityFor: Record<HospitalityAdminSection, string> = {
      overview: "overview", profile: "profile", menu: "menu", feedback: "feedback", staff: "staff", loyalty: "loyalty", members: "loyalty", orders: "ordering", bills: "ordering", inventory: "inventory", analytics: "analytics",
    };
    if (!shell.capabilities.includes(capabilityFor[activeTab])) {
      const firstAvailable = ["overview", "profile", "menu"].find((item) => shell.capabilities.includes(item)) || "overview";
      window.location.replace(organizationWorkspaceHref(id, firstAvailable));
    }
  }, [activeTab, id, shell]);

  useEffect(() => {
    if (shell?.role === "reception" && activeTab === "overview") {
      window.location.replace(organizationWorkspaceHref(id, "orders"));
    }
  }, [activeTab, id, shell?.role]);

  const loadOverview = useCallback(async () => {
    setOverviewLoading(true);
    setOverviewError("");
    try {
      const response = await apiFetch<HospitalityOverviewData>(
        `/api/organizations/${id}/venue/overview/${queryString({ days: overviewDays })}`,
      );
      setOverviewData(response);
      setOrganizationOptions(response.organizations);
    } catch (reason) {
      setOverviewError(displayError(reason));
    } finally {
      setOverviewLoading(false);
    }
  }, [id, overviewDays]);

  const canLoadOverview = shell?.capabilities.includes("overview") ?? false;

  useEffect(() => {
    if (!canLoadOverview) return;
    void loadOverview();
  }, [canLoadOverview, loadOverview]);

  useEffect(() => {
    if (!organizationOptions) return;
    setShell((current) => {
      if (!current) return current;
      const unchanged = current.schools.length === organizationOptions.length
        && current.schools.every((school, index) => school.id === organizationOptions[index]?.id && school.name === organizationOptions[index]?.name);
      return unchanged ? current : { ...current, schools: organizationOptions };
    });
  }, [organizationOptions]);

  async function saveProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!venue) return;
    setProfileSaving(true);
    setProfileSaved(false);
    setError("");
    try {
      const body = new FormData();
      const { phone: _phone, email: _email, website: _website, address: _address, mapUrl: _mapUrl, ...venueFields } = venue.venue;
      const apiFields: Record<string, unknown> = {
        venue_type: venueFields.type,
        description: venueFields.description,
        primary_color: venueFields.primaryColor,
        secondary_color: venueFields.secondaryColor,
        whatsapp: venueFields.whatsapp,
        google_review_url: venueFields.googleReviewUrl,
        reservation_url: venueFields.reservationUrl,
        opening_hours: venueFields.openingHours,
        feedback_enabled: venue.feedbackEnabled,
      };
      Object.entries(apiFields).forEach(([key, value]) => body.append(key, String(value ?? "")));
      if (logoFile) body.append("logo", logoFile);
      if (coverFile) body.append("cover_image", coverFile);
      await apiFetch(
        `/api/organizations/${id}/venue/`,
        {
          method: "POST",
          body,
        },
      );
      setLogoFile(null);
      setCoverFile(null);
      await load();
      setProfileSaved(true);
    } catch (reason) {
      setError(displayError(reason));
    } finally {
      setProfileSaving(false);
    }
  }

  async function addCategory(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!categoryName.trim()) return;
    try {
      await apiFetch(`/api/organizations/${id}/venue/menu/categories/`, {
        method: "POST",
        body: jsonBody({
          name: categoryName,
          slug: categoryName
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, "-")
            .replace(/(^-|-$)/g, ""),
        }),
      });
      setCategoryName("");
      await load();
    } catch (reason) {
      setError(displayError(reason));
    }
  }

  async function addItem(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!item.category_id || !item.name.trim() || !item.price.trim())
      return false;
    try {
      const body = new FormData();
      Object.entries({
        ...item,
        category_id: Number(item.category_id),
        image: undefined,
      }).forEach(([key, value]) => {
        if (value !== undefined && value !== null)
          body.append(key, String(value));
      });
      if (item.image) body.append("image", item.image);
      await apiFetch(`/api/organizations/${id}/venue/menu/items/`, {
        method: "POST",
        body,
      });
      setItem({ ...emptyItem, category_id: item.category_id });
      await load();
      return true;
    } catch (reason) {
      setError(displayError(reason));
      return false;
    }
  }

  async function addLink(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!link.value.trim()) return;
    try {
      await apiFetch(`/api/organizations/${id}/venue/links/`, {
        method: link.id ? "PATCH" : "POST",
        body: jsonBody(link),
      });
      setLink({ link_type: "instagram", label: "Instagram", value: "" });
      await load();
    } catch (reason) {
      setError(displayError(reason));
    }
  }

  async function deleteLink(linkId: number) {
    try {
      await apiFetch(`/api/organizations/${id}/venue/links/`, {
        method: "DELETE",
        body: jsonBody({ id: linkId }),
      });
      await load();
    } catch (reason) {
      setError(displayError(reason));
    }
  }

  async function updateFeedbackStatus(feedbackId: number, status: string) {
    try {
      await apiFetch(`/api/organizations/${id}/venue/feedback/`, {
        method: "PATCH",
        body: jsonBody({ id: feedbackId, status }),
      });
      setFeedback((rows) =>
        rows.map((row) => (row.id === feedbackId ? { ...row, status } : row)),
      );
    } catch (reason) {
      setError(displayError(reason));
    }
  }

  if (!venue || !shell)
    return error ? (
      <div className="manage-state grid min-h-[60vh] place-items-center text-muted text-sm" role="alert">{error}</div>
    ) : (
      <div className="route-loading-screen"><BrandLoader label="Connecting." /></div>
    );
  const updateVenue = (field: keyof Venue["venue"], value: string) =>
    setVenue({ ...venue, venue: { ...venue.venue, [field]: value } });
  return (
    <VenueShell
      shell={shell}
      publicIdentifier={venue.venue.publicIdentifier}
      section={activeTab}
    >
      {error ? <div className="manage-alert flex items-center justify-between gap-3 border border-red-200 rounded-md bg-red-50 p-3 text-red-800 text-xs [&.is-success]:border-emerald-200 [&.is-success]:bg-emerald-50 [&.is-success]:text-emerald-700 [&_.manage-button]:min-h-[30px] [&_.manage-button]:px-2.5 [&_.manage-button]:py-1.5 [&_.manage-button]:text-xs">{error}</div> : null}
      {activeTab === "analytics" ? (
        <HospitalityAnalytics organizationId={id} />
      ) : null}
      {activeTab === "overview" ? (
        <HospitalityOverview
          organizationId={id}
          publicIdentifier={venue.venue.publicIdentifier}
          organizationName={venue.organization.name}
          days={overviewDays}
          onDaysChange={setOverviewDays}
          data={overviewData}
          loading={overviewLoading}
          error={overviewError}
          onRetry={() => void loadOverview()}
        />
      ) : null}
      {activeTab === "menu" ? (
        <HospitalityMenuManagement
          organizationId={id}
          publicIdentifier={venue.venue.publicIdentifier}
        />
      ) : null}
      {activeTab === "profile" ? (
        <HospitalityBusinessProfile
          organizationId={id}
          initial={venue}
          onSaved={setVenue}
        />
      ) : null}
      {activeTab === "feedback" ? <HospitalityFeedback organizationId={id} googleReviewUrl={venue.venue.googleReviewUrl} /> : null}
      {activeTab === "staff" ? <HospitalityStaffCards organizationId={id} /> : null}
      {activeTab === "loyalty" ? <HospitalityRewardsProgram organizationId={id} /> : null}
      {activeTab === "members" ? <HospitalityRewardsMembers organizationId={id} role={shell.role} /> : null}
      {activeTab === "orders" ? <HospitalityOrders organizationId={id} role={shell.role} /> : null}
      {activeTab === "bills" ? <HospitalityBills organizationId={id} role={shell.role} /> : null}
      {activeTab === "inventory" ? <HospitalityInventory organizationId={id} /> : null}
      <div hidden>
        {venue && legacyProfileEnabled ? (
          <div className={`hospitality-profile-grid ${workspaceStyleHospitalityProfileGrid}`}>
            <form onSubmit={saveProfile}>
              <FormSection
                title="Home profile"
                description="This information appears on the public Home tab."
              >
                <div className={formGridClass}>
                  <Field label="Venue type">
                    <SelectInput
                      value={venue!.venue.type}
                      onChange={(e) => updateVenue("type", e.target.value)}
                    >
                      <option value="hotel">Hotel</option>
                      <option value="cafe">Caf�</option>
                      <option value="restaurant">Restaurant</option>
                      <option value="bar">Bar</option>
                      <option value="other">Other</option>
                    </SelectInput>
                  </Field>
                  <Field label="Description" wide>
                    <TextArea
                      value={venue!.venue.description}
                      onChange={(e) => updateVenue("description", e.target.value)}
                      placeholder="Tell visitors what makes this place special"
                    />
                  </Field>
                  <Field label="WhatsApp">
                    <TextInput value={venue!.venue.whatsapp} onChange={(e) => updateVenue("whatsapp", e.target.value)} placeholder="+977 98XXXXXXXX" />
                  </Field>
                  <Field label="Google review link">
                    <TextInput type="url" value={venue!.venue.googleReviewUrl} onChange={(e) => updateVenue("googleReviewUrl", e.target.value)} placeholder="https://..." />
                  </Field>
                  <Field label="Reservation link">
                    <TextInput type="url" value={venue!.venue.reservationUrl} onChange={(e) => updateVenue("reservationUrl", e.target.value)} placeholder="Booking or reservation page" />
                  </Field>
                  <Field label="Opening hours" wide hint="For example: Sun-Fri, 8:00 AM-8:00 PM � Saturday, 10:00 AM-6:00 PM">
                    <TextArea value={venue!.venue.openingHours} onChange={(e) => updateVenue("openingHours", e.target.value)} placeholder="Add opening hours customers can see" />
                  </Field>
                  <Field label="About photo / logo">
                    <FileInput label="Upload profile logo" currentUrl={venue!.venue.logo || undefined} accept="image/*" onChange={setLogoFile} />
                  </Field>
                  <Field label="Cover photo">
                    <FileInput label="Upload cover photo" currentUrl={venue!.venue.coverImage || undefined} accept="image/*" onChange={setCoverFile} />
                  </Field>
                  <Field label="Profile color">
                    <TextInput type="color" value={venue!.venue.primaryColor} onChange={(e) => updateVenue("primaryColor", e.target.value)} />
                  </Field>
                  <Field label="Accent color">
                    <TextInput type="color" value={venue!.venue.secondaryColor} onChange={(e) => updateVenue("secondaryColor", e.target.value)} />
                  </Field>
                </div>
                <div className={`hospitality-contact-source ${workspaceStyleHospitalityContactSource}`}>
                  <div><strong>Organization contact details</strong><span>These are shared with the organization and used on the public profile.</span></div>
                  <dl>
                    <div><dt>Phone</dt><dd>{organizationContact.phone || "Not added"}</dd></div>
                    <div><dt>Email</dt><dd>{organizationContact.email || "Not added"}</dd></div>
                    <div><dt>Website</dt><dd>{organizationContact.website || "Not added"}</dd></div>
                    <div><dt>Address</dt><dd>{organizationContact.address || "Not added"}</dd></div>
                    <div><dt>Directions</dt><dd>{organizationContact.mapUrl ? <a href={organizationContact.mapUrl} target="_blank" rel="noreferrer">Open map <ExternalLink size={12} /></a> : "Add a map link in Settings"}</dd></div>
                  </dl>
                  <a href={organizationWorkspaceHref(id, "settings")}>Edit shared details in Settings</a>
                </div>
                <label className={`hospitality-check-row ${workspaceStyleHospitalityCheckRow}`}>
                  <input
                    type="checkbox"
                    checked={venue!.feedbackEnabled}
                    onChange={(e) =>
                      setVenue({ ...venue!, feedbackEnabled: e.target.checked })
                    }
                  />
                  Allow anonymous customer feedback
                </label>
                <button className={`manage-button is-primary  inline-flex min-h-8 items-center justify-center gap-2 rounded border border-(--manage-line) bg-(--manage-surface) px-3 py-1.5 text-sm font-normal text-(--manage-ink) no-underline cursor-pointer [&.is-primary]:border-(--manage-accent) [&.is-primary]:bg-(--manage-accent) [&.is-primary]:text-white [&.is-danger]:border-red-200 [&.is-danger]:text-red-700 disabled:cursor-wait disabled:opacity-60 ${workspaceStyleManageButton}`} disabled={profileSaving}>
                  <Save size={14} />
                  {profileSaving ? "Saving." : "Save profile"}
                </button>
                {profileSaved ? <small className={`hospitality-profile-saved ${workspaceStyleHospitalityProfileSaved}`} role="status">Profile saved successfully.</small> : null}
              </FormSection>
            </form>
            <FormSection
              title="Social links"
              description="Add the channels customers use to find you."
            >
              <form onSubmit={addLink} className={`hospitality-link-form ${workspaceStyleHospitalityLinkForm}`}>
                <SelectInput
                  value={link.link_type}
                  onChange={(e) =>
                    setLink({
                      ...link,
                      link_type: e.target.value,
                      label: e.target.options[e.target.selectedIndex].text,
                    })
                  }
                >
                  <option value="instagram">Instagram</option>
                  <option value="facebook">Facebook</option>
                  <option value="tiktok">TikTok</option>
                  <option value="youtube">YouTube</option>
                  <option value="tripadvisor">Tripadvisor</option>
                  <option value="x">X</option>
                </SelectInput>
                <TextInput
                  value={link.value}
                  onChange={(e) => setLink({ ...link, value: e.target.value })}
                  placeholder="Paste the full profile URL"
                />
                <button className={`manage-button  inline-flex min-h-8 items-center justify-center gap-2 rounded border border-(--manage-line) bg-(--manage-surface) px-3 py-1.5 text-sm font-normal text-(--manage-ink) no-underline cursor-pointer [&.is-primary]:border-(--manage-accent) [&.is-primary]:bg-(--manage-accent) [&.is-primary]:text-white [&.is-danger]:border-red-200 [&.is-danger]:text-red-700 disabled:cursor-wait disabled:opacity-60 ${workspaceStyleManageButton}`}>
                  <Plus size={14} />
                  {link.id ? "Save link" : "Add link"}
                </button>
                {link.id ? <button type="button" className={`manage-button  inline-flex min-h-8 items-center justify-center gap-2 rounded border border-(--manage-line) bg-(--manage-surface) px-3 py-1.5 text-sm font-normal text-(--manage-ink) no-underline cursor-pointer [&.is-primary]:border-(--manage-accent) [&.is-primary]:bg-(--manage-accent) [&.is-primary]:text-white [&.is-danger]:border-red-200 [&.is-danger]:text-red-700 disabled:cursor-wait disabled:opacity-60 ${workspaceStyleManageButton}`} onClick={() => setLink({ link_type: "instagram", label: "Instagram", value: "" })}>Cancel</button> : null}
              </form>
              <div className={`hospitality-links-admin ${workspaceStyleHospitalityLinksAdmin}`}>
                {venue!.links.map((entry) => (
                  <div key={entry.id}>
                    <strong>{entry.label || entry.link_type}</strong>
                    <span>{entry.value}</span>
                    <span className={`hospitality-link-actions ${workspaceStyleHospitalityLinkActions}`}>
                      <button type="button" aria-label={`Edit ${entry.label}`} onClick={() => setLink(entry)}><Pencil size={14} /> Edit</button>
                      <button type="button" aria-label={`Remove ${entry.label}`} onClick={() => void deleteLink(entry.id)}><Trash2 size={14} /> Remove</button>
                    </span>
                  </div>
                ))}
              </div>
            </FormSection>
          </div>
        ) : activeTab === "menu" ? (
          <div className={`hospitality-menu-admin ${workspaceStyleHospitalityMenuAdmin}`}>
            <section className="manage-card [border-width:0.5px] border-(--manage-line) rounded-md bg-(--manage-surface)">
              <FormSection
                title="Menu categories"
                description="Create categories first, then choose one when adding an item."
              >
                <form
                  onSubmit={addCategory}
                  className={`hospitality-inline-form ${workspaceStyleHospitalityInlineForm}`}
                >
                  <TextInput
                    value={categoryName}
                    onChange={(e) => setCategoryName(e.target.value)}
                    placeholder="Breakfast, Rooms, Drinks."
                  />
                  <button className={`manage-button  inline-flex min-h-8 items-center justify-center gap-2 rounded border border-(--manage-line) bg-(--manage-surface) px-3 py-1.5 text-sm font-normal text-(--manage-ink) no-underline cursor-pointer [&.is-primary]:border-(--manage-accent) [&.is-primary]:bg-(--manage-accent) [&.is-primary]:text-white [&.is-danger]:border-red-200 [&.is-danger]:text-red-700 disabled:cursor-wait disabled:opacity-60 ${workspaceStyleManageButton}`}>
                    <Plus size={14} />
                    Add category
                  </button>
                </form>
                <div className={`hospitality-category-list ${workspaceStyleHospitalityCategoryList}`}>
                  {venue!.categories.map((category) => (
                    <div key={category.id} className={`hospitality-category ${workspaceStyleHospitalityCategory}`}>
                      <strong>{category.name}</strong>
                      <small>{category.items?.length || 0} items</small>
                    </div>
                  ))}
                </div>
              </FormSection>
            </section>
            <FormSection
              title="Add a menu item"
              description="Add a picture, description, price, offer, or today's special label."
            >
              <form onSubmit={addItem} className={formGridClass}>
                <Field label="Choose category" wide>
                  <div className={`hospitality-category-picker ${workspaceStyleHospitalityCategoryPicker}`}>
                    {venue!.categories.map((category) => (
                      <button
                        type="button"
                        key={category.id}
                        className={
                          item.category_id === String(category.id)
                            ? "is-selected"
                            : ""
                        }
                        onClick={() =>
                          setItem({ ...item, category_id: String(category.id) })
                        }
                      >
                        {category.name}
                      </button>
                    ))}
                  </div>
                  <SelectInput
                    required
                    value={item.category_id}
                    onChange={(e) =>
                      setItem({ ...item, category_id: e.target.value })
                    }
                  >
                    <option value="">Select a category</option>
                    {venue!.categories.map((category) => (
                      <option key={category.id} value={category.id}>
                        {category.name}
                      </option>
                    ))}
                  </SelectInput>
                </Field>
                <Field label="Item name">
                  <TextInput
                    required
                    value={item.name}
                    onChange={(e) => setItem({ ...item, name: e.target.value })}
                    placeholder="e.g. Newari Khaja Set"
                  />
                </Field>
                <Field label="Price">
                  <TextInput
                    required
                    value={item.price}
                    onChange={(e) =>
                      setItem({ ...item, price: e.target.value })
                    }
                    placeholder="e.g. NPR 450"
                  />
                </Field>
                <Field label="Picture">
                  <FileInput
                    label={item.image?.name || "Choose item picture"}
                    accept="image/*"
                    onChange={(file) => setItem({ ...item, image: file })}
                  />
                </Field>
                <Field label="Original price">
                  <TextInput
                    value={item.original_price}
                    onChange={(e) =>
                      setItem({ ...item, original_price: e.target.value })
                    }
                    placeholder="Optional"
                  />
                </Field>
                <Field label="Offer label">
                  <TextInput
                    value={item.offer_label}
                    onChange={(e) =>
                      setItem({ ...item, offer_label: e.target.value })
                    }
                    placeholder="10% off"
                  />
                </Field>
                <Field label="Description" wide>
                  <TextArea
                    value={item.description}
                    onChange={(e) =>
                      setItem({ ...item, description: e.target.value })
                    }
                    placeholder="Ingredients, room details, or what customers should know"
                  />
                </Field>
                <div className={`hospitality-checks ${workspaceStyleHospitalityChecks}`}>
                  <label>
                    <input
                      type="checkbox"
                      checked={item.is_offer}
                      onChange={(e) =>
                        setItem({ ...item, is_offer: e.target.checked })
                      }
                    />
                    Show as offer
                  </label>
                  <label>
                    <input
                      type="checkbox"
                      checked={item.is_today_special}
                      onChange={(e) =>
                        setItem({ ...item, is_today_special: e.target.checked })
                      }
                    />
                    Today's special
                  </label>
                </div>
                <button className={`manage-button is-primary  inline-flex min-h-8 items-center justify-center gap-2 rounded border border-(--manage-line) bg-(--manage-surface) px-3 py-1.5 text-sm font-normal text-(--manage-ink) no-underline cursor-pointer [&.is-primary]:border-(--manage-accent) [&.is-primary]:bg-(--manage-accent) [&.is-primary]:text-white [&.is-danger]:border-red-200 [&.is-danger]:text-red-700 disabled:cursor-wait disabled:opacity-60 ${workspaceStyleManageButton}`}>
                  <Plus size={14} />
                  Add menu item
                </button>
              </form>
            </FormSection>
            <div className={`hospitality-item-grid ${workspaceStyleHospitalityItemGrid}`}>
              {venue!.categories.flatMap((category) =>
                (category.items || []).map((entry) => (
                  <article className={`hospitality-item-card ${workspaceStyleHospitalityItemCard}`} key={entry.id}>
                    <div>
                      {entry.image ? (
                        <img src={entry.image} alt="" />
                      ) : (
                        <div className={`hospitality-item-placeholder ${workspaceStyleHospitalityItemPlaceholder}`}>
                          <Utensils size={20} />
                        </div>
                      )}
                      <span>{category.name}</span>
                    </div>
                    <section>
                      <strong>{entry.name}</strong>
                      <b>{entry.price}</b>
                      <p>{entry.description || "No description added yet."}</p>
                      {entry.is_offer || entry.is_today_special ? (
                        <small>
                          {entry.is_offer
                            ? entry.offer_label || "Offer"
                            : "Today's special"}
                        </small>
                      ) : null}
                    </section>
                  </article>
                )),
              )}
            </div>
          </div>
        ) : (
          <section className={`hospitality-feedback-admin ${workspaceStyleHospitalityFeedbackAdmin}`}>
            <div className={`hospitality-feedback-summary ${workspaceStyleHospitalityFeedbackSummary}`}>
              <strong>{venue.rating.average.toFixed(1)}</strong>
              <span>out of 5 � {venue.rating.count} public ratings</span>
            </div>
            {feedback.length ? (
              feedback.map((entry) => (
                <article className={`hospitality-feedback-card ${workspaceStyleHospitalityFeedbackCard}`} key={entry.id}>
                  <div>
                    <strong>
                      {"?".repeat(entry.rating)}
                      <span className={`muted-stars ${workspaceStyleMutedStars}`}>
                        {"?".repeat(5 - entry.rating)}
                      </span>
                    </strong>
                    <small>{new Date(entry.created_at).toLocaleString()}</small>
                  </div>
                  <p>{entry.comment || "No written comment."}</p>
                  <SelectInput
                    value={entry.status}
                    onChange={(e) =>
                      void updateFeedbackStatus(entry.id, e.target.value)
                    }
                  >
                    <option value="new">New</option>
                    <option value="reviewed">Reviewed</option>
                    <option value="archived">Archived</option>
                  </SelectInput>
                </article>
              ))
            ) : (
              <div className={`manage-card hospitality-empty  [border-width:0.5px] border-(--manage-line) rounded-md bg-(--manage-surface) ${workspaceStyleHospitalityEmpty}`}>
                <MessageSquare size={24} />
                <h3>No feedback yet</h3>
                <p>
                  Customer submissions will appear here when they use the
                  feedback form on your public profile.
                </p>
              </div>
            )}
          </section>
        )}
      </div>
    </VenueShell>
  );
}

export function HospitalityWorkspace() {
  return <HospitalityAdminPanel />;
}

function openingScheduleRows(schedule: Venue["venue"]["openingSchedule"]) {
  const labels: Record<string, string> = { monday: "Monday", tuesday: "Tuesday", wednesday: "Wednesday", thursday: "Thursday", friday: "Friday", saturday: "Saturday", sunday: "Sunday" };
  return Object.entries(labels).map(([key, label]) => {
    const day = schedule?.[key];
    const value = !day || day.closed || !day.intervals.length
      ? "Closed"
      : day.intervals.map((interval) => `${interval.start}-${interval.end}`).join(", ");
    return { label, value };
  });
}

function CafeSocialIcon({ type, icon }: { type: string; icon?: string }) {
  return <SocialIcon type={type} customIcon={icon} />;
}

function CafeLoyaltyPanel({ programName, programType, stampGoal, pointsToReward, pointsPerCurrency, hasCard, onJoin }: { programName: string; programType: 'rewards' | 'points' | 'stamps'; stampGoal: number; pointsToReward: number; pointsPerCurrency: string; hasCard: boolean; onJoin: () => void }) {
  return <section className="grid grid-cols-[42px_minmax(0,1fr)_auto] items-center gap-3 rounded-2xl border border-[#e8dfd4] bg-[#fffdf9] p-3.5 shadow-[0_4px_14px_#38201608] max-[380px]:grid-cols-[38px_minmax(0,1fr)] max-[380px]:gap-2.5" aria-labelledby="cafe-loyalty-title">
    <span className="grid size-[42px] place-items-center rounded-full bg-[#fff0d8] [color:#b56a13] max-[380px]:size-[38px]" aria-hidden="true"><Gift size={20} /></span>
    <div className="min-w-0">
      <Heading as="h3" variant="card-title" id="cafe-loyalty-title">{programName}</Heading>
      <Text as="p" variant="supporting" className="mt-0.5">{programType === 'stamps' ? `Collect ${stampGoal} stamps to earn ${programName}.` : programType === 'points' ? `Earn ${pointsPerCurrency} point${pointsPerCurrency === '1.00' ? '' : 's'} per rupee. ${pointsToReward} points earns ${programName}.` : `Earn rewards on every eligible visit.`}</Text>
    </div>
    <button className="min-h-[38px] rounded-[10px] border-0 bg-[var(--cafe-brand)] px-3 type-label text-white max-[380px]:col-start-2 max-[380px]:w-full" type="button" onClick={onJoin}>{hasCard ? 'View loyalty card' : 'Join rewards'}</button>
  </section>;
}

const loyaltyPhoneCountries = [
  { id: "NP", flag: "????", label: "Nepal", prefix: "+977", placeholder: "9812345678" },
  { id: "IN", flag: "????", label: "India", prefix: "+91", placeholder: "9876543210" },
  { id: "BD", flag: "????", label: "Bangladesh", prefix: "+880", placeholder: "1712345678" },
  { id: "BT", flag: "????", label: "Bhutan", prefix: "+975", placeholder: "17123456" },
  { id: "AE", flag: "????", label: "United Arab Emirates", prefix: "+971", placeholder: "501234567" },
  { id: "QA", flag: "????", label: "Qatar", prefix: "+974", placeholder: "33123456" },
  { id: "SA", flag: "????", label: "Saudi Arabia", prefix: "+966", placeholder: "501234567" },
  { id: "GB", flag: "????", label: "United Kingdom", prefix: "+44", placeholder: "7700900123" },
  { id: "US", flag: "????", label: "United States / Canada", prefix: "+1", placeholder: "4155550123" },
  { id: "AU", flag: "????", label: "Australia", prefix: "+61", placeholder: "412345678" },
  { id: "SG", flag: "????", label: "Singapore", prefix: "+65", placeholder: "81234567" },
  { id: "MY", flag: "????", label: "Malaysia", prefix: "+60", placeholder: "123456789" },
  { id: "OTHER", flag: "??", label: "Other country", prefix: "", placeholder: "+14155550123" },
] as const;

function CafeLoyaltySheet({
  cafeName, programName, programType, stampGoal, pointsToReward, name, phone, message, membership, joining, stage, onClose, onPhoneChange, onNameChange, onSubmit,
}: {
  cafeName: string;
  programName: string;
  programType: 'rewards' | 'points' | 'stamps';
  stampGoal: number;
  pointsToReward: number;
  name: string;
  phone: string;
  message: string;
  membership: LoyaltyMembership | null;
  joining: boolean;
  stage: "join" | "card";
  onClose: () => void;
  onPhoneChange: (phone: string) => void;
  onNameChange: (name: string) => void;
  onSubmit: (event: FormEvent<HTMLFormElement>, formattedPhone: string) => void;
}) {
  const activeMembership = membership ?? { memberId: '', stampCount: 0, stampGoal, rewardsRedeemed: 0, rewardBalance: '0', isActive: true };
  const [countryId, setCountryId] = useState<(typeof loyaltyPhoneCountries)[number]["id"]>("NP");
  const country = loyaltyPhoneCountries.find((item) => item.id === countryId) ?? loyaltyPhoneCountries[0];
  const [qrImage, setQrImage] = useState("");
  useEffect(() => {
    if (stage !== "card" || !activeMembership.memberId) {
      setQrImage("");
      return;
    }
    let active = true;
    void QRCode.toDataURL(`T2C-LOYALTY:${activeMembership.memberId}`, {
      width: 260,
      margin: 1,
      color: { dark: "#102644", light: "#ffffff" },
    }).then((image) => { if (active) setQrImage(image); });
    return () => { active = false; };
  }, [activeMembership.memberId, stage]);
  return <div className="fixed inset-0 z-[120]" role="presentation">
    <button className="absolute inset-0 w-full border-0 bg-[#21130eb8]" type="button" aria-label="Close rewards" onClick={onClose} />
    <section className="absolute inset-x-0 bottom-0 mx-auto grid max-w-[560px] max-h-[min(80dvh,620px)] w-full gap-3 overflow-y-auto rounded-t-[24px] bg-[#fffdf9] px-[22px] pb-7 pt-[22px] shadow-[0_-20px_56px_#21130e2b] max-[380px]:px-[18px]" role="dialog" aria-modal="true" aria-labelledby="cafe-loyalty-sheet-title">
      <span className="mx-auto mb-1.5 block h-1 w-[38px] rounded-full bg-[#d7d0c7]" aria-hidden="true" />
      <button className="absolute right-3 top-3 grid size-9 place-items-center rounded-full border-0 bg-transparent [color:var(--cafe-ink)]" type="button" onClick={onClose} aria-label="Close rewards" autoFocus={stage === "card"}><X size={20} /></button>
      {stage === "join" ? <form className="grid gap-3.5" onSubmit={(event) => onSubmit(event, country.prefix ? `${country.prefix}${phone.replace(/\D/g, "")}` : phone)}>
        <span className="grid size-[46px] place-items-center rounded-full bg-[#f7eadc] [color:var(--cafe-brand)]" aria-hidden="true"><Coffee size={24} /></span>
        <Heading as="h2" variant="section-title" id="cafe-loyalty-sheet-title">Join {programName}</Heading>
        <Text as="p" variant="body" className="-mt-2">Enter your name and phone number to join and keep one loyalty card with {cafeName}.</Text>
        <label className="grid gap-2 type-label">Full name<input className="min-h-12 rounded-[11px] border border-[#dcd1c2] px-3 [color:var(--cafe-ink)]" autoFocus value={name} onChange={(event) => onNameChange(event.target.value)} autoComplete="name" placeholder="Your name" /></label>
        <label className="grid gap-2 type-label">Mobile number
          <span className="flex min-h-12 overflow-hidden rounded-[11px] border border-[#dcd1c2] bg-white">
            <select className="w-28 shrink-0 border-0 border-r border-[#e8dfd4] bg-white px-2 type-label [color:var(--cafe-ink)]" aria-label="Country code" value={countryId} onChange={(event) => setCountryId(event.target.value as typeof countryId)}>
              {loyaltyPhoneCountries.map((item) => <option key={item.id} value={item.id}>{item.flag} {item.label} ({item.prefix || "E.164"})</option>)}
            </select>
            <input className="min-h-12 w-full border-0 px-3 [color:var(--cafe-ink)]" autoFocus value={phone} onChange={(event) => onPhoneChange(event.target.value)} type="tel" inputMode="tel" autoComplete="tel-national" placeholder={country.placeholder} required />
          </span>
        </label>
        <button className="min-h-10 rounded-[10px] border-0 bg-[var(--cafe-brand)] px-3 type-label text-white" type="submit" disabled={joining}>{joining ? "Opening your card." : "Continue"}</button>
        <Text as="small" variant="caption" className="text-center">Already a member? Enter the same number to open your card.</Text>
        {message ? <Text as="p" variant="label" role="status" className="text-center [color:var(--cafe-brand)]">{message}</Text> : null}
      </form> : <div className="grid gap-3.5">
        <Heading as="h2" variant="section-title" id="cafe-loyalty-sheet-title">{programName}</Heading>
        {programType === 'stamps' ? <><Text as="p" variant="label">{activeMembership.stampCount} of {activeMembership.stampGoal} stamps</Text><div className="flex flex-wrap gap-2 py-1 max-[380px]:gap-1.5" aria-label={`${activeMembership.stampCount} of ${activeMembership.stampGoal} stamps collected`}>{Array.from({ length: activeMembership.stampGoal }, (_, index) => <span className={`grid size-[42px] place-items-center rounded-full border-2 border-dashed border-[#d8d0c6] [color:#b7afa5] max-[380px]:size-[39px] ${index < activeMembership.stampCount ? "border-[var(--cafe-brand)] bg-[var(--cafe-brand)] text-white" : ""}`} key={index}><Coffee size={18} /></span>)}</div></> : <Text as="p" variant="label">{programType === 'points' ? `${Number(activeMembership.rewardBalance || 0).toFixed(0)} of ${pointsToReward} points` : `Rs. ${Number(activeMembership.rewardBalance || 0).toFixed(2)} ${programName}`}</Text>}
        <div className="grid gap-1 border-t border-[var(--cafe-line)] pt-3.5"><Text as="small" variant="caption" className="uppercase">Member ID</Text><Text as="span" variant="label" className="[overflow-wrap:anywhere]">{activeMembership.memberId}</Text></div>
        <Text as="p" variant="supporting">Show this card at {cafeName} to collect {programType === 'stamps' ? 'a stamp' : programType === 'points' ? 'points' : 'rewards'}.</Text>
        <div className="grid grid-cols-[116px_minmax(0,1fr)] items-center gap-3 border-t border-[var(--cafe-line)] pt-3.5 max-[380px]:grid-cols-[102px_minmax(0,1fr)] max-[380px]:gap-2.5">
          <div className="grid size-[116px] place-items-center overflow-hidden rounded-xl border border-[#e2d7c8] bg-white text-center type-caption [color:var(--cafe-muted)] max-[380px]:size-[102px]">{qrImage ? <img className="size-full object-contain" src={qrImage} alt={`Rewards QR code for ${activeMembership.memberId}`} /> : <span>Preparing QR.</span>}</div>
          <div className="grid gap-2">
            <Text as="p" variant="supporting">Scan at {cafeName} to collect {programType === 'stamps' ? 'a stamp' : programType === 'points' ? 'points' : 'rewards'}.</Text>
            <button className="flex min-h-9 items-center justify-center gap-2 rounded-[9px] border border-black bg-black px-2 type-label text-white disabled:cursor-not-allowed" type="button" disabled title="Wallet pass setup is coming next"><FaApple aria-hidden="true" /> Add to Apple Wallet</button>
            <button className="flex min-h-9 items-center justify-center gap-2 rounded-[9px] border border-[#d6d6d6] bg-white px-2 type-label [color:#292929] disabled:cursor-not-allowed max-[380px]:type-caption" type="button" disabled title="Wallet pass setup is coming next"><img className="size-4 object-contain" src={socialIconAssets.googleReview} alt="" aria-hidden="true" /> Add to Google Wallet</button>
          </div>
        </div>
        <Text as="small" variant="supporting">Wallet passes will be available after the Apple and Google pass setup is complete.</Text>
      </div>}
    </section>
  </div>;
}

export function PublicHospitalityProfile() {
  const identifier =
    window.location.pathname.match(/^\/venue\/([^/]+)/)?.[1] || "";
  const publicParams = new URLSearchParams(window.location.search);
  // Older printed table QRs used `table`; current QRs use the common tracked
  // `source` parameter. Accept both so a caf� never has to reprint a table code.
  const touchpointSource = publicParams.get("source") || publicParams.get("table") || "public_profile";
  const entryChannel = publicParams.get("entry") || "";
  const dashboardPreview = publicParams.get("preview") === "dashboard" ? "dashboard" : "";
  const feedbackSource = entryChannel ? `${touchpointSource}:${entryChannel}` : touchpointSource;
  const tableIdentifier = publicParams.get("order") === "1" ? touchpointSource : "";
  const [venue, setVenue] = useState<Venue | null>(null);
  const [orderItems, setOrderItems] = useState<Array<{ id: string; menuItemId: string; name: string; price: string; quantity: number; variant?: string; addOns?: string[]; spiceLevel?: string }>>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [orderName, setOrderName] = useState("");
  const [orderMessage, setOrderMessage] = useState("");
  const [orderSent, setOrderSent] = useState(false);
  const [tableOrders, setTableOrders] = useState<PublicTableOrder[]>([]);
  const [placingOrder, setPlacingOrder] = useState(false);
  const [callingWaiter, setCallingWaiter] = useState(false);
  const [waiterCallMessage, setWaiterCallMessage] = useState("");
  const [tableSessionId, setTableSessionId] = useState("");
  const [tableAccessCode, setTableAccessCode] = useState("");
  const [tableAccessOpen, setTableAccessOpen] = useState(false);
  const [tableAccessMessage, setTableAccessMessage] = useState("");
  const [unlockingTable, setUnlockingTable] = useState(false);
  const [selectedVariant, setSelectedVariant] = useState("");
  const [selectedAddOns, setSelectedAddOns] = useState<string[]>([]);
  const [selectedSpiceLevel, setSelectedSpiceLevel] = useState("");
  const [loadError, setLoadError] = useState(false);
  const activeTab = usePublicCafeUIStore((state) => state.activeTab);
  const feedback = usePublicCafeUIStore((state) => state.feedback);
  const selectedCategory = usePublicCafeUIStore((state) => state.selectedCategory);
  const menuSearch = usePublicCafeUIStore((state) => state.menuSearch);
  const shareMessage = usePublicCafeUIStore((state) => state.shareMessage);
  const sendingFeedback = usePublicCafeUIStore((state) => state.sendingFeedback);
  const feedbackMessage = usePublicCafeUIStore((state) => state.feedbackMessage);
  const selectedMenuItem = usePublicCafeUIStore((state) => state.selectedMenuItem);
  const loyaltySheet = usePublicCafeUIStore((state) => state.loyaltySheet);
  const loyaltyPhone = usePublicCafeUIStore((state) => state.loyaltyPhone);
  const loyaltyName = usePublicCafeUIStore((state) => state.loyaltyName);
  const joiningLoyalty = usePublicCafeUIStore((state) => state.joiningLoyalty);
  const loyaltyMessage = usePublicCafeUIStore((state) => state.loyaltyMessage);
  const loyaltyMembership = usePublicCafeUIStore((state) => state.loyaltyMembership);
  const resetPublicCafeUI = usePublicCafeUIStore((state) => state.reset);
  const setActiveTab = usePublicCafeUIStore((state) => state.setActiveTab);
  const setFeedback = usePublicCafeUIStore((state) => state.setFeedback);
  const setSelectedCategory = usePublicCafeUIStore((state) => state.setSelectedCategory);
  const setMenuSearch = usePublicCafeUIStore((state) => state.setMenuSearch);
  const setShareMessage = usePublicCafeUIStore((state) => state.setShareMessage);
  const setSendingFeedback = usePublicCafeUIStore((state) => state.setSendingFeedback);
  const setFeedbackMessage = usePublicCafeUIStore((state) => state.setFeedbackMessage);
  const setSelectedMenuItem = usePublicCafeUIStore((state) => state.setSelectedMenuItem);
  const setLoyaltySheet = usePublicCafeUIStore((state) => state.setLoyaltySheet);
  const setLoyaltyPhone = usePublicCafeUIStore((state) => state.setLoyaltyPhone);
  const setLoyaltyName = usePublicCafeUIStore((state) => state.setLoyaltyName);
  const setJoiningLoyalty = usePublicCafeUIStore((state) => state.setJoiningLoyalty);
  const setLoyaltyMessage = usePublicCafeUIStore((state) => state.setLoyaltyMessage);
  const setLoyaltyMembership = usePublicCafeUIStore((state) => state.setLoyaltyMembership);
  const detailRef = useRef<HTMLElement>(null);
  const orderingAvailable = Boolean(venue?.ordering?.enabled && tableIdentifier);
  const tableSessionStorageKey = `tap2connect:table-session:v1:${identifier}:${tableIdentifier}`;
  const tableAccessGranted = orderingAvailable && Boolean(tableSessionId);
  function requestTableAccess() { if (!tableAccessGranted) setTableAccessOpen(true); }
  const refreshTableOrders = useCallback(async () => {
    if (!tableAccessGranted) {
      setTableOrders([]);
      return;
    }
    try {
      const result = await apiFetch<{ orders: PublicTableOrder[] }>(
        `/api/venue/${identifier}/table-orders/${queryString({ table: tableIdentifier, session: tableSessionId })}`,
      );
      setTableOrders(result.orders);
    } catch {
      // The session may have been closed after payment. Keep the last known
      // order state on screen rather than surfacing a technical error to guests.
    }
  }, [identifier, tableAccessGranted, tableIdentifier, tableSessionId]);
  function addOrderItem(item: Item, options: { variant?: string; addOns?: string[]; spiceLevel?: string } = {}) { if (!tableAccessGranted) { requestTableAccess(); return; } const itemId = String(item.id || ''); if (!itemId) return; setOrderSent(false); const id = `${itemId}:${options.variant || ''}:${[...(options.addOns || [])].sort().join('|')}:${options.spiceLevel || ''}`; const variantPrice = item.priceVariants?.find((variant) => variant.label === options.variant)?.price || item.price; const extras = (options.addOns || []).reduce((total, name) => total + Number(item.addOns?.find((addOn) => addOn.name === name)?.price || 0), 0); const price = (Number(variantPrice) + extras).toFixed(2); setOrderItems((rows) => { const current = rows.find((row) => row.id === id); return current ? rows.map((row) => row.id === id ? { ...row, quantity: row.quantity + 1 } : row) : [...rows, { id, menuItemId: itemId, name: item.name, price, quantity: 1, ...options }] }); setSelectedMenuItem(null); }
  async function unlockTableOrdering() { if (tableAccessCode.trim().length !== 6) { setTableAccessMessage('Enter the six-digit code from your waiter.'); return; } setUnlockingTable(true); setTableAccessMessage(''); try { const result = await apiFetch<{ session: { publicIdentifier: string; expiresAt: string } }>(`/api/venue/${identifier}/table-session/`, { method: 'POST', body: jsonBody({ table: tableIdentifier, code: tableAccessCode.trim() }) }); setTableSessionId(result.session.publicIdentifier); sessionStorage.setItem(tableSessionStorageKey, JSON.stringify(result.session)); setTableAccessCode(''); setTableAccessOpen(false); } catch (reason) { setTableAccessMessage(displayError(reason)); } finally { setUnlockingTable(false); } }
  async function placeOrder() { if (!orderItems.length) return; if (!tableAccessGranted) { requestTableAccess(); return; } setPlacingOrder(true); setOrderMessage(''); try { await apiFetch(`/api/venue/${identifier}/orders/`, { method: 'POST', body: jsonBody({ table: tableIdentifier, session: tableSessionId, customerName: orderName, items: orderItems.map(({ menuItemId, quantity, variant, addOns, spiceLevel }) => ({ id: menuItemId, quantity, variant, addOns, spiceLevel })) }) }); setOrderItems([]); setOrderSent(true); void refreshTableOrders(); } catch (reason) { setOrderMessage(displayError(reason)); } finally { setPlacingOrder(false) } }
  async function callWaiter() { if (!tableIdentifier) return; if (!tableAccessGranted) { requestTableAccess(); return; } setCallingWaiter(true); setWaiterCallMessage(''); try { await apiFetch(`/api/venue/${identifier}/waiter-call/`, { method: 'POST', body: jsonBody({ table: tableIdentifier, session: tableSessionId }) }); setWaiterCallMessage('A waiter has been notified for your table.'); } catch (reason) { setWaiterCallMessage(displayError(reason)); } finally { setCallingWaiter(false) } }
  useEffect(() => {
    resetPublicCafeUI(feedbackSource, new URLSearchParams(window.location.search).get("tab") === "menu" ? "menu" : "home");
  }, [feedbackSource, resetPublicCafeUI]);
  useEffect(() => {
    if (!tableIdentifier) { setTableSessionId(''); return; }
    try {
      const stored = JSON.parse(sessionStorage.getItem(tableSessionStorageKey) || '{}') as { publicIdentifier?: string; expiresAt?: string };
      if (stored.publicIdentifier && stored.expiresAt && new Date(stored.expiresAt).getTime() > Date.now()) setTableSessionId(stored.publicIdentifier);
      else sessionStorage.removeItem(tableSessionStorageKey);
    } catch { sessionStorage.removeItem(tableSessionStorageKey); }
  }, [tableIdentifier, tableSessionStorageKey]);
  useEffect(() => {
    if (!tableAccessGranted) return;
    void refreshTableOrders();
    const interval = window.setInterval(() => void refreshTableOrders(), 15000);
    return () => window.clearInterval(interval);
  }, [refreshTableOrders, tableAccessGranted]);
  useEffect(() => {
    if (!selectedMenuItem) return;
    setSelectedVariant(selectedMenuItem.priceVariants?.[0]?.label || ''); setSelectedAddOns([]); setSelectedSpiceLevel(selectedMenuItem.spiceLevels?.[0] || '');
    const previousFocus = document.activeElement as HTMLElement | null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    detailRef.current?.querySelector<HTMLButtonElement>("button")?.focus();
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setSelectedMenuItem(null);
      if (event.key === "Tab") { event.preventDefault(); detailRef.current?.querySelector<HTMLButtonElement>("button")?.focus(); }
    };
    document.addEventListener("keydown", handleKey);
    return () => { document.removeEventListener("keydown", handleKey); document.body.style.overflow = previousOverflow; previousFocus?.focus(); };
  }, [selectedMenuItem, setSelectedMenuItem]);
  useEffect(() => {
    if (loyaltySheet === "closed") return;
    const previousFocus = document.activeElement as HTMLElement | null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setLoyaltySheet("closed");
    };
    document.addEventListener("keydown", handleKey);
    return () => { document.removeEventListener("keydown", handleKey); document.body.style.overflow = previousOverflow; previousFocus?.focus(); };
  }, [loyaltySheet, setLoyaltySheet]);
  const track = useCallback((eventType: string, destination: string, detail = "") => {
    void apiFetch(`/api/venue/${identifier}/track/`, {
      method: "POST",
      body: jsonBody({ eventType, destination, detail, source: touchpointSource, entry: entryChannel }),
    }).catch(() => undefined);
  }, [entryChannel, identifier, touchpointSource]);
  useEffect(() => {
    apiFetch<Venue>(`/api/venue/${identifier}/${queryString({ source: touchpointSource, entry: entryChannel, preview: dashboardPreview })}`)
      .then(setVenue)
      .catch(() => setLoadError(true));
  }, [dashboardPreview, entryChannel, identifier, touchpointSource]);
  useEffect(() => {
    if (!venue?.loyalty?.enabled) return;
    const storageKey = `tap2connect:loyalty:${identifier}`;
    const savedMemberId = window.localStorage.getItem(storageKey);
    if (!savedMemberId) return;
    let cancelled = false;
    void fetch(apiHref(`/api/venue/${identifier}/loyalty/card/${encodeURIComponent(savedMemberId)}/`), {
      credentials: "include",
      headers: { Accept: "application/json" },
    }).then(async (response) => {
      if (!response.ok) {
        if (response.status === 404) window.localStorage.removeItem(storageKey);
        return;
      }
      const payload = await response.json() as { membership: LoyaltyMembership };
      if (!cancelled) setLoyaltyMembership(payload.membership);
    }).catch(() => undefined);
    return () => { cancelled = true; };
  }, [identifier, setLoyaltyMembership, venue?.loyalty?.enabled]);
  if (!venue)
    return (
      <main className={`hospitality-public-state ${workspaceStyleHospitalityPublicState}`}>{loadError ? "This caf� profile could not be loaded. Please refresh to try again." : "Loading caf� profile."}</main>
    );
  async function submitFeedback(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (sendingFeedback) return;
    if (feedback.rating < 1) {
      setFeedbackMessage("Please select a star rating before submitting.");
      return;
    }
    setSendingFeedback(true);
    try {
      await apiFetch(`/api/venue/${identifier}/feedback/`, {
        method: "POST",
        body: jsonBody(feedback),
      });
      setFeedbackMessage("Thank you for your feedback.");
      setFeedback(newCafeFeedbackDraft(feedbackSource));
    } catch (reason) {
      setFeedbackMessage(displayError(reason));
    } finally {
      setSendingFeedback(false);
    }
  }
  async function joinLoyalty(event: FormEvent<HTMLFormElement>, formattedPhone = loyaltyPhone) {
    event.preventDefault();
    if (joiningLoyalty) return;
    setJoiningLoyalty(true);
    setLoyaltyMessage("");
    try {
      const response = await apiFetch<{ created: boolean; membership: LoyaltyMembership }>(`/api/venue/${identifier}/loyalty/join/`, {
        method: "POST",
        body: jsonBody({ name: loyaltyName, phone: formattedPhone, source: touchpointSource, entry: entryChannel }),
      });
      setLoyaltyMembership(response.membership);
      window.localStorage.setItem(`tap2connect:loyalty:${identifier}`, response.membership.memberId);
      setLoyaltyMessage(response.created ? "Your rewards card is ready." : "Welcome back - your rewards card is ready.");
      setLoyaltySheet("card");
    } catch (reason) {
      setLoyaltyMessage(displayError(reason));
    } finally {
      setJoiningLoyalty(false);
    }
  }
  const searchTerm = menuSearch.trim().toLocaleLowerCase();
  const menuCategories = venue.categories
    .filter((category) => selectedCategory === null || category.slug === selectedCategory)
    .map((category) => ({
      ...category,
      items: (category.items || []).filter((item) => !searchTerm || `${item.name} ${item.description}`.toLocaleLowerCase().includes(searchTerm)),
    }))
    .filter((category) => category.items?.length);
  const availableMenuItems = venue.categories.flatMap((category) =>
    (category.items || [])
      .filter((entry) => entry.isAvailable !== false)
      .map((entry) => ({ ...entry, categoryName: category.name })),
  );
  const specialItems = availableMenuItems.filter((entry) => itemIsTodaySpecial(entry));
  const loyaltyProgram = venue.loyalty ?? {
    enabled: false,
    programName: `${venue.organization.name} Rewards`,
    programType: 'rewards' as const,
    stampGoal: 5,
    pointsToReward: 100,
    pointsPerCurrency: '1.00',
  };
  const today = new Intl.DateTimeFormat('en-US', { weekday: 'long', timeZone: 'Asia/Kathmandu' }).format(new Date()).toLowerCase();
  const todaySchedule = venue.venue.openingSchedule?.[today];
  const todayHours = todaySchedule
    ? (todaySchedule.closed || !todaySchedule.intervals.length ? 'Closed today' : todaySchedule.intervals.map((interval) => `${interval.start}-${interval.end}`).join(', '))
    : venue.venue.openingHours || 'View weekly hours';
  const todayLabel = todaySchedule ? (todaySchedule.closed || !todaySchedule.intervals.length ? 'Closed today' : 'Open today') : 'Hours';
  const hoursStatusClass = todaySchedule ? (todaySchedule.closed || !todaySchedule.intervals.length ? 'is-closed' : 'is-open') : 'is-neutral';
  const isClosedToday = Boolean(todaySchedule?.closed || (todaySchedule && !todaySchedule.intervals.length));
  const scheduleEntries = Object.entries(venue.venue.openingSchedule || {});
  const scheduleShapes = scheduleEntries.map(([, value]) => JSON.stringify(value));
  const hasVariableHours = scheduleEntries.length > 1 && new Set(scheduleShapes).size > 1;
  const initials = venue.organization.name.split(/\s+/).slice(0, 2).map((word) => word[0]).join("");
  const socialPriority: Record<string, number> = { instagram: 0, tiktok: 1, facebook: 2 };
  const socialLinks = [...venue.links].sort((left, right) =>
    (socialPriority[left.link_type] ?? 99) - (socialPriority[right.link_type] ?? 99)
  );
  const hasCover = Boolean(venue.venue.coverImage);
  const openMenu = () => { setActiveTab("menu"); track("menu_open", "menu"); };
  async function shareProfile() {
    try {
      if (navigator.share) await navigator.share({ title: venue!.organization.name, url: window.location.href });
      else { await navigator.clipboard.writeText(window.location.href); setShareMessage("Profile link copied"); }
    } catch (error) {
      if (!(error instanceof DOMException && error.name === "AbortError")) setShareMessage("Copy the page address to share this profile.");
    }
  }
  function saveContact() {
    if (!venue) return;
    const contactVenue = venue;
    const escapeVCard = (value: string) => value.replace(/\\/g, "\\\\").replace(/\n/g, "\\n").replace(/;/g, "\\;").replace(/,/g, "\\,");
    const lines = [
      "BEGIN:VCARD", "VERSION:3.0", `FN:${escapeVCard(contactVenue.organization.name)}`,
      contactVenue.venue.phone ? `TEL;TYPE=WORK,VOICE:${escapeVCard(contactVenue.venue.phone)}` : "",
      contactVenue.venue.email ? `EMAIL;TYPE=WORK:${escapeVCard(contactVenue.venue.email)}` : "",
      contactVenue.venue.website ? `URL:${escapeVCard(contactVenue.venue.website)}` : "",
      contactVenue.venue.address ? `ADR;TYPE=WORK:;;${escapeVCard(contactVenue.venue.address)};;;` : "",
      "END:VCARD",
    ].filter(Boolean).join("\r\n");
    const link = document.createElement("a");
    link.href = URL.createObjectURL(new Blob([lines], { type: "text/vcard;charset=utf-8" }));
    link.download = `${contactVenue.organization.name.toLowerCase().replace(/[^a-z0-9]+/g, "-") || "cafe"}.vcf`;
    link.click();
    URL.revokeObjectURL(link.href);
    setShareMessage("Contact card downloaded");
  }
  return (
    <main className={`mx-auto my-[18px] min-h-screen w-full max-w-[560px] rounded-[26px] border border-[var(--cafe-line)] bg-[#fffdf8] [color:var(--cafe-ink)] [--cafe-ink:#34160d] [--cafe-muted:#6d7180] [--cafe-line:#e8e1d7] shadow-[0_12px_45px_#38201612] max-[560px]:my-0 max-[560px]:min-h-dvh max-[560px]:rounded-none max-[560px]:border-0 max-[560px]:shadow-none [&_:focus-visible]:outline-2 [&_:focus-visible]:outline-offset-2 [&_:focus-visible]:outline-[#bd8445] ${activeTab === "menu" ? "max-[520px]:pb-[78px]" : ""}`} style={{ "--cafe-brand": /^#[0-9a-f]{6}$/i.test(venue.venue.primaryColor) ? venue.venue.primaryColor : "#3e5948" } as CSSProperties}>
      <header className="relative pb-2 text-left">
        <div className="absolute inset-x-5 top-5 z-[2] flex justify-between max-[560px]:inset-x-[17px] max-[560px]:top-[17px]">
          <button className="grid size-[46px] place-items-center rounded-full border-0 bg-[#fffdfa] [color:var(--cafe-ink)] shadow-[0_8px_24px_#32170d26] max-[560px]:size-[42px]" type="button" aria-label="Back to caf� home" onClick={() => { setActiveTab("home"); setSelectedCategory(null); }}><ArrowLeft size={24} /></button>
          <span className="flex gap-2">{tableAccessGranted ? <button className="relative grid size-[46px] place-items-center rounded-full border-0 bg-[#fffdfa] [color:var(--cafe-ink)] shadow-[0_8px_24px_#32170d26] max-[560px]:size-[42px]" type="button" aria-label="View order" onClick={() => setCartOpen(true)}><ShoppingCart size={24} /><Text as="span" variant="label" className="absolute -right-[7px] -top-[7px] grid size-[23px] place-items-center rounded-full border-2 border-white bg-[#1261d8] text-white">{orderItems.reduce((total, item) => total + item.quantity, 0)}</Text></button> : null}<button className="grid size-[46px] place-items-center rounded-full border-0 bg-[#fffdfa] [color:var(--cafe-ink)] shadow-[0_8px_24px_#32170d26] max-[560px]:size-[42px]" type="button" aria-label="Share caf� profile" onClick={() => void shareProfile()}><Share2 size={24} /></button></span>
        </div>
        {shareMessage ? <Text as="p" variant="caption" role="status" className="absolute right-4 top-[68px] z-[3] rounded-lg bg-white px-3 py-2">{shareMessage}</Text> : null}
        {hasCover ? <img className="block h-[250px] w-full object-cover [border-radius:0_0_52%_8%/0_0_9%_5%] max-[560px]:h-[170px] max-[410px]:h-40" src={venue.venue.coverImage} alt={`${venue.organization.name} caf�`} fetchPriority="high" /> : null}
        <div className={`px-7 max-[560px]:px-[22px] max-[410px]:px-[18px] ${hasCover ? "" : "pt-[70px]"}`}>
          {venue.venue.logo ? <img className={`relative mb-2 flex size-[106px] items-center justify-center rounded-full border-[6px] border-[#fffcf5] bg-[var(--cafe-brand)] object-contain text-white shadow-[0_3px_9px_#38201625] max-[560px]:size-[92px] max-[410px]:size-[86px] ${hasCover ? "-mt-[92px] max-[560px]:-mt-[46px] max-[410px]:-mt-[43px]" : "mt-0"}`} src={venue.venue.logo} alt="" /> : <span className={`relative mb-2 flex size-[106px] items-center justify-center rounded-full border-[6px] border-[#fffcf5] bg-[var(--cafe-brand)] [font-family:Georgia,serif] [font-size:38px] text-white shadow-[0_3px_9px_#38201625] max-[560px]:size-[92px] max-[410px]:size-[86px] ${hasCover ? "-mt-[92px] max-[560px]:-mt-[46px] max-[410px]:-mt-[43px]" : "mt-0"}`} aria-hidden="true">{initials}</span>}
          <div><Heading as="h1" variant="page-title" className="mb-[5px] [overflow-wrap:anywhere]">{venue.organization.name}</Heading>
          {venue.venue.address ? <Text as="p" variant="supporting" className="flex items-start gap-[7px]"><MapPin className="mt-0.5 shrink-0" size={18} />{venue.venue.address}</Text> : null}
          {venue.organization.slogan ? <Text as="p" variant="body" className="mt-1.5 hidden items-center gap-2 max-[560px]:flex"><Leaf className="shrink-0 [color:var(--cafe-brand)]" size={17} />{venue.organization.slogan}</Text> : null}</div>
        </div>
        <div className="w-full px-6 pb-[5px] pt-4 max-[560px]:px-[22px] max-[560px]:pb-1 max-[560px]:pt-3.5 max-[410px]:px-[18px]">
          <div className="grid w-full grid-cols-2 gap-3.5">
            {venue.venue.phone ? <a className="flex min-h-11 min-w-0 items-center justify-center gap-2.5 rounded-[14px] border-0 bg-[var(--cafe-brand)] px-2.5 py-2 no-underline text-white shadow-[0_10px_22px_color-mix(in_srgb,var(--cafe-brand)_18%,transparent)]" href={`tel:${venue.venue.phone}`} onClick={() => track("social_click", "call")}><Phone size={20} />Call</a> : null}
            <button className="flex min-h-11 min-w-0 items-center justify-center gap-2.5 rounded-[14px] border-2 border-[var(--cafe-brand)] bg-[#fffdf8] px-2.5 py-2 [color:var(--cafe-brand)]" type="button" onClick={saveContact}><UserPlus size={20} />Save contact</button>
          </div>
        </div>
      </header>
      <nav className="sticky top-0 z-20 mx-5 grid grid-cols-2 border-b border-[#e8e1d7] bg-[#fffdf8] [&>button]:min-h-11 [&>button]:type-label [&>button]:border-b-2 [&>button]:border-transparent [&>button[aria-pressed=true]]:border-[var(--cafe-brand)]">
        <button
          aria-pressed={activeTab === "home"}
          className={activeTab === "home" ? "is-active" : ""}
          onClick={() => setActiveTab("home")}
        >
          Overview
        </button>
        <button
          aria-pressed={activeTab === "menu"}
          className={activeTab === "menu" ? "is-active" : ""}
          onClick={openMenu}
        >
          Menu
        </button>
      </nav>
      {activeTab === "home" ? (
        <section className="grid gap-4 px-4 py-3">
          {specialItems.length ? <section className="min-w-0" aria-labelledby="cafe-specials-title">
            <div className="mb-2"><Heading as="h2" variant="section-title" id="cafe-specials-title">Our Specials</Heading></div>
            <div className="flex gap-2 overflow-x-auto">
              {specialItems.map((entry) => <button type="button" className="w-24 shrink-0 overflow-hidden rounded-xl [&>img]:h-14 [&>img]:w-full [&>img]:object-cover" aria-label={`View details for ${entry.name}`} key={entry.id ?? `${entry.categoryName}:${entry.name}`} onClick={() => { setSelectedMenuItem(entry); track("menu_item_click", "special", entry.name); }}>
                {entry.image ? <img src={entry.image} alt="" loading="lazy" /> : <span className="grid h-14 place-items-center bg-[#f0e8dc]"><Utensils size={24} /></span>}
              </button>)}
            </div>
          </section> : null}
          {loyaltyProgram.enabled ? <CafeLoyaltyPanel
            programName={loyaltyProgram.programName}
            programType={loyaltyProgram.programType}
        stampGoal={loyaltyProgram.stampGoal}
        pointsToReward={loyaltyProgram.pointsToReward}
        pointsPerCurrency={loyaltyProgram.pointsPerCurrency}
            hasCard={Boolean(loyaltyMembership)}
            onJoin={() => { setLoyaltyMessage(""); setLoyaltySheet(loyaltyMembership ? "card" : "join"); }}
          /> : null}
          {(scheduleEntries.length || venue.venue.openingHours) ? (hasVariableHours ? <details className="overflow-hidden rounded-2xl border border-[#e6ded4] bg-[#fffdf9] shadow-[0_2px_8px_#38201608]">
            <summary className="flex min-h-[74px] cursor-pointer list-none items-center gap-3 px-4 py-3 [&::-webkit-details-marker]:hidden"><span aria-hidden="true" className={`size-3 shrink-0 rounded-full border-[3px] border-[#fffaf4] shadow-[0_0_0_2px] ${hoursStatusClass === "is-open" ? "bg-[#238b57] [color:#238b5738]" : hoursStatusClass === "is-closed" ? "bg-[#c24c42] [color:#c24c4238]" : "bg-[#8d867c] [color:#8d867c38]"}`} /><span className="grid min-w-[66px] gap-0.5"><Text as="small" variant="caption" className="uppercase">Today</Text><Text as="span" variant="label">{isClosedToday ? "Closed" : todaySchedule ? "Open" : todayLabel}</Text>{!isClosedToday ? <Text as="span" variant="supporting">{todayHours}</Text> : null}</span><span className="ml-auto inline-flex min-h-10 items-center gap-1 rounded-full bg-[var(--cafe-brand)] px-3 type-label text-white">View weekly hours <ChevronRight size={18} /></span></summary>
            {scheduleEntries.length ? <dl className="m-0 border-t border-[var(--cafe-line)] px-4 pb-3.5 pt-3"><Text as="span" variant="caption" className="mb-2 uppercase">Weekly hours</Text>{openingScheduleRows(venue.venue.openingSchedule).map((row) => <div className="flex justify-between gap-4 py-1 type-supporting" key={row.label}><dt>{row.label}</dt><dd className="m-0 text-right">{row.value}</dd></div>)}</dl> : <Text as="p" variant="supporting" className="border-t border-[var(--cafe-line)] px-4 py-3.5 whitespace-pre-line">{venue.venue.openingHours}</Text>}
          </details> : <div className="flex min-h-14 items-center gap-3 rounded-2xl border border-[#e6ded4] bg-[#fffdf9] px-4 py-3 shadow-[0_2px_8px_#38201608]"><span aria-hidden="true" className={`size-3 shrink-0 rounded-full border-[3px] border-[#fffaf4] shadow-[0_0_0_2px] ${hoursStatusClass === "is-open" ? "bg-[#238b57] [color:#238b5738]" : hoursStatusClass === "is-closed" ? "bg-[#c24c42] [color:#c24c4238]" : "bg-[#8d867c] [color:#8d867c38]"}`} /><span className="grid gap-0.5"><Text as="span" variant="label">{todayLabel}</Text><Text as="span" variant="supporting">{todayHours}</Text></span></div>) : null}
          {(venue.venue.email || venue.venue.whatsapp || venue.venue.website || venue.links.length > 0) ? <div className="rounded-2xl border border-[#e6ded4] bg-white px-2.5 py-4"><div className="grid auto-cols-[calc((100%-30px)/4)] grid-flow-col gap-2.5 overflow-x-auto snap-x [&>a]:snap-start [&>a]:flex [&>a]:flex-col [&>a]:items-center [&>a]:gap-2 [&>a]:type-caption [&>a]:no-underline">
            {venue.venue.whatsapp && !socialLinks.some((link) => link.link_type === 'whatsapp') ? <a href={`https://wa.me/${venue.venue.whatsapp.replace(/\D/g, "")}`} onClick={() => track("social_click", "whatsapp")} target="_blank" rel="noreferrer"><span className="grid size-12 place-items-center rounded-full bg-[#f4eee6] [color:var(--cafe-brand)] max-[380px]:size-11 [&_img]:size-[30px] [&_img]:object-contain [&_svg]:size-6"><CafeSocialIcon type="whatsapp" /></span>WhatsApp</a> : null}
            {socialLinks.map((link) => (
              <a href={link.value} key={link.id} onClick={() => track("social_click", `social_${link.link_type}`)} target="_blank" rel="noreferrer">
                <span className="grid size-12 place-items-center rounded-full bg-[#f4eee6] [color:var(--cafe-brand)] max-[380px]:size-11 [&_img]:size-[30px] [&_img]:object-contain [&_svg]:size-6"><CafeSocialIcon type={link.link_type} icon={link.icon} /></span>{link.label || link.link_type}
              </a>
            ))}
            {venue.venue.website && !socialLinks.some((link) => link.link_type === 'website') ? <a href={venue.venue.website} onClick={() => track("social_click", "website")} target="_blank" rel="noreferrer"><span className="grid size-12 place-items-center rounded-full bg-[#f4eee6] [color:var(--cafe-brand)] max-[380px]:size-11 [&_img]:size-[30px] [&_img]:object-contain [&_svg]:size-6"><CafeSocialIcon type="website" /></span>Website</a> : null}
            {venue.venue.email && !socialLinks.some((link) => link.link_type === 'email') ? <a href={`mailto:${venue.venue.email}`}><span className="grid size-12 place-items-center rounded-full bg-[#f4eee6] [color:var(--cafe-brand)] max-[380px]:size-11 [&_img]:size-[30px] [&_img]:object-contain [&_svg]:size-6"><CafeSocialIcon type="email" /></span>Email</a> : null}
          </div></div> : null}
          {venue.feedbackEnabled ? <section className="my-2 [&>header]:mb-3 [&>header]:grid [&>header]:gap-2" aria-labelledby="cafe-feedback-title">
              <header>
                <Heading as="h2" variant="section-title" id="cafe-feedback-title">Customer feedback</Heading>
                {venue.rating.count > 0 ? <div className="flex items-center gap-2 type-supporting [&>span]:inline-flex [&>span]:[color:#e69a17]" aria-label={`${venue.rating.average.toFixed(1)} out of 5 from ${venue.rating.count} ${venue.rating.count === 1 ? "rating" : "ratings"}`}>
                  <strong>{venue.rating.average.toFixed(1)}</strong>
                  <span aria-hidden="true">{[1, 2, 3, 4, 5].map((rating) => <Star key={rating} size={18} fill={rating <= Math.round(venue.rating.average) ? "currentColor" : "none"} />)}</span>
                  <small>{venue.rating.count} {venue.rating.count === 1 ? "rating" : "ratings"}</small>
                </div> : null}
              </header>
              <form id="feedback" onSubmit={submitFeedback} className="grid gap-[17px] rounded-[18px] border border-[#dfd7cd] bg-white p-[18px]">
                <div className="grid gap-3">
                  <div><Heading as="h3" variant="card-title">How was your visit?</Heading><Text as="span" variant="supporting">Your feedback is private to this caf�.</Text></div>
                  <div className="flex w-full max-w-[250px] justify-between [&>button]:grid [&>button]:size-11 [&>button]:place-items-center [&>button]:[color:#737784] [&>button[data-selected=true]]:[color:#b56900]" role="group" aria-label="Rating">
                    {[1, 2, 3, 4, 5].map((rating) => <button key={rating} type="button" aria-label={`Rate ${rating} out of 5`} aria-pressed={feedback.rating === rating} data-selected={rating <= feedback.rating ? "true" : undefined} onClick={() => { setFeedback({ ...feedback, rating }); track("rating_click", "rating", String(rating)); }}><Star size={27} fill={rating <= feedback.rating ? "currentColor" : "none"} /></button>)}
                  </div>
                </div>
                <label className="grid gap-2 type-label [&>textarea]:min-h-24">Message <span>(optional)</span><TextArea value={feedback.comment} maxLength={2000} onChange={(e) => setFeedback({ ...feedback, comment: e.target.value })} placeholder="Tell us more." /></label>
                <label className="flex items-center gap-2 type-label [&>input]:size-[19px] [&>input]:accent-[var(--cafe-brand)]"><input type="checkbox" checked={feedback.shareContact} onChange={(e) => setFeedback({ ...feedback, shareContact: e.target.checked })} /> Let the caf� contact me about this feedback</label>
                {feedback.shareContact ? <div className="grid grid-cols-2 gap-2 type-supporting max-[410px]:grid-cols-1 [&>label]:grid [&>small]:col-span-full">
                    <label>Name <span>(optional)</span><TextInput value={feedback.contactName} maxLength={120} onChange={(e) => setFeedback({ ...feedback, contactName: e.target.value })} /></label>
                    <label>Email <span>(optional)</span><TextInput type="email" value={feedback.contactEmail} onChange={(e) => setFeedback({ ...feedback, contactEmail: e.target.value })} /></label>
                    <label>Phone <span>(optional)</span><TextInput type="tel" value={feedback.contactPhone} maxLength={40} onChange={(e) => setFeedback({ ...feedback, contactPhone: e.target.value })} /></label>
                    <small>These details are visible only to this business and are never displayed publicly.</small>
                </div>
                : null}
                <label className="sr-only" aria-hidden="true">Company website<input tabIndex={-1} autoComplete="off" value={feedback.company_website} onChange={(e) => setFeedback({ ...feedback, company_website: e.target.value })} /></label>
                <button type="submit" className="flex min-h-10 w-full items-center justify-center rounded-[10px] bg-[var(--cafe-brand)] px-3 py-2 type-label text-white disabled:opacity-60" disabled={sendingFeedback}>{sendingFeedback ? "Sending." : "Send feedback"}</button>
                {feedbackMessage ? <small role="status">{feedbackMessage}</small> : null}
              </form>
            </section> : null}
          {venue.venue.mapUrl ? <article className="h-[170px] overflow-hidden rounded-2xl border border-[#eee6da] [&>iframe]:size-full [&>div]:flex [&>div]:gap-3 [&>div]:p-4">
            {venue.venue.address ? <iframe title={`Map for ${venue.organization.name}`} src={`https://maps.google.com/maps?q=${encodeURIComponent(`${venue.organization.name}, ${venue.venue.address}`)}&output=embed`} loading="lazy" referrerPolicy="no-referrer-when-downgrade" /> : <div><MapPin size={28} />{venue.organization.name}</div>}
          </article> : null}
          {venue.venue.googleReviewUrl ? <article className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#eee6da] bg-[#fffaf4] px-4 py-3">
            <div className="flex items-center gap-2.5 [&>img]:size-10 [&>span]:grid [&_small]:type-supporting"><img src={socialIconAssets.googleReview} alt="" /><span><strong>Review us on Google</strong><small>Share your public review</small></span></div>
            <a className="rounded-full bg-[var(--cafe-brand)] px-4 py-2.5 type-label text-white no-underline" href={venue.venue.googleReviewUrl} onClick={() => track("google_review_click", "google_review")} target="_blank" rel="noreferrer">Write a review</a>
          </article> : null}
        </section>
      ) : (
        <section className="grid gap-4 px-4 py-3">
          <Heading as="h2" variant="section-title" className="sr-only">Our menu</Heading>
          <label className="flex items-center gap-2 rounded-xl border border-[#e6ded4] bg-white px-3 [&>input]:min-h-11 [&>input]:min-w-0 [&>input]:flex-1"><Search size={18} aria-hidden="true" /><span className="sr-only">Search menu</span><input type="search" value={menuSearch} onChange={(event) => setMenuSearch(event.target.value)} placeholder="Search menu" /></label>
          {venue.categories.length ? <nav className="my-3 flex flex-wrap gap-2 [&>button]:rounded-xl [&>button]:bg-[#f1e8da] [&>button]:px-4 [&>button]:py-2 [&>button]:type-label [&>button[aria-pressed=true]]:bg-[var(--cafe-brand)] [&>button[aria-pressed=true]]:text-white" aria-label="Menu categories">
            <button type="button" className={selectedCategory === null ? "is-active" : ""} aria-pressed={selectedCategory === null} onClick={() => setSelectedCategory(null)}>All</button>
            {venue.categories.map((category) => <button type="button" key={category.slug} className={selectedCategory === category.slug ? "is-active" : ""} aria-pressed={selectedCategory === category.slug} onClick={() => setSelectedCategory(category.slug)}>{category.name}</button>)}
          </nav> : null}
          {!menuCategories.length ? <p className="py-5 type-supporting">No menu items match your search.</p> : null}
          {menuCategories.map((category) => (
            <article key={category.slug}>
              <Heading as="h3" variant="card-title">{category.name}<span>{category.items?.length || 0} {category.items?.length === 1 ? "item" : "items"}</span></Heading>
              {category.items?.map((entry) => (
                <div role="button" tabIndex={0} className="relative mb-2 grid min-h-[85px] cursor-pointer grid-cols-[155px_minmax(0,1fr)] grid-rows-[1fr_auto] gap-x-3 overflow-hidden rounded-xl border border-[#eee6da] bg-[#fffaf4] max-[520px]:grid-cols-[84px_minmax(0,1fr)] max-[520px]:bg-white [&:not(:has(img))]:grid-cols-1 [&:not(:has(img))]:pl-3 [&>div]:min-w-0 [&>div]:py-2 [&>div]:pr-3 [&_p]:type-supporting [&_strong]:type-card-title" key={entry.id} onClick={() => { setSelectedMenuItem(entry); track("menu_item_click", "menu_item", entry.name); }} onKeyDown={(event) => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); setSelectedMenuItem(entry); } }} aria-label={`View details for ${entry.name}`}>
                  {entry.image ? (
                    <img
                      className="row-span-2 h-full min-h-20 w-full object-cover"
                      src={entry.image}
                      alt=""
                    />
                  ) : null}
                  <div>
                    <strong>{entry.name}</strong>
                    {itemIsOffer(entry) ? (
                      <small className="mr-1 rounded bg-[#e3f3e8] px-1.5 type-caption [color:#166534]">{itemOfferLabel(entry)}</small>
                    ) : null}
                    {itemIsTodaySpecial(entry) ? (
                      <small className="mr-1 rounded bg-[#fff2d9] px-1.5 type-caption [color:#845920]"><span aria-hidden="true">?</span>Today's special</small>
                    ) : null}
                    {entry.isAvailable === false ? (
                      <small className="rounded bg-[#f4e0dd] px-1.5 type-caption [color:#9c4141]">Sold out</small>
                    ) : null}
                    <p>{entry.description}</p>
                    {entry.priceVariants?.length ? <small>{entry.priceVariants.map((variant) => `${variant.label}: Rs. ${variant.price}`).join(" � ")}</small> : null}
                  </div>
                  <span className="flex flex-wrap items-baseline gap-2 pb-2 pr-12 type-label [&>del]:type-caption">
                    {itemHasReducedPrice(entry) ? <del>Rs. {itemOriginalPrice(entry)}</del> : null}
                    <b>Rs. {entry.price}</b>
                  </span>
                  {orderingAvailable && entry.isAvailable !== false ? <button type="button" className="absolute bottom-2.5 right-2.5 grid size-7 place-items-center rounded-full bg-[var(--cafe-brand)] text-white hover:scale-105" aria-label={`Add ${entry.name} to order`} onClick={(event) => { event.stopPropagation(); if (entry.priceVariants?.length || entry.addOns?.length || entry.spiceLevels?.length) setSelectedMenuItem(entry); else addOrderItem(entry); }}><Plus size={18} /></button> : null}
                </div>
              ))}
            </article>
          ))}
        </section>
      )}
      {selectedMenuItem ? <section ref={detailRef} className="fixed left-1/2 top-1/2 z-[100] max-h-[85dvh] w-[calc(100%-32px)] max-w-[440px] -translate-x-1/2 -translate-y-1/2 overflow-auto rounded-2xl border border-[var(--cafe-line)] bg-[#fffdf8] p-6 shadow-[0_0_0_100vmax_#38201680] [&>img]:mb-3 [&>img]:max-h-[260px] [&>img]:w-full [&>img]:rounded-lg [&>img]:object-cover" role="dialog" aria-modal="true" aria-labelledby="hospitality-menu-detail-title">
        <button className="absolute right-3 top-3 grid size-10 place-items-center rounded-full bg-[var(--cafe-brand)] text-white" type="button" onClick={() => setSelectedMenuItem(null)} aria-label="Close menu item details"><X size={18} /></button>
        {selectedMenuItem.image ? <img src={selectedMenuItem.image} alt="" /> : null}
        {(itemIsTodaySpecial(selectedMenuItem) || itemIsOffer(selectedMenuItem)) ? <div className="mb-2 flex flex-wrap gap-2">
          {itemIsTodaySpecial(selectedMenuItem) ? <span className="rounded bg-[#fff2d9] px-2 type-caption [color:#845920]">Today's special</span> : null}
          {itemIsOffer(selectedMenuItem) ? <span className="rounded bg-[#e3f3e8] px-2 type-caption [color:#166534]">{itemOfferLabel(selectedMenuItem)}</span> : null}
        </div> : null}
        <Heading as="h3" variant="card-title" id="hospitality-menu-detail-title">{selectedMenuItem.name}</Heading>
        <Text as="p" variant="body">{selectedMenuItem.description || 'No additional description has been provided.'}</Text>
        {selectedMenuItem.priceVariants?.length ? <ul>{selectedMenuItem.priceVariants.map((variant) => <li key={variant.label}>{variant.label}: Rs. {variant.price}</li>)}</ul> : null}
        {orderingAvailable && selectedMenuItem.priceVariants?.length ? <label className="my-3 grid gap-1.5 type-label [&>select]:min-h-10 [&>select]:rounded-lg [&>select]:border [&>select]:px-2">Size<select value={selectedVariant} onChange={(event) => setSelectedVariant(event.target.value)}>{selectedMenuItem.priceVariants.map((variant) => <option key={variant.label} value={variant.label}>{variant.label} � Rs. {variant.price}</option>)}</select></label> : null}
        {orderingAvailable && selectedMenuItem.addOns?.length ? <fieldset className="my-3 grid gap-1.5 type-label [&_input]:accent-[var(--cafe-brand)]"><legend>Add-ons</legend>{selectedMenuItem.addOns.map((addOn) => <label key={addOn.name}><input type="checkbox" checked={selectedAddOns.includes(addOn.name)} onChange={(event) => setSelectedAddOns((items) => event.target.checked ? [...items, addOn.name] : items.filter((item) => item !== addOn.name))} /> {addOn.name} � Rs. {addOn.price}</label>)}</fieldset> : null}
        {orderingAvailable && selectedMenuItem.spiceLevels?.length ? <label className="my-3 grid gap-1.5 type-label [&>select]:min-h-10 [&>select]:rounded-lg [&>select]:border [&>select]:px-2">Spice level<select value={selectedSpiceLevel} onChange={(event) => setSelectedSpiceLevel(event.target.value)}>{selectedMenuItem.spiceLevels.map((level) => <option key={level} value={level}>{level}</option>)}</select></label> : null}
        <div className="mt-3 flex items-baseline gap-2 type-label">
          {itemHasReducedPrice(selectedMenuItem) ? <span>Was <del>Rs. {itemOriginalPrice(selectedMenuItem)}</del></span> : null}
          <strong>{itemHasReducedPrice(selectedMenuItem) ? 'Now ' : ''}Rs. {selectedMenuItem.price}</strong>
        </div>
        {orderingAvailable && selectedMenuItem.isAvailable !== false ? <button type="button" className="ml-auto mt-3 grid size-11 place-items-center rounded-full bg-[var(--cafe-brand)] text-white" aria-label={`Add ${selectedMenuItem.name} to order`} onClick={() => addOrderItem(selectedMenuItem, { variant: selectedVariant, addOns: selectedAddOns, spiceLevel: selectedSpiceLevel })}><Plus size={21} /></button> : null}
      </section> : null}
      {orderingAvailable && tableAccessOpen ? <><button className="fixed inset-0 z-[34] bg-[#10264455]" type="button" aria-label="Close table code entry" onClick={() => setTableAccessOpen(false)} /><section className="fixed left-1/2 top-1/2 z-[35] w-[calc(100%-32px)] max-w-[360px] -translate-x-1/2 -translate-y-1/2 rounded-[20px] bg-white p-6 text-center shadow-xl [&>form]:mt-4 [&>form]:grid [&>form]:gap-2.5 [&_input]:min-h-12 [&_input]:rounded-xl [&_input]:border [&_input]:text-center [&>small]:text-red-700" role="dialog" aria-modal="true" aria-labelledby="cafe-table-access-title"><span className="mx-auto mb-3 grid size-11 place-items-center rounded-full bg-[#eaf2ff] [color:var(--cafe-brand)]"><LockKeyhole size={21} /></span><Heading as="h2" variant="section-title" id="cafe-table-access-title">Enter table code</Heading><Text as="p" variant="supporting">Ask your waiter for the current six-digit code for this table.</Text><form onSubmit={(event) => { event.preventDefault(); void unlockTableOrdering(); }}><input autoFocus inputMode="numeric" pattern="[0-9]*" maxLength={6} value={tableAccessCode} onChange={(event) => setTableAccessCode(event.target.value.replace(/\D/g, ''))} placeholder="000000" aria-label="Six-digit table code" /><button className="flex min-h-10 w-full items-center justify-center rounded-[10px] bg-[var(--cafe-brand)] px-3 py-2 type-label text-white disabled:opacity-60" type="submit" disabled={unlockingTable}>{unlockingTable ? 'Checking.' : 'Unlock ordering'}</button></form>{tableAccessMessage ? <small role="status">{tableAccessMessage}</small> : null}</section></> : null}
      {tableAccessGranted && cartOpen ? <>
        <button className="fixed inset-0 z-[34] bg-[#10264455]" type="button" aria-label="Close order" onClick={() => setCartOpen(false)} />
        <aside className="fixed bottom-4 right-4 z-[35] grid max-h-[85dvh] w-[calc(100%-32px)] max-w-[360px] gap-2 overflow-auto rounded-2xl border border-[#d9e2ea] bg-white p-3.5 shadow-xl [&>header]:flex [&>header]:justify-between [&>header>span]:flex [&>header>span]:gap-2 [&>div]:flex [&>div]:justify-between [&>label]:grid [&_input]:min-h-9 [&_input]:rounded-lg [&_input]:border [&_input]:px-2" aria-live="polite">
          <header><span><ShoppingCart size={18} /> Your order</span><button type="button" aria-label="Close order" onClick={() => setCartOpen(false)}><X size={18} /></button></header>
          {orderSent ? <section className="grid gap-2 p-2 text-center type-supporting [&>strong]:type-card-title"><strong>Order sent to kitchen</strong><span>Your table code already confirmed that you are seated here.</span><small>We will update the status here while your caf� team prepares it.</small><button type="button" onClick={() => { setOrderSent(false); setOrderMessage(''); setCartOpen(false); }}>Continue browsing</button></section> : <>
            {orderItems.length ? orderItems.map((item) => <div key={item.id}><span>{item.quantity}� {item.name}{item.variant ? ` � ${item.variant}` : ''}{item.addOns?.length ? ` � ${item.addOns.join(', ')}` : ''}{item.spiceLevel ? ` � ${item.spiceLevel}` : ''}</span><button type="button" aria-label={`Remove ${item.name}`} onClick={() => setOrderItems((rows) => rows.filter((row) => row.id !== item.id))}><X size={15} /></button></div>) : <p>Your cart is empty. Add items from the menu.</p>}
            {orderItems.length ? <><label>Your name <input value={orderName} onChange={(event) => setOrderName(event.target.value)} placeholder="Optional" /></label><button className="flex min-h-10 w-full items-center justify-center rounded-[10px] bg-[var(--cafe-brand)] px-3 py-2 type-label text-white disabled:opacity-60" type="button" disabled={placingOrder} onClick={() => void placeOrder()}>{placingOrder ? 'Sending.' : 'Place order'}</button></> : null}
            {orderMessage ? <p>{orderMessage}</p> : null}
          </>}
          {tableOrders.length ? <section className="mt-1 grid gap-2 border-t pt-3 type-supporting [&>header]:flex [&>header]:justify-between [&_ol]:grid [&_ol]:gap-2 [&_li]:flex [&_li]:justify-between [&_li]:gap-2 [&_li]:rounded-xl [&_li]:bg-[#f5f8fc] [&_li]:p-2.5 [&_li>span]:grid [&_em]:self-center [&_em]:rounded-full [&_em]:bg-blue-100 [&_em]:px-2 [&_em]:not-italic [&_em]:type-caption [&_li.is-preparing_em]:bg-amber-100 [&_li.is-ready_em]:bg-green-100 [&_li.is-completed_em]:bg-green-100 [&_li.is-cancelled_em]:bg-red-100 [&_li.is-expired_em]:bg-red-100" aria-label="Table order status">
            <header><strong>Table order status</strong><small>Updates automatically</small></header>
            <ol>{tableOrders.map((order) => {
              const status = publicTableOrderStatus[order.status] || { label: 'Order received', detail: 'Your caf� team is handling your order.' };
              return <li key={order.publicIdentifier} className={`is-${order.status}`}><span><b>Order #{order.number}</b><small>{status.detail}</small></span><em>{status.label}</em></li>;
            })}</ol>
          </section> : null}
        </aside>
      </> : null}
      {orderingAvailable ? <div className="fixed bottom-[22px] right-[18px] z-30 max-[520px]:bottom-[18px] max-[520px]:right-3.5">
        <button className="grid size-14 place-items-center rounded-full bg-[var(--cafe-brand)] text-white shadow-lg disabled:opacity-65" type="button" aria-label={callingWaiter ? 'Requesting waiter' : 'Request waiter'} disabled={callingWaiter} onClick={() => void callWaiter()}><span className="grid place-items-center"><Bell size={19} /></span><span className="sr-only">{callingWaiter ? 'Requesting.' : 'Request waiter'}</span></button>
      </div> : null}
      {waiterCallMessage ? <p className="fixed bottom-[88px] right-[18px] z-[31] w-[calc(100%-36px)] max-w-[330px] rounded-xl bg-[#173c2e] px-3 py-2.5 type-supporting text-white shadow-lg" role="status">{waiterCallMessage}</p> : null}
      <footer className="mx-[18px] py-[18px] text-center type-caption [color:#70685f]">Powered by <a href="/">Tap2Connect</a></footer>
      {loyaltySheet !== "closed" ? <CafeLoyaltySheet
        cafeName={venue.organization.name}
        programName={loyaltyProgram.programName}
        programType={loyaltyProgram.programType}
        stampGoal={loyaltyProgram.stampGoal}
        pointsToReward={loyaltyProgram.pointsToReward}
        name={loyaltyName}
        phone={loyaltyPhone}
        message={loyaltyMessage}
        membership={loyaltyMembership}
        joining={joiningLoyalty}
        stage={loyaltySheet}
        onClose={() => setLoyaltySheet("closed")}
        onPhoneChange={setLoyaltyPhone}
        onNameChange={setLoyaltyName}
        onSubmit={joinLoyalty}
      /> : null}
    </main>
  );
}

