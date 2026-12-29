import BadgeCheck from 'lucide-react/dist/esm/icons/badge-check.js'
import ExternalLink from 'lucide-react/dist/esm/icons/external-link.js'
import MapPin from 'lucide-react/dist/esm/icons/map-pin.js'
import ShieldCheck from 'lucide-react/dist/esm/icons/shield-check.js'
import { useState } from 'react'
import { brandLogo } from '../../lib/assets'
import { ContactActions } from './ContactActions'
import { IdentityHero } from './IdentityHero'
import { OrganizationHeader } from './OrganizationHeader'
import { ProfileSection } from './ProfileSection'
import { SocialLinks } from './SocialLinks'
import type { PublicStudent } from './types'
import './DigitalContactCard.css'

export function DigitalContactCard({ profile }: { profile: PublicStudent }) {
  const [toast, setToast] = useState('')

  async function shareProfile() {
    try {
      if (navigator.share) {
        await navigator.share({ title: profile.name, url: profile.publicUrl })
      } else {
        await navigator.clipboard.writeText(profile.publicUrl)
        setToast('Profile link copied.')
      }
    } catch {
      setToast('Sharing was cancelled.')
    }
  }

  const organizationName = profile.school.name || profile.organization
  const identityDetail = [profile.role, profile.memberSummary].filter(Boolean).join(' • ')
  const isClub = profile.school.organizationType === 'club'

  return (
    <main className="t2c-ui digital-card-page">
      {toast ? (
        <button className="digital-card-toast" type="button" onClick={() => setToast('')} role="status">
          {toast}
        </button>
      ) : null}

      <article className={`digital-contact-card${isClub ? ' is-club-template' : ''}`}>
        <OrganizationHeader
          organization={profile.school}
          fallbackName={profile.organization}
          editHref={profile.actions.edit}
          qrHref={profile.actions.qr}
          onShare={shareProfile}
        />

        <div className="digital-contact-card__layout">
          <IdentityHero profile={profile} />

          <div className="digital-contact-card__content">
            <section className="digital-card-identity">
              <div className="digital-card-identity__name">
                <h1>{profile.name}</h1>
                <BadgeCheck size={25} aria-label="Verified identity" />
              </div>
              <p>{identityDetail} · {profile.organization}</p>
              {profile.address ? (
                <span className="digital-card-identity__location">
                  <MapPin size={18} aria-hidden="true" />
                  {profile.address}
                </span>
              ) : null}
            </section>

            <ContactActions profile={profile} />

            {profile.intro ? (
              <blockquote className="digital-card-quote">
                <span aria-hidden="true">“</span>
                {profile.intro}
              </blockquote>
            ) : null}

            <SocialLinks socials={profile.socials} />
            {profile.address || profile.actions.map ? (
              <ProfileSection className="digital-card-location" title="Location">
                <div className="digital-card-location__map">
                  {profile.address ? <iframe title={`Map showing ${profile.address}`} loading="lazy" src={`https://www.google.com/maps?q=${encodeURIComponent(profile.address)}&output=embed`} /> : <div><MapPin size={28} aria-hidden="true" /></div>}
                </div>
                <div className="digital-card-location__details">
                  <span><MapPin size={17} aria-hidden="true" />{profile.address || 'View location'}</span>
                  {profile.actions.map ? <a href={profile.actions.map} target="_blank" rel="noreferrer">Open map <ExternalLink size={14} aria-hidden="true" /></a> : null}
                </div>
              </ProfileSection>
            ) : null}
          </div>
        </div>

        <footer className="digital-card-footer">
          <span className="digital-card-footer__rule" aria-hidden="true" />
          <div className="digital-card-footer__identity">
            <ShieldCheck size={20} aria-hidden="true" />
            <span>Verified identity</span>
            <i aria-hidden="true">·</i>
            <span>{organizationName}</span>
          </div>
          <div className="digital-card-footer__powered">
            <span>Powered by</span>
            <img src={brandLogo} alt="Tap2Connect" />
          </div>
        </footer>
      </article>

    </main>
  )
}
