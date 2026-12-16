import { useEffect, useRef, useState, type FormEvent, type SyntheticEvent } from 'react'
import ArrowRight from 'lucide-react/dist/esm/icons/arrow-right.js'
import ArrowUp from 'lucide-react/dist/esm/icons/arrow-up.js'
import ChevronLeft from 'lucide-react/dist/esm/icons/chevron-left.js'
import ChevronRight from 'lucide-react/dist/esm/icons/chevron-right.js'
import CircleSlash2 from 'lucide-react/dist/esm/icons/circle-slash-2.js'
import Coffee from 'lucide-react/dist/esm/icons/coffee.js'
import Menu from 'lucide-react/dist/esm/icons/menu.js'
import Mail from 'lucide-react/dist/esm/icons/mail.js'
import MessageCircle from 'lucide-react/dist/esm/icons/message-circle.js'
import QrCode from 'lucide-react/dist/esm/icons/qr-code.js'
import Settings from 'lucide-react/dist/esm/icons/settings.js'
import ShieldCheck from 'lucide-react/dist/esm/icons/shield-check.js'
import UserRound from 'lucide-react/dist/esm/icons/user-round.js'
import UsersRound from 'lucide-react/dist/esm/icons/users-round.js'
import X from 'lucide-react/dist/esm/icons/x.js'
import { FaFacebookF, FaInstagram, FaWhatsapp } from 'react-icons/fa'
import { apiFetch, displayError } from '../../lib/api'
import { Button, ButtonLink } from '../../design-system/Button'
import { Heading } from '../../design-system/Heading'
import brandLogo from '../../../../theme/static/branding/tap2connect-logo-optimized.webp'
import heroPerson from '../../../../theme/static/home/hero-person-phone-card-transparent.webp'
import audienceStudent from '../../../../theme/static/home/figma-assets/audience-student-mobile.webp'
import audienceProfessional from '../../../../theme/static/home/figma-assets/audience-professional-mobile.webp'
import audienceOrganization from '../../../../theme/static/home/figma-assets/audience-business-mobile.webp'
import audienceCafe from '../../../../theme/static/home/figma-assets/audience-cafe-pilot.webp'
import howProfileEditor from '../../../../theme/static/home/figma-assets/how-profile-editor.webp'
import howTapShare from '../../../../theme/static/home/figma-assets/how-tap-share.webp'
import howLiveProfile from '../../../../theme/static/home/figma-assets/how-live-profile.webp'
import previewPlastic from '../../../../theme/static/home/figma-assets/cr80-plastic-transparent.webp'
import previewMetal from '../../../../theme/static/home/figma-assets/cr80-metal-transparent.webp'
import previewWood from '../../../../theme/static/home/figma-assets/cr80-wood-transparent.webp'
import previewCustom from '../../../../theme/static/home/figma-assets/cr80-custom-transparent.webp'
import cafeContactArtwork from '../../../../theme/static/home/figma-assets/contact-cafe-landscape.webp'
import cafeContactPortrait from '../../../../theme/static/home/figma-assets/contact-cafe-portrait.webp'
import personalContactArtwork from '../../../../theme/static/home/figma-assets/contact-personal.webp'
import educationContactArtwork from '../../../../theme/static/home/figma-assets/contact-education.webp'
import professionalProfilePreview from '../../../../theme/static/home/figma-assets/live-profile-professional.webp'
import cafeProfilePreview from '../../../../theme/static/home/figma-assets/live-profile-cafe.webp'
import clubProfilePreview from '../../../../theme/static/home/figma-assets/live-profile-club.webp'

const products = [
  { name: 'Plastic Card', detail: 'Everyday ready', image: previewPlastic, key: 'plastic' },
  { name: 'Metal Card', detail: 'Made to impress', image: previewMetal, key: 'metal' },
  { name: 'Wood Card', detail: 'Naturally unique', image: previewWood, key: 'wood' },
  { name: 'Custom Card', detail: 'Your brand, your way', image: previewCustom, key: 'custom' },
] as const

const audiences = [
  { name: 'Professionals', image: audienceProfessional, enquiry: 'personal' },
  { name: 'Students', image: audienceStudent, enquiry: 'personal' },
  { name: 'Cafés & restaurants', image: audienceCafe, enquiry: 'cafe' },
  { name: 'Schools & teams', image: audienceOrganization, enquiry: 'team' },
] as const

const enquiryOptions = [
  { id: 'personal', label: 'Personal card', Icon: UserRound },
  { id: 'cafe', label: 'Café & restaurant', Icon: Coffee },
  { id: 'team', label: 'School or team', Icon: UsersRound },
] as const

type Enquiry = (typeof enquiryOptions)[number]['id']

const footerFitOptions: Array<{ id: Enquiry; label: string }> = [
  { id: 'personal', label: 'Personal' },
  { id: 'cafe', label: 'Café' },
  { id: 'team', label: 'School' },
]

const contactArtwork = {
  personal: {
    image: personalContactArtwork,
    alt: 'A professional sharing her digital contact profile on a phone',
    title: 'Make every introduction count.',
    description: 'Share your contact details and links in one simple tap.',
  },
  cafe: {
    image: cafeContactArtwork,
    alt: 'Digital café menu beside a Tap2Connect table card',
    title: 'A better table experience starts here.',
    description: 'Let customers explore your menu, share feedback and find you—all with a simple tap.',
  },
  team: {
    image: educationContactArtwork,
    alt: 'University students sharing a digital profile with an NFC card',
    title: 'Connect your school or team.',
    description: 'Give students and staff a simple way to share the right details.',
  },
} as const

const homeContainer = 'mx-auto w-[min(1380px,calc(100%-80px))] max-[1000px]:w-[calc(100%-48px)] max-[700px]:w-[calc(100%-36px)]'

const homeDisplay = 'text-[clamp(2.75rem,5.4vw,var(--t2c-text-display))]! font-[number:var(--t2c-font-weight-extrabold)]! leading-[1.04]! tracking-[-0.045em]!'
const homeHeading = 'text-[clamp(2.25rem,4vw,var(--t2c-text-heading))]! font-bold! leading-[1.12]! tracking-[-0.035em]!'
const homeBody = 'text-[length:var(--t2c-text-lg)]! font-normal! leading-relaxed!'
const homeSmall = 'text-[length:var(--t2c-text-sm)]! font-normal! leading-normal!'
const homeSmallHeading = 'text-[length:var(--t2c-text-sm)]! font-medium! leading-snug!'
const homeFieldLabel = 'text-base font-medium leading-snug'
const homeField = 'text-base! font-normal! placeholder:text-base placeholder:font-normal'

function Logo() {
  return <span className="inline-flex items-center gap-2.5">
    <img className="size-11 object-contain max-[700px]:size-9" src={brandLogo} alt="" />
    <span className="grid gap-0.5">
      <strong className="text-xl font-bold leading-tight whitespace-nowrap">TAP<span className="text-primary">2</span>CONNECT</strong>
      <small className={`${homeSmallHeading} tracking-widest text-success`}>NEPAL</small>
    </span>
  </span>
}

function Header() {
  const [open, setOpen] = useState(false)
  const [checkingLogin, setCheckingLogin] = useState(false)
  async function openLogin() {
    setCheckingLogin(true)
    try {
      const session = await apiFetch<{ authenticated: boolean; redirectPath: string }>('/api/session/')
      window.location.assign(session.authenticated && session.redirectPath ? session.redirectPath : '/login/')
    } catch {
      window.location.assign('/login/')
    }
  }
  return <header className="relative z-20 border-b border-border bg-surface text-foreground"><div className={`${homeContainer} flex min-h-[82px] items-center justify-between max-[700px]:min-h-[66px]`}>
    <a href="#home" aria-label="Tap2Connect Nepal home"><Logo /></a>
    <button className="cursor-pointer rounded-md p-2 min-[701px]:hidden" type="button" aria-label={open ? 'Close navigation' : 'Open navigation'} aria-expanded={open} onClick={() => setOpen(!open)}>{open ? <X /> : <Menu />}</button>
    <nav className={`${open ? 'flex' : 'hidden'} text-base font-normal items-center gap-8 min-[701px]:flex max-[1000px]:gap-4 max-[700px]:absolute max-[700px]:top-full max-[700px]:right-0 max-[700px]:left-0 max-[700px]:flex-col max-[700px]:items-stretch max-[700px]:gap-2 max-[700px]:bg-surface max-[700px]:p-4 max-[700px]:shadow-md`} aria-label="Main navigation">
      {[['Home', '#home'], ['Products', '#cards'], ['How it works', '#how-it-works'], ['Contact', '#contact']].map(([label, href]) => <a className="relative text-base font-normal hover:text-primary! after:absolute after:bottom-0 after:left-0 after:h-px after:w-full after:origin-left after:scale-x-0 after:bg-primary after:transition-transform after:duration-300 hover:after:scale-x-100 focus-visible:after:scale-x-100 motion-reduce:after:transition-none max-[700px]:py-2" key={href} href={href} onClick={() => setOpen(false)}>{label}</a>)}
      <Button type="button" variant="secondary" disabled={checkingLogin} onClick={openLogin}>{checkingLogin ? 'Checking…' : 'Log in'}</Button>
    </nav>
  </div></header>
}

function Hero() {
  return <section className="bg-background text-foreground" id="home"><div className={`${homeContainer} grid min-h-[680px] grid-cols-[48%_52%] items-center [@media(min-width:1001px)_and_(max-height:760px)]:min-h-[calc(100svh-82px)] max-[1000px]:min-h-[580px] max-[700px]:flex max-[700px]:min-h-0 max-[700px]:flex-col`}>
    <div className="relative z-1 py-9 max-[700px]:w-full max-[700px]:pt-12 max-[700px]:pb-0">
      <Heading as="h1" variant="display" className={`mb-6! ${homeDisplay}`}>One tap.<br />Endless connections<span className="text-primary">.</span></Heading>
      <p className={`mb-7 max-w-[550px] text-muted max-[700px]:max-w-[380px] ${homeBody}`}>NFC cards and QR profiles for people and businesses in Nepal.</p>
      <div className="flex flex-wrap gap-3 max-[700px]:max-w-[390px] max-[700px]:flex-col"><ButtonLink href="#cards">Explore cards <ArrowRight size={17} /></ButtonLink><ButtonLink variant="secondary" href="#live-profile">View a live profile <ArrowRight size={17} /></ButtonLink></div>
      <div className={`mt-9 flex flex-wrap gap-5 text-muted max-[1000px]:gap-3 max-[700px]:mt-6 ${homeSmall}`}>
        <span className="inline-flex items-center gap-2"><CircleSlash2 size={20} /> No app needed</span><span className="inline-flex items-center gap-2"><Settings size={20} /> Easy to update</span><span className="inline-flex items-center gap-2"><ShieldCheck size={20} /> Made for Nepal</span>
      </div>
    </div>
    <div className="flex h-[680px] min-w-0 items-end justify-center overflow-hidden select-none max-[1000px]:h-[580px] max-[700px]:mt-2 max-[700px]:h-[320px] max-[700px]:w-full max-[390px]:h-[300px] min-[1001px]:max-h-[calc(100svh-82px)]" onContextMenu={(event) => event.preventDefault()}>
      <img className="pointer-events-none block h-full w-[110%] max-w-none shrink-0 -translate-x-[8%] object-contain object-bottom select-none max-[700px]:w-[112%] max-[700px]:-translate-x-[clamp(58px,18vw,82px)] max-[390px]:w-[108%]" src={heroPerson} alt="A Tap2Connect card and a digital profile shown together" fetchPriority="high" draggable={false} />
    </div>
  </div></section>
}

function HowItWorks() {
  const steps = [
    {
      number: '1',
      title: 'Create your profile',
      image: howProfileEditor,
      alt: 'A complete phone showing the Tap2Connect profile editor',
      description: 'Add your contact details, links and branding in minutes.',
    },
    {
      number: '2',
      title: 'Tap or scan',
      image: howTapShare,
      alt: 'A complete phone showing an NFC and QR sharing screen',
      description: 'Share instantly through NFC or a simple QR code.',
    },
    {
      number: '3',
      title: 'Stay connected',
      image: howLiveProfile,
      alt: 'A complete phone showing a live digital profile and saved contact confirmation',
      description:
        'Visitors save your details and return to an always-current profile.',
    },
  ]
  return (
    <section
      className="border-t border-border bg-background py-16 max-[700px]:py-10"
      id="how-it-works"
    >
      <div className={homeContainer}>
        <div className="mx-auto mb-8 grid max-w-2xl gap-3 text-center">
          <p className={` text-primary ${homeSmallHeading}`}>HOW IT WORKS</p>
          <Heading as="h2" variant="display" className={homeHeading}>
            Tap. Share. Connect<span className="text-primary">.</span>
          </Heading>
          <p className={` text-muted ${homeBody}`}>
            From your first setup to every new connection, Tap2Connect keeps
            sharing simple.
          </p>
        </div>
        <div className="relative grid grid-cols-3 items-end max-[700px]:flex max-[700px]:snap-x max-[700px]:snap-mandatory max-[700px]:gap-4 max-[700px]:overflow-x-auto">
          <svg
            className="pointer-events-none absolute top-1 left-[3%] h-[72%] w-[94%] overflow-visible fill-none stroke-primary max-[700px]:hidden [&_path]:stroke-2 [&_circle]:fill-surface [&_circle]:stroke-[6]"
            viewBox="0 0 1200 360"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <path d="M70 220 C260 120 330 280 510 190 S780 110 900 205 S1070 250 1140 165" />
            <circle cx="330" cy="210" r="7" />
            <circle cx="725" cy="155" r="7" />
            <circle cx="1010" cy="220" r="7" />
          </svg>
          <span
            className="absolute z-10 grid size-14 place-items-center rounded-xl bg-surface text-primary shadow-md max-[700px]:hidden top-1/4 left-[1%]"
            aria-hidden="true"
          >
            <UserRound />
          </span>
          <span
            className="absolute z-10 grid size-14 place-items-center rounded-xl bg-surface text-primary shadow-md max-[700px]:hidden top-[32%] left-[66%]"
            aria-hidden="true"
          >
            <QrCode />
          </span>
          <span
            className="absolute z-10 grid size-14 place-items-center rounded-xl bg-surface text-primary shadow-md max-[700px]:hidden top-[29%] right-[0.5%]"
            aria-hidden="true"
          >
            <UsersRound />
          </span>
          {steps.map((step, index) => (
            <article
              className="group relative min-w-0 max-[700px]:w-full max-[700px]:shrink-0 max-[700px]:snap-start"
              key={step.number}
            >
              <div className="relative grid h-[clamp(390px,50vh,500px)] place-items-center max-[700px]:h-[365px]">
                <span
                  className="grid size-56 place-items-center rounded-full bg-primary-soft before:size-36 before:rounded-full before:border before:border-border"
                  aria-hidden="true"
                />
                {index === 1 && (
                  <img
                    className="absolute top-1/4 left-[11%] w-[48%] -rotate-11 drop-shadow-lg motion-safe:transition-transform motion-safe:group-hover:-rotate-8"
                    src={previewPlastic}
                    alt=""
                    loading="lazy"
                    draggable={false}
                  />
                )}
                <img
                  className={`absolute bottom-0 h-full -translate-x-1/2 object-contain drop-shadow-lg motion-safe:transition-transform motion-safe:group-hover:-translate-y-1 ${index === 1 ? 'left-[57%] w-[86%] max-[700px]:w-[96%]' : 'left-1/2 w-[65%] max-[700px]:w-[72%]'}`}
                  src={step.image}
                  alt={step.alt}
                  loading="lazy"
                  draggable={false}
                />
              </div>
              <div className="flex min-h-28 items-start gap-3 px-2 pt-3">
                <span className="grid size-10 shrink-0 place-items-center rounded-full border-4 border-primary-soft bg-primary text-sm font-semibold text-primary-foreground">
                  {step.number}
                </span>
                <div>
                  <Heading as="h3" variant="card-title" className="text-2xl! font-medium! leading-snug!">
                    {step.title}
                  </Heading>
                  <p className={` text-muted ${homeBody}`}>{step.description}</p>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}

const liveProfiles = [
  { id: 'professional', tab: 'Professional', title: 'Robin Dhami', preview: professionalProfilePreview },
  { id: 'cafe', tab: 'Café', title: 'Jyapu Cafe', preview: cafeProfilePreview },
  { id: 'club', tab: 'Club', title: 'Ram Gautam', preview: clubProfilePreview },
] as const

function LiveProfiles() {
  const [active, setActive] = useState(0)
  const pointerStart = useRef<number | null>(null)
  const didSwipe = useRef(false)
  const positionFor = (index: number) => {
    if (index === active) return 'z-5 cursor-default opacity-100 transform-[translateX(-50%)_translateZ(100px)_scale(1)]'
    const right = (index - active + liveProfiles.length) % liveProfiles.length === 1
    return right
      ? 'z-2 cursor-pointer opacity-70 saturate-80 transform-[translateX(calc(-50%_-_255px))_translateY(45px)_translateZ(-90px)_rotateY(-15deg)_scale(0.84)] max-[900px]:transform-[translateX(calc(-50%_-_205px))_translateY(48px)_translateZ(-90px)_rotateY(-15deg)_scale(0.78)] max-[700px]:opacity-40 max-[700px]:transform-[translateX(calc(-50%_+_150px))_translateY(42px)_translateZ(-100px)_rotateY(-18deg)_scale(0.78)]'
      : 'z-2 cursor-pointer opacity-70 saturate-80 transform-[translateX(calc(-50%_-_255px))_translateY(45px)_translateZ(-90px)_rotateY(15deg)_scale(0.84)] max-[900px]:transform-[translateX(calc(-50%_-_205px))_translateY(48px)_translateZ(-90px)_rotateY(15deg)_scale(0.78)] max-[700px]:opacity-40 max-[700px]:transform-[translateX(calc(-50%_-_150px))_translateY(42px)_translateZ(-100px)_rotateY(18deg)_scale(0.78)]'
  }
  const rotate = (direction: number) => setActive((current) => (current + direction + liveProfiles.length) % liveProfiles.length)
  return <section className="border-t border-border bg-background py-[68px] max-[700px]:py-14" id="live-profile"><div className={homeContainer}>
    <div className="mb-8">
      <p className={`mb-3 text-primary ${homeSmallHeading}`}>LIVE PROFILE PREVIEW</p>
      <h2 className={homeHeading}>Profiles in action<span className="text-primary">.</span></h2>
      <p className={`mt-3 max-w-2xl text-muted ${homeBody}`}>Explore professional, café and club profiles to see what visitors open with one tap.</p>
    </div>
    <div className="relative z-8 mx-auto mt-8 mb-1 flex w-max justify-center gap-2 rounded-full border border-border bg-surface p-1 shadow-md max-[700px]:mt-6 max-[700px]:w-full" role="tablist" aria-label="Choose a live profile">{liveProfiles.map((profile, index) => <button
      className="min-h-10 min-w-[125px] cursor-pointer rounded-full px-5 text-sm font-semibold text-muted transition-colors aria-selected:bg-primary aria-selected:text-primary-foreground aria-selected:shadow-md max-[700px]:min-w-0 max-[700px]:flex-1 max-[700px]:px-2"
      key={profile.id} type="button" role="tab" aria-selected={active === index} onClick={() => setActive(index)}
    >{profile.tab}</button>)}</div>
    <div className="relative -mt-2 h-[520px] overflow-hidden touch-pan-y select-none [perspective:1500px] max-[700px]:-ml-[18px] max-[700px]:h-[445px] max-[700px]:w-[calc(100%_+_36px)]" onPointerDown={(event) => { pointerStart.current = event.clientX; didSwipe.current = false }} onPointerUp={(event) => { if (pointerStart.current === null) return; const distance = event.clientX - pointerStart.current; if (Math.abs(distance) > 45) { didSwipe.current = true; rotate(distance > 0 ? -1 : 1) } pointerStart.current = null }}>
      {liveProfiles.map((profile, index) => <button
        className={`absolute top-7 left-1/2 w-[240px] border-0 bg-transparent p-0 [transform-style:preserve-3d] transition-[transform,opacity,filter] duration-[580ms] ease-[cubic-bezier(0.2,0.72,0.2,1)] motion-reduce:transition-none max-[700px]:top-[22px] max-[700px]:w-[200px] ${positionFor(index)}`}
        type="button" key={profile.id} aria-label={`Show ${profile.tab} profile`} aria-pressed={active === index} onClick={() => { if (didSwipe.current) { didSwipe.current = false; return } setActive(index) }}
      ><img className="pointer-events-none block h-auto w-full rounded-[38px] drop-shadow-[0_24px_30px_#10244322] max-[700px]:rounded-[30px]" src={profile.preview} alt={`${profile.title} ${profile.tab.toLowerCase()} profile preview`} loading="lazy" /></button>)}
      <button className="absolute top-[48%] left-[calc(50%_-_475px)] z-7 grid size-[42px] cursor-pointer place-items-center rounded-full border border-border bg-surface/90 text-foreground shadow-md max-[900px]:left-[6%] max-[700px]:top-[47%] max-[700px]:left-[7px] max-[700px]:size-9" type="button" aria-label="Previous profile" onClick={() => rotate(-1)}><ChevronLeft size={19} /></button>
      <button className="absolute top-[48%] right-[calc(50%_-_475px)] z-7 grid size-[42px] cursor-pointer place-items-center rounded-full border border-border bg-surface/90 text-foreground shadow-md max-[900px]:right-[6%] max-[700px]:top-[47%] max-[700px]:right-[7px] max-[700px]:size-9" type="button" aria-label="Next profile" onClick={() => rotate(1)}><ChevronRight size={19} /></button>
    </div>
  </div></section>
}

function Audience({ onSelect }: { onSelect: (id: Enquiry) => void }) {
  return <section className="border-t border-border bg-background py-20 max-[700px]:py-16"><div className={homeContainer}>
    <div className="mb-8">
      <p className={`mb-3 text-primary ${homeSmallHeading}`}>MADE FOR YOU</p>
      <h2 className={`mb-3 max-w-[930px] ${homeHeading}`}>Made for everyone<span className="text-primary">.</span></h2>
      <p className={`text-muted ${homeBody}`}>From personal introductions to places people love.</p>
    </div>
    <div className="grid grid-cols-4 gap-4 max-[700px]:grid-cols-2 max-[700px]:gap-2.5">
      {audiences.map(({ name, image, enquiry }) => <a
        href="#contact"
        key={name}
        onClick={() => onSelect(enquiry)}
        className="group relative h-[350px] overflow-hidden rounded-2xl bg-surface-subtle max-[1000px]:h-[300px] max-[700px]:h-[250px]"
      >
        <img className="size-full object-cover motion-safe:transition-transform motion-safe:group-hover:scale-105" src={image} alt="" loading="lazy" />
        <span className="pointer-events-none absolute inset-x-0 bottom-0 h-1/2 bg-linear-to-t from-black/70 to-transparent" aria-hidden="true" />
        <span className="absolute inset-x-4 bottom-5 flex items-end justify-between gap-2 text-white max-[700px]:inset-x-3 max-[700px]:bottom-3">
          <strong className="text-lg font-medium leading-snug max-[700px]:text-base">{name}</strong>
          <ArrowRight className="shrink-0" size={18} />
        </span>
      </a>)}
    </div>
  </div></section>
}

function ProductCard({ product }: { product: (typeof products)[number] }) {
  return <a href="#design-yours" className="block min-w-0 rounded-xl border border-border bg-surface p-3 pb-5">
    <div className="relative grid h-[215px] place-items-center overflow-hidden rounded-lg bg-surface-subtle max-[700px]:h-[220px]">
      <img className="absolute inset-0 size-full object-contain" src={product.image} alt={`${product.name} preview`} loading="lazy" />
    </div>
    <h3 className="mt-4 px-2 text-2xl font-medium leading-snug">{product.name}</h3>
    <p className="mt-1 px-2 text-base font-normal leading-relaxed text-muted">{product.detail}</p>
    <span className="mt-3 flex items-center gap-2 px-2 text-sm font-semibold text-primary">Design yours <ArrowRight size={16} /></span>
  </a>
}

function Products() {
  const [active, setActive] = useState(0)
  const product = products[active]
  return <section className="border-t border-border bg-background py-20 max-[700px]:py-16" id="cards"><div className={homeContainer}>
    <div className="mb-8">
      <p className={`mb-3 text-primary ${homeSmallHeading}`}>FIND YOUR FIT</p>
      <h2 className={`mb-3 ${homeHeading}`}>Choose your card<span className="text-primary">.</span></h2>
      <p className={`text-muted ${homeBody}`}>Four materials. One simple way to connect.</p>
    </div>
    <div className="grid grid-cols-4 gap-4 max-[700px]:hidden">
      {products.map((item) => <ProductCard key={item.key} product={item} />)}
    </div>
    <div className="hidden items-center gap-2 max-[700px]:flex" role="region" aria-roledescription="carousel" aria-label="Choose your card">
      <button className="grid size-9 shrink-0 cursor-pointer place-items-center rounded-full border border-border text-foreground hover:bg-surface-subtle" type="button" aria-label="Previous card" onClick={() => setActive((active + products.length - 1) % products.length)}><ChevronLeft size={20} /></button>
      <div className="min-w-0 flex-1"><ProductCard product={product} /></div>
      <button className="grid size-9 shrink-0 cursor-pointer place-items-center rounded-full border border-border text-foreground hover:bg-surface-subtle" type="button" aria-label="Next card" onClick={() => setActive((active + 1) % products.length)}><ChevronRight size={20} /></button>
    </div>
    <div className="mt-3 hidden justify-center max-[700px]:flex">
      {products.map((item, index) => <button className="cursor-pointer p-2" key={item.key} type="button" aria-label={`Show ${item.name}`} aria-current={index === active} onClick={() => setActive(index)}>
        <span className={`block h-2 rounded-full ${index === active ? 'w-6 bg-primary' : 'w-2 bg-border-strong'}`} />
      </button>)}
    </div>
  </div></section>
}

function Studio() {
  const [material, setMaterial] = useState<(typeof products)[number]['key']>('plastic')
  const [finish, setFinish] = useState('Matte')
  const [accent, setAccent] = useState('#3e57ff')
  const [name, setName] = useState('Tap2Connect Nepal')
  const image = products.find((item) => item.key === material)?.image ?? previewPlastic
  return <section className="bg-[#111a35] py-10 text-white max-[600px]:pt-16" id="design-yours" aria-labelledby="studio-title">
    <div className={`${homeContainer} grid min-h-[590px] grid-cols-[36%_64%] max-[900px]:grid-cols-1 max-[600px]:flex max-[600px]:flex-col`}>
      <div className="border-r border-white/20 pr-16 max-[900px]:border-0 max-[900px]:pr-0 max-[600px]:contents">
        <p className="mb-4 text-sm font-medium uppercase tracking-wide text-sky-300 max-[600px]:order-1">Design yours</p>
        <h2 id="studio-title" className={`mb-4 max-[600px]:order-2 ${homeHeading}`}>Make it yours.<br />Tap to stand out.</h2>
        <p className="text-base font-normal leading-relaxed text-white/75 max-[600px]:order-3">Customize every detail and see it come to life in real time.</p>
        <fieldset className="mt-6 max-[600px]:order-5">
          <legend className="mb-3 text-sm font-medium">Material</legend>
          <div className="grid grid-cols-4 gap-2">
            {products.map((item) => <button
              className="group grid cursor-pointer gap-2 text-center text-sm font-medium capitalize text-white/80"
              key={item.key} type="button" aria-pressed={material === item.key} onClick={() => setMaterial(item.key)}
            >
              <span className={`h-14 rounded-md border border-white/20 group-aria-pressed:border-sky-300 group-aria-pressed:ring-1 group-aria-pressed:ring-sky-300 ${
                item.key === 'metal' ? 'bg-[linear-gradient(145deg,#f2f2f2,#9b9da1_58%,#e3e3e3)]'
                  : item.key === 'wood' ? 'bg-[linear-gradient(140deg,#562915,#995528,#60311b)]'
                  : item.key === 'custom' ? 'bg-[linear-gradient(135deg,#052264,#124a9c_48%,#c19a44_49%,#09347c_57%,#041c4d)]'
                  : 'bg-slate-700'
              }`} />
              {item.key}
            </button>)}
          </div>
        </fieldset>
        <fieldset className="mt-6 max-[600px]:order-5">
          <legend className="mb-3 text-sm font-medium">Finish</legend>
          <div className="grid grid-cols-3 gap-2">
            {['Matte', 'Brushed', 'Gloss'].map((item) => <button
              className="min-h-10 cursor-pointer rounded-md border border-white/20 text-sm font-medium aria-pressed:border-sky-300 aria-pressed:text-sky-300"
              key={item} type="button" aria-pressed={finish === item} onClick={() => setFinish(item)}
            >{item}</button>)}
          </div>
        </fieldset>
        <fieldset className="mt-6 max-[600px]:order-5">
          <legend className="mb-3 text-sm font-medium">Accent</legend>
          <div className="flex gap-4">
            {['#3e57ff', '#63ddca', '#ffbd45', '#aeb4be'].map((color) => <button
              className="size-9 cursor-pointer rounded-full border border-white/50 aria-pressed:outline-2 aria-pressed:outline-offset-3 aria-pressed:outline-sky-300"
              key={color} type="button" aria-label={`Set accent to ${color}`} aria-pressed={accent === color}
              onClick={() => setAccent(color)} style={{ backgroundColor: color }}
            />)}
          </div>
        </fieldset>
        <label className="mt-6 grid gap-3 text-sm font-medium max-[600px]:order-5">
          Name on card
          <span className="flex min-h-11 items-center rounded-md border border-white/20 px-3">
            <input className="min-w-0 flex-1 bg-transparent text-base font-normal text-white outline-none" maxLength={20} value={name} onChange={(event) => setName(event.target.value)} />
            <small className="text-sm font-normal text-white/60">{name.length} / 20</small>
          </span>
        </label>
        <ButtonLink className="mt-4 w-full max-[600px]:order-5" href="/card-editor/">Continue to Advanced Editor <ArrowRight size={18} /></ButtonLink>
      </div>
      <div
        className="group grid min-h-[590px] place-items-center overflow-hidden max-[900px]:mt-8 max-[900px]:min-h-[500px] max-[600px]:order-4 max-[600px]:mt-4 max-[600px]:min-h-[330px] max-[600px]:rounded-xl"
        style={{ backgroundImage: `radial-gradient(circle at 48% 48%, ${accent}33, transparent 56%)` }}
      >
        <img className="max-h-[510px] w-[min(58%,390px)] rotate-[5deg] object-contain motion-safe:transition-transform motion-safe:duration-300 motion-safe:group-hover:-translate-y-1 motion-safe:group-hover:rotate-3 max-[600px]:w-[70%]"
          src={image} alt={`${material} ${finish.toLowerCase()} card preview`} loading="lazy" decoding="async" />
      </div>
    </div>
  </section>
}

function Contact({
  enquiry,
  setEnquiry,
}: {
  enquiry: Enquiry
  setEnquiry: (id: Enquiry) => void
}) {
  const [state, setState] = useState<
    'idle' | 'submitting' | 'success' | 'error'
  >('idle')
  const [message, setMessage] = useState('')
  const active =
    enquiryOptions.find((item) => item.id === enquiry) ?? enquiryOptions[0]
  const artwork = contactArtwork[enquiry]
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const body = new FormData(form)
    body.set('contactType', active.label)
    body.set('hearAbout', 'Website')
    setState('submitting')
    setMessage('')
    try {
      const response = await apiFetch<{ message?: string }>('/send-message/', {
        method: 'POST',
        body,
      })
      form.reset()
      setState('success')
      setMessage(response.message || 'Thank you. Your enquiry has been sent.')
    } catch (error) {
      setState('error')
      setMessage(displayError(error))
    }
  }
  return (
    <section
      className="border-t border-border bg-background py-16 text-foreground max-[700px]:py-10"
      id="contact"
    >
      <div className={homeContainer}>
        <div className="mb-8 grid gap-3">
          <p className={` text-primary ${homeSmallHeading}`}>
            LET'S BUILD YOUR CONNECTION
          </p>
          <Heading as="h2" variant="display" className={homeHeading}>
            Let’s build your profile<span className="text-primary">.</span>
          </Heading>
          <p className={` text-muted ${homeBody}`}>
            Choose an experience and share a few details. We’ll help you find
            the right setup.
          </p>
        </div>
        <div
          className="mb-5 flex flex-wrap gap-3 [&_svg]:size-5"
          role="group"
          aria-label="Choose an experience"
        >
          {enquiryOptions.map(({ id, label, Icon }) => (
            <Button
              variant={enquiry === id ? 'primary' : 'secondary'}
              type="button"
              key={id}
              aria-pressed={enquiry === id}
              onClick={() => setEnquiry(id)}
            >
              <Icon /> {label}
            </Button>
          ))}
        </div>
        <div className="grid grid-cols-2 gap-5 max-[700px]:grid-cols-1">
          <form
            onSubmit={submit}
            className="rounded-xl border border-border bg-surface p-7 max-[700px]:p-5"
          >
            <div className="grid grid-cols-2 gap-4 max-[700px]:grid-cols-1">
              <label className={`grid gap-2 ${homeFieldLabel}`}>
                <span>Your full name <span className="text-danger">*</span></span>
                <input
                  className={`${homeField} w-full rounded-md border border-border bg-surface-subtle px-3 py-3 text-foreground focus-visible:outline-primary`}
                  required
                  name="fullName"
                  autoComplete="name"
                  placeholder="e.g. Aayush Thapa"
                />
              </label>
              <label className={`grid gap-2 ${homeFieldLabel}`}>
                <span>Phone / WhatsApp <span className="text-danger">*</span></span>
                <input
                  className={`${homeField} w-full rounded-md border border-border bg-surface-subtle px-3 py-3 text-foreground focus-visible:outline-primary`}
                  required
                  name="phone"
                  type="tel"
                  autoComplete="tel"
                  placeholder="e.g. 98XXXXXXXX"
                />
              </label>
              <label className={`col-span-full grid gap-2 ${homeFieldLabel}`}>
                <span>{enquiry === 'personal'
                  ? 'Name on card'
                  : enquiry === 'team'
                    ? 'School or team name'
                    : 'Business name'}{' '}
                <span className="text-danger">*</span></span>
                <input
                  className={`${homeField} w-full rounded-md border border-border bg-surface-subtle px-3 py-3 text-foreground focus-visible:outline-primary`}
                  required
                  name="organization"
                  autoComplete="organization"
                  placeholder={
                    enquiry === 'cafe'
                      ? 'e.g. Himalayan Coffee House'
                      : 'Enter a name'
                  }
                />
              </label>
              <label className={`col-span-full grid gap-2 ${homeFieldLabel}`}>
                <span>Message <span className="text-danger">*</span></span>
                <textarea
                  className={`${homeField} w-full rounded-md border border-border bg-surface-subtle px-3 py-3 text-foreground focus-visible:outline-primary min-h-24 resize-y`}
                  required
                  name="message"
                  rows={4}
                  placeholder="Tell us what you would like to create…"
                />
              </label>
            </div>
            <label className={`mt-5 flex items-start gap-2 text-muted [&_input]:mt-0.5 [&_input]:size-4 [&_input]:accent-primary ${homeSmall}`}>
              <input required type="checkbox" name="contactConsent" />
              <span>
                I agree to be contacted about this enquiry.{' '}
                <span className="text-danger">*</span>
              </span>
            </label>
            <div className="mt-5 flex flex-wrap gap-3">
              <Button type="submit" disabled={state === 'submitting'}>
                {state === 'submitting' ? 'Sending…' : 'Send enquiry'}{' '}
                <ArrowRight size={18} />
              </Button>
              <ButtonLink
                variant="secondary"
                href="https://wa.me/9779767452069?text=Hello%20Tap2Connect%2C%20I%27d%20like%20to%20ask%20about%20a%20card%20or%20digital%20profile."
                target="_blank"
                rel="noreferrer"
              >
                <MessageCircle /> Chat on WhatsApp
              </ButtonLink>
            </div>
            {message && (
              <p
                role="status"
                className={`mt-4 ${homeBody} ${state === 'error' ? 'text-danger' : 'text-success'}`}
              >
                {message}
              </p>
            )}
          </form>
          <aside className="relative min-h-[490px] overflow-hidden rounded-xl bg-surface-subtle max-[700px]:min-h-[420px] [&_picture]:absolute [&_picture]:inset-0 [&_img]:size-full [&_img]:object-cover after:absolute after:inset-0 after:bg-linear-to-b after:from-surface/95 after:via-surface/65 after:to-transparent after:pointer-events-none">
            <picture>
              {enquiry === 'cafe' && (
                <source
                  media="(max-width: 700px)"
                  srcSet={cafeContactPortrait}
                />
              )}
              <img src={artwork.image} alt={artwork.alt} loading="lazy" />
            </picture>
            <div className="relative z-1 grid max-w-md gap-3 p-7 max-[700px]:p-5">
              <Heading as="h3" variant="card-title" className="text-lg! font-medium! leading-snug!">
                {artwork.title}
              </Heading>
              <p className="text-base font-normal leading-relaxed text-muted">{artwork.description}</p>
            </div>
          </aside>
        </div>
      </div>
    </section>
  )
}

function Faq() {
  const questions = [
    ['Do people need an app to view my profile?', 'No. They can open your profile in their phone browser by tapping the NFC card or scanning its QR code.'],
    ['Can I update my details later?', 'Yes. You can update your digital profile without replacing your physical card.'],
    ['Can a café show its menu through a QR code?', 'Yes. Guests can scan or tap to open the café profile and browse its menu.'],
  ]
  return <section className="border-t border-border bg-background py-16 max-[700px]:py-10" id="faq">
    <div className={`${homeContainer} grid gap-8 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:gap-16`}>
      <div>
        <p className={`mb-3 text-primary ${homeSmallHeading}`}>GOOD TO KNOW</p>
        <h2 className={homeHeading}>Questions, answered<span className="text-primary">.</span></h2>
      </div>
      <div>{questions.map(([question, answer]) => <details className="group border-b border-border" key={question}>
        <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-5 text-lg font-medium leading-snug [&::-webkit-details-marker]:hidden">{question}<span className="text-2xl font-normal text-primary transition-transform group-open:rotate-45 motion-reduce:transition-none" aria-hidden="true">+</span></summary>
        <p className={`mb-5 text-muted ${homeBody}`}>{answer}</p>
      </details>)}</div>
    </div>
  </section>
}

function Closing() { return <section className="bg-background py-14 max-[700px]:py-10"><div className={`${homeContainer} flex flex-wrap items-center justify-between gap-6`}><h2 className={homeHeading}>Ready to connect<span className="text-primary">?</span></h2><ButtonLink href="#contact">Let's connect <ArrowRight /></ButtonLink></div></section> }

function Footer({ onSelect }: { onSelect: (id: Enquiry) => void }) {
  return <footer className="border-t border-white/15 bg-[var(--t2c-color-navy)] text-white">
    <div className={`${homeContainer} grid grid-cols-1 gap-x-8 gap-y-10 py-12 sm:grid-cols-2 lg:grid-cols-[minmax(0,1.6fr)_repeat(3,minmax(0,1fr))] lg:py-16`}>
      <div className="flex flex-col items-start gap-3">
        <a className="[&_strong]:text-white [&_strong_span]:text-sky-300 [&_small]:text-emerald-300" href="#home" aria-label="Tap2Connect Nepal home"><Logo /></a>
        <strong className="mt-3 text-lg font-semibold">One tap. Endless connections.</strong>
        <p className={`max-w-sm text-white/75 ${homeBody}`}>Digital profiles and NFC cards made for real connections.</p>
      </div>
      <nav aria-label="Find your fit">
        <h3 className={homeSmallHeading}>Explore</h3>
        <ul className="mt-4 grid gap-3 text-sm font-normal text-white/75">
          {footerFitOptions.map(({ id, label }) => <li key={id}><a className="hover:text-white" href="#contact" onClick={() => onSelect(id)}>{label}</a></li>)}
        </ul>
      </nav>
      <nav aria-label="Cards">
        <h3 className={homeSmallHeading}>NFC cards</h3>
        <ul className="mt-4 grid gap-3 text-sm font-normal text-white/75">
          <li><a className="hover:text-white" href="#contact">Professional</a></li>
          <li><a className="hover:text-white" href="#contact">Café</a></li>
          <li><a className="hover:text-white" href="#contact">Gym &amp; club</a></li>
          <li><a className="hover:text-white" href="#contact">Membership</a></li>
        </ul>
      </nav>
      <div>
        <h3 className={homeSmallHeading}>Connect</h3>
        <div className="mt-4 flex flex-nowrap gap-2 [&_a]:grid [&_a]:size-10 [&_a]:shrink-0 [&_a]:place-items-center [&_a]:rounded-full [&_a]:border [&_a]:border-white/20 [&_a]:bg-white/10 [&_a]:text-white [&_a:hover]:bg-white/20 [&_svg]:size-5" aria-label="Contact and social links">
          <a href="mailto:hello@tap2connect.com.np" aria-label="Email Tap2Connect Nepal"><Mail /></a>
          <a href="https://wa.me/9779767452069" target="_blank" rel="noreferrer" aria-label="Chat with Tap2Connect Nepal on WhatsApp"><FaWhatsapp /></a>
          <a href="https://www.facebook.com/Tap2connectnepal/" target="_blank" rel="noreferrer" aria-label="Tap2Connect Nepal on Facebook"><FaFacebookF /></a>
          <a href="https://www.instagram.com/tap2connectnepal/" target="_blank" rel="noreferrer" aria-label="Tap2Connect Nepal on Instagram"><FaInstagram /></a>
        </div>
      </div>
    </div>
    <div className={homeContainer}>
      <div className={`flex flex-wrap items-center justify-between gap-3 border-t border-white/20 py-5 text-white/70 ${homeSmall}`}>
        <span>© {new Date().getFullYear()} Tap2Connect Nepal</span>
        <span className="inline-flex items-center gap-1.5">Made for Nepal <span className="text-base" aria-hidden="true">🇳🇵</span></span>
      </div>
    </div>
  </footer>
}

export function HomePage() {
  const [enquiry, setEnquiry] = useState<Enquiry>('cafe')
  const [showGoToTop, setShowGoToTop] = useState(false)
  useEffect(() => {
    const updateGoToTop = () => setShowGoToTop(window.scrollY > 320)
    updateGoToTop()
    window.addEventListener('scroll', updateGoToTop, { passive: true })
    const previousScrollBehavior = document.documentElement.style.scrollBehavior
    document.documentElement.style.scrollBehavior = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'
    return () => {
      window.removeEventListener('scroll', updateGoToTop)
      document.documentElement.style.scrollBehavior = previousScrollBehavior
    }
  }, [])
  const protectImage = (event: SyntheticEvent) => { if (event.target instanceof HTMLImageElement) event.preventDefault() }
  return <div className="overflow-hidden bg-background font-sans text-foreground [&_img]:select-none [&_img]:[-webkit-user-drag:none] [&_img]:[-webkit-touch-callout:none] [&_:focus-visible]:outline-3 [&_:focus-visible]:outline-primary [&_:focus-visible]:outline-offset-3" onContextMenu={protectImage} onDragStart={protectImage}><Header /><main><Hero /><HowItWorks /><LiveProfiles /><Audience onSelect={setEnquiry} /><Products /><Studio /><Contact enquiry={enquiry} setEnquiry={setEnquiry} /><Faq /><Closing /></main><Footer onSelect={setEnquiry} />
    {showGoToTop && <button
      type="button"
      className="fixed right-5 bottom-5 z-30 grid size-12 place-items-center rounded-full bg-primary text-primary-foreground shadow-lg hover:brightness-95"
      aria-label="Go to top"
      onClick={() => window.scrollTo({ top: 0 })}
    ><ArrowUp size={22} /></button>}
  </div>
}
