import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import ArrowDown from 'lucide-react/dist/esm/icons/arrow-down.js'
import ArrowUp from 'lucide-react/dist/esm/icons/arrow-up.js'
import ChevronDown from 'lucide-react/dist/esm/icons/chevron-down.js'
import Eye from 'lucide-react/dist/esm/icons/eye.js'
import EyeOff from 'lucide-react/dist/esm/icons/eye-off.js'
import Grid2X2 from 'lucide-react/dist/esm/icons/grid-2x2.js'
import MoreHorizontal from 'lucide-react/dist/esm/icons/more-horizontal.js'
import Pencil from 'lucide-react/dist/esm/icons/pencil.js'
import Plus from 'lucide-react/dist/esm/icons/plus.js'
import SlidersHorizontal from 'lucide-react/dist/esm/icons/sliders-horizontal.js'
import { Modal } from '../../components/manage/Modal'
import { DataTable } from '../../components/manage/DataTable'
import { FilterSelect, SearchFilters, SearchInput } from '../../components/manage/SearchFilters'
import Tag from 'lucide-react/dist/esm/icons/tag.js'
import Trash2 from 'lucide-react/dist/esm/icons/trash-2.js'
import Utensils from 'lucide-react/dist/esm/icons/utensils.js'
import X from 'lucide-react/dist/esm/icons/x.js'
import { Field, SelectInput, TextArea, TextInput, Toggle } from '../../components/manage/FormControls'
import { ImageAdjustInput } from '../../components/manage/ImageAdjustInput'
import { apiFetch, displayError, jsonBody } from '../../lib/api'

const menuStyleMenuManagement = "[min-width:0] [&_.manage-alert]:[margin-bottom:12px] [@media(max-width:1100px)]:[&.is-editing]:[margin-right:0] [padding-top:2px] [@media_(max-width:760px)]:[width:100%] [@media_(max-width:760px)]:[min-width:0] [@media_(max-width:760px)]:[overflow:visible]"
const menuStyleManageButton = "[.category-management-identity_form_&]:[min-height:36px] [.category-management-identity_form_&]:[padding-inline:9px] [.category-management-identity_form_&]:type-label! [.manage-app--hospitality_.manage-header-actions_&]:[min-height:38px] [.manage-app--hospitality_.manage-header-actions_&]:[padding-inline:13px] [.manage-app--hospitality_.manage-header-actions_&]:type-label! [@media_(max-width:760px)]:[.category-management-identity_form_&:last-child]:[grid-column:1/-1]"
const menuStyleMenuIconAction = "[display:grid]! [width:38px] [min-width:38px] [padding:0]! [place-items:center]"
const menuStyleCategoryVisibility = "[display:inline-flex] [align-items:center] [justify-content:center] [gap:7px] [width:max-content] [min-width:94px] [border:0] [border-radius:999px] [padding:7px_10px] [background:#e3f8ec] [color:#10824d] [&_i]:[width:6px] [&_i]:[height:6px] [&_i]:[border-radius:50%] [&_i]:[background:#16ad64] [&.is-hidden]:[background:#f1f4f7] [&.is-hidden]:[color:#65768b] [&.is-hidden_i]:[background:#9aa8b8] [@media_(max-width:760px)]:[grid-column:2] [@media_(max-width:760px)]:[grid-row:2] [@media_(max-width:760px)]:[min-width:86px] [@media_(max-width:760px)]:[min-height:32px] [@media_(max-width:760px)]:[padding:6px_10px]"
const menuStyleMenuManagementGrid = "[display:grid] [grid-template-columns:270px_minmax(0,1fr)] [gap:12px] [align-items:start] [@media(max-width:1100px)]:[grid-template-columns:190px_minmax(0,1fr)] [@media(max-width:760px)]:[grid-template-columns:1fr] [@media_(max-width:1120px)]:[grid-template-columns:1fr] [@media_(max-width:1500px)]:[grid-template-columns:280px_minmax(0,1fr)] [@media_(max-width:1200px)]:[grid-template-columns:1fr] [@media(max-width:1500px)]:[grid-template-columns:230px_minmax(0,1fr)] [@media(max-width:1200px)]:[grid-template-columns:1fr] [&.menu-management-grid--items]:[grid-template-columns:1fr] [@media_(max-width:760px)]:[display:block] [@media_(max-width:760px)]:[min-width:0] [@media_(max-width:760px)]:[&.menu-management-grid--items]:[display:block] [@media_(max-width:760px)]:[&.menu-management-grid--items]:[min-width:0]"
const menuStyleMenuManagementGridItems = "[&_.menu-category-panel]:[display:none]"
const menuStyleMenuCategoryPanel = "[overflow:hidden] [border:1px_solid_#dce4ef] [border-radius:15px] [background:#fff] [padding:10px_12px] [&>header]:[display:flex] [&>header]:[justify-content:space-between] [&>header]:[padding:8px_5px_11px] [&_h2]:[margin:0] [&_h2]:[color:#10213e] [&_h2]:type-card-title! [&_header_span]:[color:#718096] [&_header_span]:type-label! [&>button]:[display:flex] [&>button]:[width:100%] [&>button]:[align-items:center] [&>button]:[justify-content:space-between] [&>button]:[border:0] [&>button]:[border-radius:10px] [&>button]:[background:transparent] [&>button]:[padding:8px_10px] [&>button]:[color:#243853] [&>button.is-active]:[background:linear-gradient(90deg,#e6f6f0,#f3fbf8)] [&>button.is-active]:[color:#075d49] [@media(max-width:760px)]:[max-height:310px] [@media(max-width:760px)]:[overflow-y:auto] [&>button_span]:[display:grid] [&>button_span]:[min-width:30px] [&>button_span]:[height:30px] [&>button_span]:[place-items:center] [&>button_span]:[border-radius:999px] [&>button_span]:[background:#f0f5fb] [&>button_span]:[color:#294867] [&>button_span]:type-label! [&>button.is-active_span]:[background:#d6f1e7] [&>button.is-active_span]:[color:#08735a] [&>header]:[align-items:center] [&>header_h2::after]:[margin-left:7px] [&>header_h2::after]:[color:#718096] [&>header_h2::after]:type-label!  [&>header_h2::after]:[content:Browse] [@media_(max-width:1120px)]:[display:grid] [@media_(max-width:1120px)]:[grid-template-columns:repeat(auto-fit,minmax(145px,1fr))] [@media_(max-width:1120px)]:[gap:5px] [@media_(max-width:1120px)]:[max-height:300px] [@media_(max-width:1120px)]:[overflow-y:auto] [@media_(max-width:1120px)]:[&>header]:[grid-column:1/-1] [@media_(max-width:1120px)]:[&>button]:[border:1px_solid_#edf1f5] [border-color:#e5ebf3] [box-shadow:0_10px_30px_rgba(27,51,84,.035)] [&>button]:[min-height:46px] [&>button]:[gap:10px] [&>button]:[border-bottom:1px_solid_#edf1f6] [&>button]:type-label! [&>button>svg]:[flex:none] [&>button>svg]:[color:#163753] [&>button_strong]:type-label! [&>button.is-active>svg]:[color:#08735a] [@media_(max-width:1200px)]:[display:grid] [@media_(max-width:1200px)]:[grid-template-columns:repeat(auto-fit,minmax(155px,1fr))] [@media_(max-width:1200px)]:[gap:5px] [@media_(max-width:1200px)]:[max-height:280px] [@media_(max-width:1200px)]:[overflow-y:auto] [@media_(max-width:1200px)]:[&>header]:[grid-column:1/-1] [@media_(max-width:1200px)]:[&>button]:[border:1px_solid_#edf1f5] [&>button>svg]:[width:17px] [&>button>svg]:[height:17px] [&>button_span]:[width:30px]"
const menuStyleMenuCategoryRow = "[&>button]:[display:flex] [&>button]:[width:100%] [&>button]:[align-items:center] [&>button]:[justify-content:space-between] [&>button]:[border:0] [&>button]:[border-radius:10px] [&>button]:[background:transparent] [&>button]:[padding:8px_10px] [&>button]:[color:#243853] [&.is-active]:[background:linear-gradient(90deg,#e6f6f0,#f3fbf8)] [&.is-active]:[color:#075d49] [position:relative] [display:grid] [grid-template-columns:minmax(0,1fr)_auto] [border-bottom:1px_solid_#edf1f5] [border-radius:8px] [&>button]:[text-align:left]  [&>div]:[display:none] [&>div]:[position:absolute] [&>div]:[z-index:2] [&>div]:[right:4px] [&>div]:[top:7px] [&>div]:[gap:2px] [&>div]:[background:inherit] [&:hover>div]:[display:flex] [&:focus-within>div]:[display:flex] [&>div_button]:[display:grid] [&>div_button]:[width:27px] [&>div_button]:[height:27px] [&>div_button]:[place-items:center] [&>div_button]:[border:0] [&>div_button]:[border-radius:6px] [&>div_button]:[background:#f1f5f9] [&>div_button]:[color:#40546d] [&>div_button:disabled]:[opacity:.3] [&_form]:[grid-column:1/-1] [&_form]:[display:grid] [&_form]:[grid-template-columns:1fr_auto_auto] [&_form]:[gap:4px] [&_form]:[padding:6px] [&_form_button]:[border:0] [&_form_button]:[background:#eaf3ff] [&_form_button]:[color:#1459bd] [&_form_button]:type-label! [@media(max-width:480px)]:[&>div]:[display:flex] [&>button_span]:[display:grid] [&>button_span]:[min-width:30px] [&>button_span]:[height:30px] [&>button_span]:[place-items:center] [&>button_span]:[border-radius:999px] [&>button_span]:[background:#f0f5fb] [&>button_span]:[color:#294867] [&>button_span]:type-label! [&.is-active>button_span]:[background:#d6f1e7] [&.is-active>button_span]:[color:#08735a] [@media_(max-width:1120px)]:[border:1px_solid_#edf1f5] [&>button]:[min-height:46px] [&>button]:[gap:10px] [&>button]:[border-bottom:1px_solid_#edf1f6] [&>button]:type-label! [&>button>svg]:[flex:none] [&>button>svg]:[color:#163753] [&>button_strong]:type-label! [&.is-active>button>svg]:[color:#08735a] [@media_(max-width:1200px)]:[border:1px_solid_#edf1f5] [&>button>svg]:[width:17px] [&>button>svg]:[height:17px] [&>button_span]:[width:30px]"
const menuStyleMenuAddCategory = "[display:grid] [grid-template-columns:1fr_auto] [gap:6px] [margin-top:10px] [&_.manage-button]:[padding-inline:9px] [@media_(max-width:1120px)]:[grid-column:1/-1] [@media_(max-width:1120px)]:[max-width:310px] [margin:10px_4px_0] [&_.manage-button]:[min-width:92px] [&_.manage-button]:[background:#effaf6] [&_.manage-button]:[color:#075d49] [@media_(max-width:1200px)]:[grid-column:1/-1] [@media_(max-width:1200px)]:[max-width:330px]"
const menuStyleMenuBulkBar = "[display:flex] [align-items:center] [gap:8px] [border-block:1px_solid_#dbe5f0] [background:#f0f6ff] [padding:9px_13px] [color:#173d6d] [&_strong]:[margin-right:auto] [&_button]:[border:1px_solid_#c8d8eb] [&_button]:[border-radius:7px] [&_button]:[background:#fff] [&_button]:[padding:6px_9px] [&_button]:[color:#23466e]  [@media(max-width:480px)]:[align-items:stretch] [@media(max-width:480px)]:[flex-wrap:wrap] [@media(max-width:480px)]:[&_strong]:[width:100%] [@media_(max-width:760px)]:[flex-wrap:wrap] [@media_(max-width:760px)]:[gap:7px] [@media_(max-width:760px)]:[padding:10px_12px] [@media_(max-width:760px)]:[&_strong]:[width:100%] [@media_(max-width:760px)]:[&_strong]:[margin:0]"
const menuStyleMenuListIdentity = "[display:flex] [min-width:0] [align-items:center] [gap:9px] [&>img]:[display:grid] [&>img]:[width:56px] [&>img]:[height:56px] [&>img]:[flex:none] [&>img]:[place-items:center] [&>img]:[border-radius:8px] [&>img]:[background:#edf3f7] [&>img]:[object-fit:cover] [&>img]:[color:#536a80] [&>span]:[display:grid] [&>span]:[width:56px] [&>span]:[height:56px] [&>span]:[flex:none] [&>span]:[place-items:center] [&>span]:[border-radius:8px] [&>span]:[background:#edf3f7] [&>span]:[object-fit:cover] [&>span]:[color:#536a80] [&>div]:[min-width:0] [&_strong]:[display:block] [&_strong]:[overflow:hidden] [&_strong]:[text-overflow:ellipsis] [&_strong]:[white-space:nowrap] [&_small]:[display:block] [&_small]:[overflow:hidden] [&_small]:[text-overflow:ellipsis] [&_small]:[white-space:nowrap] [&_strong]:[color:#10213d] [&_strong]:type-label! [&_small]:[margin-top:4px] [&_small]:[color:#76869a] [&_small]:type-caption! [@media_(max-width:1500px)]:[&>img]:[width:60px] [@media_(max-width:1500px)]:[&>img]:[height:60px] [@media_(max-width:1500px)]:[&>span]:[width:60px] [@media_(max-width:1500px)]:[&>span]:[height:60px] [@media(max-width:1500px)]:[&>img]:[width:50px] [@media(max-width:1500px)]:[&>img]:[height:50px] [@media(max-width:1500px)]:[&>span]:[width:50px] [@media(max-width:1500px)]:[&>span]:[height:50px] [@media_(max-width:760px)]:[grid-column:2] [@media_(max-width:760px)]:[grid-row:1] [@media_(max-width:760px)]:[min-width:0] [@media_(max-width:760px)]:[gap:9px] [@media_(max-width:760px)]:[&>img]:[width:48px] [@media_(max-width:760px)]:[&>img]:[height:48px] [@media_(max-width:760px)]:[&>img]:[border-radius:8px] [@media_(max-width:760px)]:[&>span]:[width:48px] [@media_(max-width:760px)]:[&>span]:[height:48px] [@media_(max-width:760px)]:[&>span]:[border-radius:8px] [@media_(max-width:760px)]:[&_strong]:type-label! [@media_(max-width:760px)]:[&_small]:[max-width:100%] [@media_(max-width:760px)]:[&_small]:type-caption! [@media_(max-width:420px)]:[&>img]:[width:44px] [@media_(max-width:420px)]:[&>img]:[height:44px] [@media_(max-width:420px)]:[&>span]:[width:44px] [@media_(max-width:420px)]:[&>span]:[height:44px]"
const menuStyleMenuStatus = "[display:inline-flex] [align-items:center] [justify-content:center] [gap:6px] [border:0] [border-radius:99px] [padding:7px] [background:#e4f8ec] [color:#13804a] type-label!  [&_i]:[width:7px] [&_i]:[height:7px] [&_i]:[border-radius:50%] [&_i]:[background:#20ad66] [&.is-sold-out]:[background:#fde8ea] [&.is-sold-out]:[color:#be3744] [&.is-sold-out_i]:[background:#db4050] [min-height:34px]"
const menuStyleMenuSwitch = "[display:none] [align-items:center] [gap:6px] [&_input]:[position:absolute] [&_input]:[opacity:0] [&_i]:[position:relative] [&_i]:[width:34px] [&_i]:[height:19px] [&_i]:[border-radius:99px] [&_i]:[background:#cbd5e1] [&_i:after]:[content:''] [&_i:after]:[position:absolute] [&_i:after]:[top:2px] [&_i:after]:[left:2px] [&_i:after]:[width:15px] [&_i:after]:[height:15px] [&_i:after]:[border-radius:50%] [&_i:after]:[background:#fff] [&_i:after]:[transition:.15s] [&_input:checked+i]:[background:#145fe2] [&_input:checked+i:after]:[transform:translateX(15px)] [&_span]:type-caption!"
const menuStyleMenuConfirm = "[position:fixed] [z-index:55] [inset:0] [display:grid] [place-items:center] [background:rgba(15,23,42,.34)] [padding:18px] [&>div]:[width:min(440px,100%)] [&>div]:[border-radius:14px] [&>div]:[background:#fff] [&>div]:[padding:22px] [&>div]:[box-shadow:0_22px_55px_rgba(15,23,42,.2)] [&_h2]:[margin:0_0_7px] [&_h2]:[color:#10213d] [&_p]:[color:#617289] [&_footer]:[display:flex] [&_footer]:[justify-content:flex-end] [&_footer]:[gap:8px] [&_footer]:[margin-top:18px]"
const menuStyleMenuDrawerBackdrop = "[position:fixed] [z-index:44] [inset:0] [border:0] [background:rgba(15,23,42,.18)]"
const menuStyleMenuItemDrawer = 'fixed inset-y-0 right-0 z-45 flex w-[430px] max-w-full flex-col border-l border-(--manage-line) bg-(--manage-surface) text-(--manage-ink) shadow-2xl [&>header]:flex [&>header]:items-start [&>header]:justify-between [&>header]:gap-3 [&>header]:border-b [&>header]:border-(--manage-line) [&>header]:px-5 [&>header]:py-4 [&>header_h2]:m-0 [&>header_p]:text-(--manage-muted) [&>header_button]:grid [&>header_button]:size-8 [&>header_button]:place-items-center [&>header_button]:rounded-md [&>header_button]:cursor-pointer [&>form]:flex [&>form]:min-h-0 [&>form]:flex-1 [&>form]:flex-col [&_footer]:mt-auto [&_footer]:grid [&_footer]:grid-cols-[1fr_1.2fr] [&_footer]:gap-2 [&_footer]:border-t [&_footer]:border-(--manage-line) [&_footer]:bg-(--manage-surface) [&_footer]:px-5 [&_footer]:py-3'
const menuStyleMenuDrawerFields = 'grid min-h-0 gap-3.5 overflow-y-auto overscroll-contain px-5 py-4 max-[760px]:px-4 [&_.form-label]:font-medium [&_.form-toggle-row]:border-0 [&_.form-toggle-row]:px-0'
const menuStyleMenuDrawerPair = "[display:grid] [grid-template-columns:1fr_1fr] [gap:10px] [@media(max-width:480px)]:[grid-template-columns:1fr]"
const menuStyleMenuRemoveImage = "[display:inline-grid] [align-items:center] [gap:5px] [margin-top:7px] [border:0] [background:#fff1f1] [color:#b4232d] [width:31px] [height:31px] [place-items:center] [border-radius:7px]"

const menuStyleMenuEditorSection = "[&_summary_span_strong]:[display:block] [&_summary_span_small]:[display:block] [&_summary_span_small]:[margin-top:3px] [&_summary_span_small]:[color:#7b8a9e] [&_summary_span_small]:type-caption! [border-top:1px_solid_#e8edf3] [&_summary]:[display:flex] [&_summary]:[align-items:center] [&_summary]:[justify-content:space-between] [&_summary]:[padding:14px_2px] [&_summary]:[cursor:pointer] [&_summary]:[list-style:none] [&>div]:[display:grid] [&>div]:[gap:10px] [&>div]:[padding:0_2px_13px]"
const menuStyleMenuVariantRow = "[display:grid] [grid-template-columns:1fr_110px_30px] [gap:7px] [&>button]:[border:0] [&>button]:[border-radius:7px] [&>button]:[background:#f5f7fa] [&>button]:[color:#b4232d]"
const menuStyleMenuEditorCheck = "[display:flex] [gap:8px] [align-items:center]"

const workspaceStyleManageButton = "[.hospitality-feedback>&.is-primary]:[justify-content:center] [.hospitality-feedback>&.is-primary]:[background:#0b4bcb] [.hospitality-feedback>&.is-primary]:[color:#fff]"
const workspaceStyleIsActive = "[.hospitality-tabs_button&]:[background:#0b4bcb] [.hospitality-tabs_button&]:[color:#fff] [.hospitality-public-tabs_button&]:[background:#0b4bcb] [.hospitality-public-tabs_button&]:[color:#fff] [.hospitality-admin-tabs_button&]:[background:#fff] [.hospitality-admin-tabs_button&]:[color:#0e6576] [.hospitality-admin-tabs_button&]:[box-shadow:0_4px_12px_#123b4a18]"

type Category = { id: number; name: string; slug: string; display_order: number; is_active: boolean }
type PriceVariant = { id?: number; label: string; price: string; display_order?: number }
type AddOn = { name: string; price: string }
type MenuItem = {
  id: number; category_id: number; name: string; description: string; price: string; original_price: string;
  offer_label: string; image: string; is_available: boolean; is_published: boolean; is_today_special: boolean;
  is_offer: boolean; display_order: number; special_starts_at: string; special_ends_at: string;
  offer_starts_at: string; offer_ends_at: string; price_variants: PriceVariant[]; add_ons: AddOn[]; spice_levels: string[]
}
type Draft = Omit<MenuItem, 'id' | 'image' | 'display_order'> & { id?: number; image: File | null; currentImage: string; removeImage: boolean }
type MenuTab = 'categories' | 'items' | 'specials' | 'offers'

const emptyDraft = (categoryId = 0): Draft => ({
  category_id: categoryId, name: '', description: '', price: '', original_price: '', offer_label: '',
  image: null, currentImage: '', removeImage: false, is_available: true, is_published: true,
  is_today_special: false, is_offer: false, special_starts_at: '', special_ends_at: '',
  offer_starts_at: '', offer_ends_at: '', price_variants: [], add_ons: [], spice_levels: [],
})

function localDateTime(value: string) {
  if (!value) return ''
  const date = new Date(value)
  const offset = date.getTimezoneOffset() * 60_000
  return new Date(date.getTime() - offset).toISOString().slice(0, 16)
}

function apiDateTime(value: string) {
  return value ? new Date(value).toISOString() : ''
}

function npr(value: string) {
  const amount = Number(value)
  return Number.isFinite(amount) ? `NPR ${amount.toLocaleString(undefined, { maximumFractionDigits: 2 })}` : value
}

function itemDraft(item: MenuItem): Draft {
  return {
    ...item, id: item.id, image: null, currentImage: item.image, removeImage: false,
    special_starts_at: localDateTime(item.special_starts_at), special_ends_at: localDateTime(item.special_ends_at),
    offer_starts_at: localDateTime(item.offer_starts_at), offer_ends_at: localDateTime(item.offer_ends_at),
  }
}

export function HospitalityMenuManagement({ organizationId, publicIdentifier }: { organizationId: number; publicIdentifier: string }) {
  const [categories, setCategories] = useState<Category[]>([])
  const [items, setItems] = useState<MenuItem[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [query, setQuery] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('all')
  const [availability, setAvailability] = useState('all')
  const [publication, setPublication] = useState('all')
  const [menuTab, setMenuTab] = useState<MenuTab>('items')
  const [categoryQuery, setCategoryQuery] = useState('')
  const [categoryStatus, setCategoryStatus] = useState<'all' | 'visible' | 'hidden'>('all')
  const categoryDialog = useRef<HTMLDialogElement>(null)
  const [selected, setSelected] = useState<number[]>([])
  const [draft, setDraft] = useState<Draft | null>(null)
  const [drawerClosing, setDrawerClosing] = useState(false)
  const drawerOpen = draft !== null
  useEffect(() => {
    if (!drawerOpen) return
    const root = document.documentElement
    const body = document.body
    const rootOverflow = root.style.overflow
    const bodyOverflow = body.style.overflow
    root.style.overflow = 'hidden'
    body.style.overflow = 'hidden'
    return () => {
      root.style.overflow = rootOverflow
      body.style.overflow = bodyOverflow
    }
  }, [drawerOpen])
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  useEffect(() => () => { if (closeTimer.current) clearTimeout(closeTimer.current) }, [])

  function closeDrawer() {
    if (closeTimer.current) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setDraft(null)
      return
    }
    setDrawerClosing(true)
    closeTimer.current = setTimeout(() => {
      setDraft(null)
      setDrawerClosing(false)
      closeTimer.current = null
    }, 200)
  }
  const [saving, setSaving] = useState(false)
  const [categoryName, setCategoryName] = useState('')
  const [editingCategory, setEditingCategory] = useState<Category | null>(null)
  const [deletingCategory, setDeletingCategory] = useState<Category | null>(null)
  const [deletingItem, setDeletingItem] = useState<MenuItem | null>(null)
  const [moveTarget, setMoveTarget] = useState('')

  const load = useCallback(async () => {
    setLoading(true); setError('')
    try {
      const [categoryPayload, itemPayload] = await Promise.all([
        apiFetch<{ categories: Category[] }>(`/api/organizations/${organizationId}/venue/menu/categories/`),
        apiFetch<{ items: MenuItem[] }>(`/api/organizations/${organizationId}/venue/menu/items/`),
      ])
      setCategories(categoryPayload.categories)
      setItems(itemPayload.items)
    } catch (reason) { setError(displayError(reason)) } finally { setLoading(false) }
  }, [organizationId])

  useEffect(() => { void load() }, [load])
  useEffect(() => {
    if (loading || new URLSearchParams(window.location.search).get('action') !== 'add-item') return
    setDraft(emptyDraft(categories[0]?.id))
    window.history.replaceState({}, '', `${window.location.pathname}?tab=menu`)
  }, [categories, loading])

  const counts = useMemo(() => {
    const result = new Map<number, number>()
    items.forEach((item) => result.set(item.category_id, (result.get(item.category_id) || 0) + 1))
    return result
  }, [items])
  const categoryNames = useMemo(() => new Map(categories.map((category) => [category.id, category.name])), [categories])
  const visibleItems = useMemo(() => {
    const normalized = query.trim().toLowerCase()
    return items.filter((item) => {
      if (categoryFilter !== 'all' && item.category_id !== Number(categoryFilter)) return false
      if (availability === 'available' && !item.is_available) return false
      if (availability === 'sold-out' && item.is_available) return false
      if (publication === 'published' && !item.is_published) return false
      if (publication === 'unpublished' && item.is_published) return false
      if (menuTab === 'specials' && !item.is_today_special) return false
      if (menuTab === 'offers' && !item.is_offer) return false
      return !normalized || item.name.toLowerCase().includes(normalized) || (categoryNames.get(item.category_id) || '').toLowerCase().includes(normalized)
    })
  }, [availability, categoryFilter, categoryNames, items, menuTab, publication, query])
  const visibleCategories = useMemo(() => {
    const normalized = categoryQuery.trim().toLowerCase()
    return categories.filter((category) => {
      if (categoryStatus === 'visible' && !category.is_active) return false
      if (categoryStatus === 'hidden' && category.is_active) return false
      return !normalized || category.name.toLowerCase().includes(normalized)
    })
  }, [categories, categoryQuery, categoryStatus])

  function validationMessage(value: Draft) {
    if (!value.name.trim()) return 'Item name is required.'
    if (!value.category_id) return 'Choose a category.'
    if (!(Number(value.price) > 0)) return 'Price must be greater than zero.'
    for (const variant of value.price_variants) {
      if (!variant.label.trim() || !(Number(variant.price) > 0)) return 'Every price variant needs a name and a price greater than zero.'
    }
    for (const addOn of value.add_ons) {
      if (!addOn.name.trim() || Number(addOn.price) < 0 || !Number.isFinite(Number(addOn.price))) return 'Every add-on needs a name and a valid price.'
    }
    if (value.is_offer && value.original_price && Number(value.original_price) <= Number(value.price)) return 'Original price must be greater than the current price.'
    if (value.is_offer && !value.original_price && !value.offer_label.trim()) return 'Add an offer label or an original price.'
    if (value.special_starts_at && value.special_ends_at && value.special_starts_at >= value.special_ends_at) return 'Special end time must be after its start time.'
    if (value.offer_starts_at && value.offer_ends_at && value.offer_starts_at >= value.offer_ends_at) return 'Offer end time must be after its start time.'
    return ''
  }

  async function saveItem(event: FormEvent) {
    event.preventDefault()
    if (!draft) return
    const validation = validationMessage(draft)
    if (validation) { setError(validation); return }
    setSaving(true); setError(''); setNotice('')
    try {
      const body = new FormData()
      const fields = {
        id: draft.id, category_id: draft.category_id, name: draft.name.trim(), description: draft.description.trim(), price: draft.price,
        original_price: draft.original_price, offer_label: draft.offer_label.trim(), is_available: draft.is_available,
        is_published: draft.is_published, is_today_special: draft.is_today_special, is_offer: draft.is_offer,
        special_starts_at: apiDateTime(draft.special_starts_at), special_ends_at: apiDateTime(draft.special_ends_at),
        offer_starts_at: apiDateTime(draft.offer_starts_at), offer_ends_at: apiDateTime(draft.offer_ends_at),
        price_variants: JSON.stringify(draft.price_variants.map(({ label, price }) => ({ label: label.trim(), price }))),
        add_ons: JSON.stringify(draft.add_ons.map(({ name, price }) => ({ name: name.trim(), price }))),
        spice_levels: JSON.stringify(draft.spice_levels.map((level) => level.trim()).filter(Boolean)),
        remove_image: draft.removeImage,
      }
      Object.entries(fields).forEach(([key, value]) => { if (value !== undefined) body.append(key, String(value ?? '')) })
      if (draft.image) body.append('image', draft.image)
      await apiFetch(`/api/organizations/${organizationId}/venue/menu/items/`, { method: 'POST', body })
      closeDrawer(); setNotice(draft.id ? 'Menu item updated.' : 'Menu item created.'); await load()
    } catch (reason) { setError(displayError(reason)) } finally { setSaving(false) }
  }

  async function patchItem(id: number, values: Record<string, unknown>) {
    setError('')
    try {
      await apiFetch(`/api/organizations/${organizationId}/venue/menu/items/`, { method: 'PATCH', body: jsonBody({ id, ...values }) })
      await load()
    } catch (reason) { setError(displayError(reason)) }
  }

  async function removeItem() {
    if (!deletingItem) return
    try {
      await apiFetch(`/api/organizations/${organizationId}/venue/menu/items/`, { method: 'DELETE', body: jsonBody({ id: deletingItem.id }) })
      setSelected((current) => current.filter((itemId) => itemId !== deletingItem.id)); setDeletingItem(null); setNotice('Menu item deleted.'); await load()
    } catch (reason) { setError(displayError(reason)) }
  }

  async function bulkAvailability(isAvailable: boolean) {
    if (!selected.length) return
    try {
      await apiFetch(`/api/organizations/${organizationId}/venue/menu/items/`, { method: 'POST', body: jsonBody({ action: 'bulk_availability', ids: selected, is_available: isAvailable }) })
      setNotice(`${selected.length} item${selected.length === 1 ? '' : 's'} marked ${isAvailable ? 'available' : 'sold out'}.`); setSelected([]); await load()
    } catch (reason) { setError(displayError(reason)) }
  }

  async function saveCategory(event: FormEvent) {
    event.preventDefault()
    const name = (editingCategory?.name || categoryName).trim()
    if (!name) return
    try {
      await apiFetch(`/api/organizations/${organizationId}/venue/menu/categories/`, {
        method: editingCategory ? 'PATCH' : 'POST',
        body: jsonBody(editingCategory ? { id: editingCategory.id, name } : { name, slug: name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, ''), display_order: categories.length }),
      })
      setEditingCategory(null); setCategoryName(''); categoryDialog.current?.close(); await load()
    } catch (reason) { setError(displayError(reason)) }
  }

  async function moveCategory(category: Category, direction: -1 | 1) {
    const index = categories.findIndex((item) => item.id === category.id); const target = index + direction
    if (target < 0 || target >= categories.length) return
    try {
      await Promise.all([
        apiFetch(`/api/organizations/${organizationId}/venue/menu/categories/`, { method: 'PATCH', body: jsonBody({ id: category.id, display_order: target }) }),
        apiFetch(`/api/organizations/${organizationId}/venue/menu/categories/`, { method: 'PATCH', body: jsonBody({ id: categories[target].id, display_order: index }) }),
      ])
      await load()
    } catch (reason) { setError(displayError(reason)) }
  }

  async function patchCategory(category: Category, values: Partial<Category>) {
    setError('')
    try {
      await apiFetch(`/api/organizations/${organizationId}/venue/menu/categories/`, { method: 'PATCH', body: jsonBody({ id: category.id, ...values }) })
      await load()
    } catch (reason) { setError(displayError(reason)) }
  }

  async function deleteCategory() {
    if (!deletingCategory) return
    try {
      await apiFetch(`/api/organizations/${organizationId}/venue/menu/categories/`, { method: 'DELETE', body: jsonBody({ id: deletingCategory.id, target_category_id: moveTarget ? Number(moveTarget) : undefined }) })
      if (categoryFilter === String(deletingCategory.id)) setCategoryFilter('all')
      setDeletingCategory(null); setMoveTarget(''); await load()
    } catch (reason) { setError(displayError(reason)) }
  }

  if (loading && !items.length) return null
  return (
    <section className={`menu-management min-w-0${draft ? ' is-editing' : ''} ${menuStyleMenuManagement}`}>
      <header className="mb-4 flex flex-wrap items-center justify-between gap-3 max-[760px]:[&>div:last-child]:hidden">
        <div className="flex min-w-0 max-w-full gap-5 overflow-x-auto" role="tablist" aria-label="Menu filters">
          {([['items', 'Items'], ['categories', 'Categories'], ['specials', 'Specials'], ['offers', 'Offers']] as const).map(([key, label]) => <button type="button" role="tab" aria-selected={menuTab === key} className="shrink-0 whitespace-nowrap border-b-2 border-transparent px-0.5 pb-1 pt-2 text-(--manage-muted) type-supporting! aria-selected:border-(--manage-accent) aria-selected:text-(--manage-accent)" onClick={() => { setMenuTab(key); setSelected([]) }} key={key}>{label}</button>)}
        </div>
        <div className="flex flex-wrap items-center gap-2">{menuTab === 'categories' ? <button type="button" className={`manage-button is-primary type-supporting!  inline-flex min-h-8 items-center justify-center gap-2 rounded border border-(--manage-line) bg-(--manage-surface) px-3 py-1.5 type-label! text-(--manage-ink) no-underline cursor-pointer [&.is-primary]:border-(--manage-accent) [&.is-primary]:bg-(--manage-accent) [&.is-primary]:text-white [&.is-danger]:border-red-200 [&.is-danger]:text-red-700 disabled:cursor-wait disabled:opacity-60 ${workspaceStyleManageButton} ${menuStyleManageButton}`} onClick={() => { setEditingCategory(null); setCategoryName(''); setError(''); categoryDialog.current?.showModal() }}><Plus size={15} /> Add category</button> : <><a className={`manage-button menu-icon-action  inline-flex min-h-8 items-center justify-center gap-2 rounded border border-(--manage-line) bg-(--manage-surface) px-3 py-1.5 type-label! text-(--manage-ink) no-underline cursor-pointer [&.is-primary]:border-(--manage-accent) [&.is-primary]:bg-(--manage-accent) [&.is-primary]:text-white [&.is-danger]:border-red-200 [&.is-danger]:text-red-700 disabled:cursor-wait disabled:opacity-60 ${workspaceStyleManageButton} ${menuStyleManageButton} ${menuStyleMenuIconAction}`} href={`/venue/${publicIdentifier}/?tab=menu`} target="_blank" rel="noreferrer" aria-label="Preview menu" title="Preview menu"><Eye size={15} /></a><button type="button" className={`manage-button is-primary  inline-flex min-h-8 items-center justify-center gap-2 rounded border border-(--manage-line) bg-(--manage-surface) px-3 py-1.5 type-label! text-(--manage-ink) no-underline cursor-pointer [&.is-primary]:border-(--manage-accent) [&.is-primary]:bg-(--manage-accent) [&.is-primary]:text-white [&.is-danger]:border-red-200 [&.is-danger]:text-red-700 disabled:cursor-wait disabled:opacity-60 ${workspaceStyleManageButton} ${menuStyleManageButton}`} disabled={!categories.length} onClick={() => setDraft(emptyDraft(categories[0]?.id))}><Plus size={15} /> Add item</button></>}</div>
      </header>
      {error ? <div className="manage-alert flex items-center justify-between gap-3 border border-red-200 rounded-md bg-red-50 p-3 text-red-800 type-caption! [&.is-success]:border-emerald-200 [&.is-success]:bg-emerald-50 [&.is-success]:text-emerald-700 [&_.manage-button]:min-h-[30px] [&_.manage-button]:px-2.5 [&_.manage-button]:py-1.5 [&_.manage-button]:type-caption!" role="alert">{error}</div> : null}
      {notice ? <div className="manage-alert is-success flex items-center justify-between gap-3 border border-red-200 rounded-md bg-red-50 p-3 text-red-800 type-caption! [&.is-success]:border-emerald-200 [&.is-success]:bg-emerald-50 [&.is-success]:text-emerald-700 [&_.manage-button]:min-h-[30px] [&_.manage-button]:px-2.5 [&_.manage-button]:py-1.5 [&_.manage-button]:type-caption!" role="status">{notice}</div> : null}
      {menuTab === 'categories' ? <section className="min-w-0">
        <Modal dialogRef={categoryDialog} title="Add category">
          <form onSubmit={saveCategory} className="grid gap-4">
            <Field label="Category name"><TextInput autoFocus required value={categoryName} onChange={(event) => setCategoryName(event.target.value)} /></Field>
            {error ? <p role="alert" className="type-supporting text-danger">{error}</p> : null}
            <div className="flex justify-end gap-2">
              <button type="button" className={`manage-button type-supporting!  inline-flex min-h-8 items-center justify-center gap-2 rounded border border-(--manage-line) bg-(--manage-surface) px-3 py-1.5 type-label! text-(--manage-ink) no-underline cursor-pointer [&.is-primary]:border-(--manage-accent) [&.is-primary]:bg-(--manage-accent) [&.is-primary]:text-white [&.is-danger]:border-red-200 [&.is-danger]:text-red-700 disabled:cursor-wait disabled:opacity-60 ${workspaceStyleManageButton} ${menuStyleManageButton}`} onClick={() => categoryDialog.current?.close()}>Cancel</button>
              <button type="submit" className={`manage-button is-primary type-supporting!  inline-flex min-h-8 items-center justify-center gap-2 rounded border border-(--manage-line) bg-(--manage-surface) px-3 py-1.5 type-label! text-(--manage-ink) no-underline cursor-pointer [&.is-primary]:border-(--manage-accent) [&.is-primary]:bg-(--manage-accent) [&.is-primary]:text-white [&.is-danger]:border-red-200 [&.is-danger]:text-red-700 disabled:cursor-wait disabled:opacity-60 ${workspaceStyleManageButton} ${menuStyleManageButton}`} disabled={!categoryName.trim()}>Save category</button>
            </div>
          </form>
        </Modal>
        <SearchFilters><SearchInput label="Search categories" value={categoryQuery} onChange={(event) => setCategoryQuery(event.target.value)} placeholder="Search categories..." /><FilterSelect label="Filter category status" value={categoryStatus} onChange={setCategoryStatus} options={[['all', 'All statuses'], ['visible', 'Visible'], ['hidden', 'Hidden']]} /></SearchFilters>
        <div className="max-[760px]:hidden">
          <DataTable label="Menu categories" columns={['Category', 'Items', 'Status', 'Actions']} empty={!visibleCategories.length ? 'No categories found.' : undefined}>
            {visibleCategories.map((category) => { const itemCount = counts.get(category.id) || 0; return <tr key={category.id}><td>{editingCategory?.id === category.id ? <form onSubmit={saveCategory}><TextInput autoFocus value={editingCategory.name} onChange={(event) => setEditingCategory({ ...editingCategory, name: event.target.value })} /><button type="submit" className={`manage-button is-primary  inline-flex min-h-8 items-center justify-center gap-2 rounded border border-(--manage-line) bg-(--manage-surface) px-3 py-1.5 type-label! text-(--manage-ink) no-underline cursor-pointer [&.is-primary]:border-(--manage-accent) [&.is-primary]:bg-(--manage-accent) [&.is-primary]:text-white [&.is-danger]:border-red-200 [&.is-danger]:text-red-700 disabled:cursor-wait disabled:opacity-60 ${workspaceStyleManageButton} ${menuStyleManageButton}`}>Save</button><button type="button" className={`manage-button  inline-flex min-h-8 items-center justify-center gap-2 rounded border border-(--manage-line) bg-(--manage-surface) px-3 py-1.5 type-label! text-(--manage-ink) no-underline cursor-pointer [&.is-primary]:border-(--manage-accent) [&.is-primary]:bg-(--manage-accent) [&.is-primary]:text-white [&.is-danger]:border-red-200 [&.is-danger]:text-red-700 disabled:cursor-wait disabled:opacity-60 ${workspaceStyleManageButton} ${menuStyleManageButton}`} onClick={() => setEditingCategory(null)}>Cancel</button></form> : <span className="type-supporting">{category.name}</span>}</td>
              <td className="text-(--manage-muted)">{itemCount} {itemCount === 1 ? 'item' : 'items'}</td>
              <td><button type="button" className={`category-visibility type-supporting${category.is_active ? '' : ' is-hidden'} ${menuStyleCategoryVisibility}`} onClick={() => void patchCategory(category, { is_active: !category.is_active })}><i />{category.is_active ? 'Visible' : 'Hidden'}</button></td>
              <td><div className="flex justify-center gap-1"><button type="button" className="grid size-9 cursor-pointer place-items-center rounded-lg border-0 bg-transparent hover:bg-(--manage-page)" aria-label={`Edit ${category.name}`} title="Edit category" onClick={() => setEditingCategory(category)}><Pencil size={18} /></button><button type="button" className="grid size-9 cursor-pointer place-items-center rounded-lg border-0 bg-transparent text-danger hover:bg-danger/10" aria-label={`Delete ${category.name}`} title="Delete category" onClick={() => { setDeletingCategory(category); setMoveTarget('') }}><Trash2 size={18} /></button></div></td></tr>})}
          </DataTable>
        </div>
        <div className="hidden gap-2 max-[760px]:grid">
          {!visibleCategories.length ? <div className="rounded-xl border border-(--manage-line) bg-(--manage-surface) p-4 text-center text-(--manage-muted) type-supporting">No categories found.</div> : visibleCategories.map((category) => {
            const itemCount = counts.get(category.id) || 0
            return <article key={category.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 rounded-xl border border-(--manage-line) bg-(--manage-surface) p-3.5 shadow-sm">
              <div className="min-w-0"><strong className="block truncate text-(--manage-ink) type-supporting">{category.name}</strong><span className="mt-1 block text-(--manage-muted) type-caption">{itemCount} {itemCount === 1 ? 'item' : 'items'}</span></div>
              <div className="flex items-center gap-2"><button type="button" className={`category-visibility type-caption${category.is_active ? '' : ' is-hidden'} ${menuStyleCategoryVisibility}`} onClick={() => void patchCategory(category, { is_active: !category.is_active })}><i />{category.is_active ? 'Visible' : 'Hidden'}</button><details className="relative"><summary className="grid size-9 cursor-pointer list-none place-items-center rounded-lg border border-(--manage-line) bg-(--manage-surface) text-(--manage-muted) [&::-webkit-details-marker]:hidden" aria-label={`Actions for ${category.name}`}><MoreHorizontal size={17} /></summary><div className="absolute right-0 top-11 z-10 grid min-w-32 gap-1 rounded-lg border border-(--manage-line) bg-(--manage-surface) p-1.5 shadow-xl"><button type="button" className="flex items-center gap-2 rounded-md border-0 bg-transparent px-2.5 py-2 text-left text-(--manage-ink) type-label hover:bg-(--manage-page)" onClick={() => setEditingCategory(category)}><Pencil size={14} /> Edit</button><button type="button" className="flex items-center gap-2 rounded-md border-0 bg-transparent px-2.5 py-2 text-left text-danger type-label hover:bg-danger/10" onClick={() => { setDeletingCategory(category); setMoveTarget('') }}><Trash2 size={14} /> Delete</button></div></details></div>
            </article>
          })}
          <button type="button" className="mt-1 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-(--manage-accent) px-4 text-white type-supporting" onClick={() => { setEditingCategory(null); setCategoryName(''); setError(''); categoryDialog.current?.showModal() }}><Plus size={17} /> Add category</button>
        </div>
      </section> : <div className={`menu-management-grid menu-management-grid--items min-w-0 max-[640px]:grid-cols-1! ${menuStyleMenuManagementGrid} ${menuStyleMenuManagementGridItems}`}>
        <aside className={`menu-category-panel border-(--manage-line)! bg-(--manage-surface)! text-(--manage-ink)! max-[640px]:hidden! ${menuStyleMenuCategoryPanel}`}>
          <header><h2 className="type-card-title!">Categories</h2><span>{items.length} items</span></header>
          <button type="button" className={categoryFilter === 'all' ? 'is-active' : ''} onClick={() => setCategoryFilter('all')}><Grid2X2 size={19} /><strong className="type-supporting!">All items</strong><span>{items.length}</span></button>
          {categories.map((category, index) => { return (<div className={`menu-category-row${categoryFilter === String(category.id) ? ' is-active' : ''} ${workspaceStyleIsActive} ${menuStyleMenuCategoryRow}`} key={category.id}>
            {editingCategory?.id === category.id ? <form onSubmit={saveCategory}><TextInput autoFocus value={editingCategory.name} onChange={(event) => setEditingCategory({ ...editingCategory, name: event.target.value })} /><button>Save</button><button type="button" onClick={() => setEditingCategory(null)}>Cancel</button></form> : <><button type="button" onClick={() => setCategoryFilter(String(category.id))}><strong className="type-supporting!">{category.name}</strong><span>{counts.get(category.id) || 0}</span></button><div><button type="button" disabled={index === 0} aria-label={`Move ${category.name} up`} title="Move up" onClick={() => void moveCategory(category, -1)}><ArrowUp size={13} /></button><button type="button" disabled={index === categories.length - 1} aria-label={`Move ${category.name} down`} title="Move down" onClick={() => void moveCategory(category, 1)}><ArrowDown size={13} /></button><button type="button" aria-label={`Rename ${category.name}`} title="Rename" onClick={() => setEditingCategory(category)}><Pencil size={13} /></button><button type="button" aria-label={`Delete ${category.name}`} title="Delete" onClick={() => { setDeletingCategory(category); setMoveTarget('') }}><Trash2 size={13} /></button></div></>}
          </div>)} )}
          <form className={`menu-add-category ${menuStyleMenuAddCategory}`} onSubmit={saveCategory}><TextInput aria-label="New category name" value={categoryName} onChange={(event) => setCategoryName(event.target.value)} placeholder="New category" /><button className={`manage-button  inline-flex min-h-8 items-center justify-center gap-2 rounded border border-(--manage-line) bg-(--manage-surface) px-3 py-1.5 type-label! text-(--manage-ink) no-underline cursor-pointer [&.is-primary]:border-(--manage-accent) [&.is-primary]:bg-(--manage-accent) [&.is-primary]:text-white [&.is-danger]:border-red-200 [&.is-danger]:text-red-700 disabled:cursor-wait disabled:opacity-60 ${workspaceStyleManageButton} ${menuStyleManageButton}`} disabled={!categoryName.trim()}><Plus size={14} /> Add</button></form>
        </aside>
        <div className="min-w-0">
          <div className="max-[760px]:hidden"><SearchFilters>
            <SearchInput label="Search menu items" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search menu items." />
            <FilterSelect label="Filter category" value={categoryFilter} onChange={setCategoryFilter} options={[['all', 'All categories'], ...categories.map((category) => [String(category.id), category.name] as const)]} />
            <FilterSelect label="Filter availability" value={availability} onChange={setAvailability} options={[[ 'all', 'All availability'], ['available', 'Available'], ['sold-out', 'Sold out']]} />
            <FilterSelect label="Filter publication" value={publication} onChange={setPublication} options={[[ 'all', 'All publication'], ['published', 'Published'], ['unpublished', 'Unpublished']]} />
          </SearchFilters></div>
          <div className="mb-3 hidden items-start gap-2 max-[760px]:flex">
            <SearchInput label="Search menu items" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search menu" containerClassName="flex-1" />
            <details className="group relative shrink-0">
              <summary className="flex min-h-11 cursor-pointer list-none items-center gap-2 rounded-xl border border-(--manage-line) bg-(--manage-surface) px-3 text-(--manage-ink) type-label [&::-webkit-details-marker]:hidden"><SlidersHorizontal size={16} /><span>Filter/Sort</span><ChevronDown size={15} className="transition-transform group-open:rotate-180" /></summary>
              <div className="absolute right-0 top-full z-30 mt-1 grid w-[min(280px,calc(100vw-32px))] gap-2 rounded-xl border border-(--manage-line) bg-(--manage-surface) p-3 shadow-xl">
                <FilterSelect label="Filter category" value={categoryFilter} onChange={setCategoryFilter} options={[['all', 'All categories'], ...categories.map((category) => [String(category.id), category.name] as const)]} />
                <FilterSelect label="Filter availability" value={availability} onChange={setAvailability} options={[[ 'all', 'All availability'], ['available', 'Available'], ['sold-out', 'Sold out']]} />
                <FilterSelect label="Filter publication" value={publication} onChange={setPublication} options={[[ 'all', 'All publication'], ['published', 'Published'], ['unpublished', 'Unpublished']]} />
              </div>
            </details>
          </div>
          {selected.length ? <div className={`menu-bulk-bar ${menuStyleMenuBulkBar}`}><strong className="type-supporting!">{selected.length} selected</strong><button type="button" onClick={() => void bulkAvailability(true)}>Mark available</button><button type="button" onClick={() => void bulkAvailability(false)}>Mark sold out</button><button type="button" onClick={() => setSelected([])}>Clear</button></div> : null}
          <div className="max-[760px]:hidden"><DataTable label="Menu items" columns={['Selection', 'Item', 'Category', 'Price (NPR)', 'Availability', 'Published', 'Actions']} empty={!visibleItems.length ? 'No menu items found. Adjust the filters or add an item.' : undefined}>
            {visibleItems.map((item) => <tr key={item.id}>
              <td><input type="checkbox" aria-label={`Select ${item.name}`} checked={selected.includes(item.id)} onChange={(event) => setSelected((current) => event.target.checked ? [...current, item.id] : current.filter((id) => id !== item.id))} /></td>
              <td><div className={`menu-list-identity gap-2.5! [&>img]:bg-(--manage-selected)! [&>span]:bg-(--manage-selected)! max-[640px]:[&>img]:size-[54px]! max-[640px]:[&>span]:size-[54px]! [&_strong]:type-supporting! [&_small]:type-caption! ${menuStyleMenuListIdentity}`}>{item.image ? <img src={item.image} alt="" /> : <span><Utensils size={17} /></span>}<div><strong className="type-supporting!">{item.name}</strong><small className="type-caption!">{categoryNames.get(item.category_id) || 'Unknown'} � {item.is_today_special ? "Today's special" : item.is_offer ? item.offer_label || 'Offer' : item.is_published ? 'Public menu' : 'Private draft'}</small></div></div></td>
              <td>{categoryNames.get(item.category_id) || 'Unknown'}</td><td className="whitespace-nowrap tabular-nums">{npr(item.price)}</td>
              <td><button type="button" className={`menu-status is-${item.is_available ? 'available' : 'sold-out'} ${menuStyleMenuStatus}`} onClick={() => void patchItem(item.id, { is_available: !item.is_available })}><i />{item.is_available ? 'Available' : 'Sold out'}</button></td>
              <td><label className={(`menu-switch ${menuStyleMenuSwitch}`) + " type-label!"}><input type="checkbox" checked={item.is_published} onChange={(event) => void patchItem(item.id, { is_published: event.target.checked })} /><i /><span>{item.is_published ? 'Published' : 'Unpublished'}</span></label></td>
              <td><div className="flex justify-center gap-1"><button type="button" className="grid size-9 cursor-pointer place-items-center rounded-lg border-0 bg-transparent hover:bg-(--manage-page)" aria-label={`Edit ${item.name}`} title="Edit" onClick={() => setDraft(itemDraft(item))}><Pencil size={15} /></button><button type="button" className="grid size-9 cursor-pointer place-items-center rounded-lg border-0 bg-transparent text-danger hover:bg-danger/10" aria-label={`Delete ${item.name}`} title="Delete" onClick={() => setDeletingItem(item)}><Trash2 size={15} /></button></div></td>
            </tr>)}
          </DataTable></div>
          <div className="hidden gap-2 max-[760px]:grid">
            {!visibleItems.length ? <div className="rounded-xl border border-(--manage-line) bg-(--manage-surface) p-4 text-center text-(--manage-muted) type-supporting">No menu items found. Adjust the filters or add an item.</div> : visibleItems.map((item) => <article key={item.id} className="grid grid-cols-[64px_minmax(0,1fr)_auto] items-center gap-3 rounded-xl border border-(--manage-line) bg-(--manage-surface) p-3 shadow-sm">
              {item.image ? <img src={item.image} alt="" className="size-16 rounded-xl bg-(--manage-selected) object-cover" /> : <span className="grid size-16 place-items-center rounded-xl bg-(--manage-selected) text-(--manage-muted)"><Utensils size={19} /></span>}
              <div className="min-w-0"><strong className="block truncate text-(--manage-ink) type-supporting">{item.name}</strong><span className="mt-0.5 block truncate text-(--manage-muted) type-caption">{categoryNames.get(item.category_id) || 'Unknown'}</span><span className="mt-1 block text-(--manage-ink) type-label">{npr(item.price)}</span><div className="mt-1.5 flex flex-wrap items-center gap-1">{item.is_today_special ? <span className="rounded-full bg-amber-100 px-2 py-0.5 text-amber-800 type-caption">Special</span> : null}{item.is_offer ? <span className="rounded-full bg-blue-100 px-2 py-0.5 text-blue-800 type-caption">{item.offer_label || 'Offer'}</span> : null}</div></div>
              <div className="flex items-center gap-1 self-start"><button type="button" className={`menu-status min-h-7! gap-1! px-2! py-1! type-caption! is-${item.is_available ? 'available' : 'sold-out'} ${menuStyleMenuStatus}`} onClick={() => void patchItem(item.id, { is_available: !item.is_available })}><i />{item.is_available ? 'In stock' : 'Sold out'}</button><details className="relative"><summary className="grid size-8 cursor-pointer list-none place-items-center rounded-lg border-0 bg-transparent text-(--manage-muted) hover:bg-(--manage-page) [&::-webkit-details-marker]:hidden" aria-label={`Actions for ${item.name}`}><MoreHorizontal size={18} /></summary><div className="absolute right-0 top-9 z-20 flex gap-1 rounded-lg border border-(--manage-line) bg-(--manage-surface) p-1.5 shadow-xl"><button type="button" className="grid size-9 place-items-center rounded-md border-0 bg-transparent text-(--manage-ink) hover:bg-(--manage-page)" aria-label={`Edit ${item.name}`} title="Edit" onClick={() => setDraft(itemDraft(item))}><Pencil size={16} /></button><button type="button" className={`grid size-9 place-items-center rounded-md border-0 bg-transparent hover:bg-(--manage-page) ${item.is_published ? 'text-(--manage-accent)' : 'text-(--manage-muted)'}`} aria-label={`${item.is_published ? 'Unpublish' : 'Publish'} ${item.name}`} title={item.is_published ? 'Unpublish' : 'Publish'} onClick={() => void patchItem(item.id, { is_published: !item.is_published })}>{item.is_published ? <Eye size={16} /> : <EyeOff size={16} />}</button><button type="button" className="grid size-9 place-items-center rounded-md border-0 bg-transparent text-danger hover:bg-danger/10" aria-label={`Delete ${item.name}`} title="Delete" onClick={() => setDeletingItem(item)}><Trash2 size={16} /></button></div></details></div>
            </article>)}
            <button type="button" className="mt-1 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-(--manage-accent) px-4 text-white type-supporting disabled:opacity-60" disabled={!categories.length} onClick={() => setDraft(emptyDraft(categories[0]?.id))}><Plus size={18} /> Add item</button>
          </div>
        </div>
      </div>}
      {deletingCategory ? <div className={`menu-confirm ${menuStyleMenuConfirm}`} role="dialog" aria-modal="true" aria-labelledby="delete-category-title"><div><h2 className="type-card-title!" id="delete-category-title">Delete {deletingCategory.name}?</h2>{(counts.get(deletingCategory.id) || 0) > 0 ? <><p className="type-body!">This category contains {counts.get(deletingCategory.id)} item(s). Choose where to move them first.</p><Field label="Move items to"><SelectInput value={moveTarget} onChange={(event) => setMoveTarget(event.target.value)}><option value="">Choose another category</option>{categories.filter((category) => category.id !== deletingCategory.id).map((category) => <option value={category.id} key={category.id}>{category.name}</option>)}</SelectInput></Field></> : <p className="type-body!">The empty category will be removed.</p>}<footer><button type="button" className={`manage-button  inline-flex min-h-8 items-center justify-center gap-2 rounded border border-(--manage-line) bg-(--manage-surface) px-3 py-1.5 type-label! text-(--manage-ink) no-underline cursor-pointer [&.is-primary]:border-(--manage-accent) [&.is-primary]:bg-(--manage-accent) [&.is-primary]:text-white [&.is-danger]:border-red-200 [&.is-danger]:text-red-700 disabled:cursor-wait disabled:opacity-60 ${workspaceStyleManageButton} ${menuStyleManageButton}`} onClick={() => setDeletingCategory(null)}>Cancel</button><button type="button" className={`manage-button is-primary  inline-flex min-h-8 items-center justify-center gap-2 rounded border border-(--manage-line) bg-(--manage-surface) px-3 py-1.5 type-label! text-(--manage-ink) no-underline cursor-pointer [&.is-primary]:border-(--manage-accent) [&.is-primary]:bg-(--manage-accent) [&.is-primary]:text-white [&.is-danger]:border-red-200 [&.is-danger]:text-red-700 disabled:cursor-wait disabled:opacity-60 ${workspaceStyleManageButton} ${menuStyleManageButton}`} disabled={(counts.get(deletingCategory.id) || 0) > 0 && !moveTarget} onClick={() => void deleteCategory()}>Delete category</button></footer></div></div> : null}
      {deletingItem ? <div className={`menu-confirm ${menuStyleMenuConfirm}`} role="dialog" aria-modal="true" aria-labelledby="delete-item-title"><div><h2 className="type-card-title!" id="delete-item-title">Delete {deletingItem.name}?</h2><p className="type-body!">This removes the item from the dashboard and public menu. This action cannot be undone.</p><footer><button type="button" className={`manage-button  inline-flex min-h-8 items-center justify-center gap-2 rounded border border-(--manage-line) bg-(--manage-surface) px-3 py-1.5 type-label! text-(--manage-ink) no-underline cursor-pointer [&.is-primary]:border-(--manage-accent) [&.is-primary]:bg-(--manage-accent) [&.is-primary]:text-white [&.is-danger]:border-red-200 [&.is-danger]:text-red-700 disabled:cursor-wait disabled:opacity-60 ${workspaceStyleManageButton} ${menuStyleManageButton}`} onClick={() => setDeletingItem(null)}>Cancel</button><button type="button" className={`manage-button is-primary  inline-flex min-h-8 items-center justify-center gap-2 rounded border border-(--manage-line) bg-(--manage-surface) px-3 py-1.5 type-label! text-(--manage-ink) no-underline cursor-pointer [&.is-primary]:border-(--manage-accent) [&.is-primary]:bg-(--manage-accent) [&.is-primary]:text-white [&.is-danger]:border-red-200 [&.is-danger]:text-red-700 disabled:cursor-wait disabled:opacity-60 ${workspaceStyleManageButton} ${menuStyleManageButton}`} onClick={() => void removeItem()}>Delete item</button></footer></div></div> : null}
      {draft ? <><button type="button" className={`menu-drawer-backdrop ${menuStyleMenuDrawerBackdrop} transition-opacity duration-200 motion-reduce:transition-none starting:opacity-0 ${drawerClosing ? 'opacity-0' : 'opacity-100'}`} aria-label="Close item editor" onClick={() => closeDrawer()} /><aside className={`menu-item-drawer ${menuStyleMenuItemDrawer} transition-transform duration-200 ease-out motion-reduce:transition-none starting:translate-x-full ${drawerClosing ? 'translate-x-full' : 'translate-x-0'}`} role="dialog" aria-modal="true" aria-labelledby="menu-item-editor-title"><header><div><h2 className="type-card-title!" id="menu-item-editor-title">{draft.id ? 'Edit item' : 'Add item'}</h2><p className="type-body!">{draft.id ? 'Update this menu item.' : 'Create a new menu item.'}</p></div><button type="button" aria-label="Close item editor" onClick={() => closeDrawer()}><X size={20} /></button></header><form onSubmit={saveItem}><div className={`menu-drawer-fields ${menuStyleMenuDrawerFields}`}>
        <Field label="Item name"><TextInput required value={draft.name} onChange={(event) => setDraft({ ...draft, name: event.target.value })} placeholder="e.g. Chicken Momo" /></Field>
        <div className={`menu-drawer-pair ${menuStyleMenuDrawerPair}`}><div className="grid min-w-0 content-start gap-[5px] [&>details]:w-full!"><span className="form-label text-(length:--t2c-text-sm) font-medium text-(--manage-ink)">Category</span><FilterSelect label="Category" value={String(draft.category_id || '')} onChange={(value) => setDraft({ ...draft, category_id: Number(value) })} options={[['', 'Select category'], ...categories.map((category) => [String(category.id), category.name] as const)]} /></div><Field label="Price (NPR)"><TextInput required inputMode="decimal" value={draft.price} onChange={(event) => setDraft({ ...draft, price: event.target.value })} placeholder="e.g. 220" /></Field></div>
        <Field label="Description" hint={`${draft.description.length}/500`}><TextArea maxLength={500} value={draft.description} onChange={(event) => setDraft({ ...draft, description: event.target.value })} /></Field>
        <div className="grid gap-[5px]"><span className="text-(length:--t2c-text-sm) font-medium text-(--manage-ink)">Item image</span><ImageAdjustInput key={draft.removeImage ? 'removed' : 'active'} label={draft.currentImage || draft.image ? 'Replace item image' : 'Choose and crop image'} mode="featured" currentUrl={draft.removeImage ? '' : draft.currentImage} onChange={(file) => setDraft({ ...draft, image: file, removeImage: false })} />{draft.currentImage || draft.image ? <button type="button" className={`menu-remove-image ${menuStyleMenuRemoveImage}`} onClick={() => setDraft({ ...draft, image: null, currentImage: '', removeImage: true })} aria-label="Remove item image" title="Remove item image"><Trash2 size={13} /></button> : null}</div>
        <Toggle label="Published" description="Show this item on the public menu" checked={draft.is_published} onChange={(checked) => setDraft({ ...draft, is_published: checked })} />
        <Toggle label="In stock" description="Turn off to hide this item from the public menu and ordering immediately" checked={draft.is_available} onChange={(checked) => setDraft({ ...draft, is_available: checked })} />
        <details className={`menu-editor-section ${menuStyleMenuEditorSection}`}><summary><span><strong className="type-supporting!">Price variants</strong><small className="type-caption!">Add sizes or options such as small / large</small></span><Plus size={15} /></summary><div>{draft.price_variants.map((variant, index) => <div className={`menu-variant-row ${menuStyleMenuVariantRow}`} key={index}><TextInput aria-label={`Variant ${index + 1} name`} value={variant.label} onChange={(event) => setDraft({ ...draft, price_variants: draft.price_variants.map((item, itemIndex) => itemIndex === index ? { ...item, label: event.target.value } : item) })} placeholder="Large" /><TextInput aria-label={`Variant ${index + 1} price`} inputMode="decimal" value={variant.price} onChange={(event) => setDraft({ ...draft, price_variants: draft.price_variants.map((item, itemIndex) => itemIndex === index ? { ...item, price: event.target.value } : item) })} placeholder="300" /><button type="button" aria-label={`Remove variant ${index + 1}`} onClick={() => setDraft({ ...draft, price_variants: draft.price_variants.filter((_, itemIndex) => itemIndex !== index) })}><Trash2 size={14} /></button></div>)}<button type="button" className={`manage-button  inline-flex min-h-8 items-center justify-center gap-2 rounded border border-(--manage-line) bg-(--manage-surface) px-3 py-1.5 type-label! text-(--manage-ink) no-underline cursor-pointer [&.is-primary]:border-(--manage-accent) [&.is-primary]:bg-(--manage-accent) [&.is-primary]:text-white [&.is-danger]:border-red-200 [&.is-danger]:text-red-700 disabled:cursor-wait disabled:opacity-60 ${workspaceStyleManageButton} ${menuStyleManageButton}`} onClick={() => setDraft({ ...draft, price_variants: [...draft.price_variants, { label: '', price: '' }] })}><Plus size={14} /> Add variant</button></div></details>
        <details className={`menu-editor-section ${menuStyleMenuEditorSection}`}><summary><span><strong className="type-supporting!">Add-ons</strong><small className="type-caption!">Add extras customers can include with this item</small></span><Plus size={15} /></summary><div>{draft.add_ons.map((addOn, index) => <div className={`menu-variant-row ${menuStyleMenuVariantRow}`} key={index}><TextInput aria-label={`Add-on ${index + 1} name`} value={addOn.name} onChange={(event) => setDraft({ ...draft, add_ons: draft.add_ons.map((item, itemIndex) => itemIndex === index ? { ...item, name: event.target.value } : item) })} placeholder="Extra cheese" /><TextInput aria-label={`Add-on ${index + 1} price`} inputMode="decimal" value={addOn.price} onChange={(event) => setDraft({ ...draft, add_ons: draft.add_ons.map((item, itemIndex) => itemIndex === index ? { ...item, price: event.target.value } : item) })} placeholder="50" /><button type="button" aria-label={`Remove add-on ${index + 1}`} onClick={() => setDraft({ ...draft, add_ons: draft.add_ons.filter((_, itemIndex) => itemIndex !== index) })}><Trash2 size={14} /></button></div>)}<button type="button" className={`manage-button  inline-flex min-h-8 items-center justify-center gap-2 rounded border border-(--manage-line) bg-(--manage-surface) px-3 py-1.5 type-label! text-(--manage-ink) no-underline cursor-pointer [&.is-primary]:border-(--manage-accent) [&.is-primary]:bg-(--manage-accent) [&.is-primary]:text-white [&.is-danger]:border-red-200 [&.is-danger]:text-red-700 disabled:cursor-wait disabled:opacity-60 ${workspaceStyleManageButton} ${menuStyleManageButton}`} onClick={() => setDraft({ ...draft, add_ons: [...draft.add_ons, { name: '', price: '' }] })}><Plus size={14} /> Add add-on</button></div></details>
        <details className={`menu-editor-section ${menuStyleMenuEditorSection}`}><summary><span><strong className="type-supporting!">Spice levels</strong><small className="type-caption!">Comma-separated choices such as Mild, Medium, Hot</small></span><Plus size={15} /></summary><div><TextInput value={draft.spice_levels.join(', ')} onChange={(event) => setDraft({ ...draft, spice_levels: event.target.value.split(',').map((level) => level.trim()).filter(Boolean) })} placeholder="Mild, Medium, Hot" /></div></details>
        <details className={`menu-editor-section ${menuStyleMenuEditorSection}`}><summary><span><strong className="type-supporting!">Today&apos;s special</strong><small className="type-caption!">Highlight now or during an optional period</small></span><Tag size={15} /></summary><div><label className={(`menu-editor-check ${menuStyleMenuEditorCheck}`) + " type-label!"}><input type="checkbox" checked={draft.is_today_special} onChange={(event) => setDraft({ ...draft, is_today_special: event.target.checked })} /> Mark as today&apos;s special</label>{draft.is_today_special ? <div className={`menu-drawer-pair ${menuStyleMenuDrawerPair}`}><Field label="Starts (optional)"><TextInput type="datetime-local" value={draft.special_starts_at} onChange={(event) => setDraft({ ...draft, special_starts_at: event.target.value })} /></Field><Field label="Ends (optional)"><TextInput type="datetime-local" value={draft.special_ends_at} onChange={(event) => setDraft({ ...draft, special_ends_at: event.target.value })} /></Field></div> : null}</div></details>
        <details className={`menu-editor-section ${menuStyleMenuEditorSection}`}><summary><span><strong className="type-supporting!">Offer settings</strong><small className="type-caption!">Add a discount or timed offer</small></span><Tag size={15} /></summary><div><label className={(`menu-editor-check ${menuStyleMenuEditorCheck}`) + " type-label!"}><input type="checkbox" checked={draft.is_offer} onChange={(event) => setDraft({ ...draft, is_offer: event.target.checked })} /> Show as offer</label>{draft.is_offer ? <><div className={`menu-drawer-pair ${menuStyleMenuDrawerPair}`}><Field label="Original price"><TextInput inputMode="decimal" value={draft.original_price} onChange={(event) => setDraft({ ...draft, original_price: event.target.value })} /></Field><Field label="Offer label"><TextInput value={draft.offer_label} onChange={(event) => setDraft({ ...draft, offer_label: event.target.value })} placeholder="e.g. Save 20%" /></Field></div><div className={`menu-drawer-pair ${menuStyleMenuDrawerPair}`}><Field label="Starts (optional)"><TextInput type="datetime-local" value={draft.offer_starts_at} onChange={(event) => setDraft({ ...draft, offer_starts_at: event.target.value })} /></Field><Field label="Ends (optional)"><TextInput type="datetime-local" value={draft.offer_ends_at} onChange={(event) => setDraft({ ...draft, offer_ends_at: event.target.value })} /></Field></div></> : null}</div></details>
      </div><footer><button type="button" className={`manage-button  inline-flex min-h-8 items-center justify-center gap-2 rounded border border-(--manage-line) bg-(--manage-surface) px-3 py-1.5 type-label! text-(--manage-ink) no-underline cursor-pointer [&.is-primary]:border-(--manage-accent) [&.is-primary]:bg-(--manage-accent) [&.is-primary]:text-white [&.is-danger]:border-red-200 [&.is-danger]:text-red-700 disabled:cursor-wait disabled:opacity-60 ${workspaceStyleManageButton} ${menuStyleManageButton}`} onClick={() => closeDrawer()}>Cancel</button><button className={`manage-button is-primary  inline-flex min-h-8 items-center justify-center gap-2 rounded border border-(--manage-line) bg-(--manage-surface) px-3 py-1.5 type-label! text-(--manage-ink) no-underline cursor-pointer [&.is-primary]:border-(--manage-accent) [&.is-primary]:bg-(--manage-accent) [&.is-primary]:text-white [&.is-danger]:border-red-200 [&.is-danger]:text-red-700 disabled:cursor-wait disabled:opacity-60 ${workspaceStyleManageButton} ${menuStyleManageButton}`} disabled={saving}>{saving ? 'Saving.' : 'Save item'}</button></footer></form></aside></> : null}
    </section>
  )
}

