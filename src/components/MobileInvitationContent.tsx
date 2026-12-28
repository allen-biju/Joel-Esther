import { useEffect, useRef, useState, type FormEvent } from 'react'
import { WEDDING_DATA, type PersonProfile } from '../data/weddingData'
import { INNER_ORNAMENTS, OrnamentImage } from './OrnamentImage'

interface MobileInvitationContentProps {
  /** Whether the gatefold has opened so scroll-reveal can observe sections */
  revealed: boolean
}

function CouplePortraitSlot({ profile }: { profile: PersonProfile }) {
  return (
    <figure className="couple-portrait-slot">
      <div className="couple-portrait-frame-wrap">
        {/* Future custom character illustration renders behind the arched frame window */}
        <div className="couple-portrait-window">
          {profile.illustrationUrl ? (
            <img
              src={profile.illustrationUrl}
              alt={profile.illustrationAlt}
              className="couple-portrait-img"
              loading="lazy"
              decoding="async"
            />
          ) : (
            <span
              className="couple-portrait-awaiting"
              aria-label={`${profile.name} portrait area`}
            >
              {profile.role}
            </span>
          )}
        </div>

        <OrnamentImage
          src={INNER_ORNAMENTS.portraitFrame.src}
          crop={INNER_ORNAMENTS.portraitFrame.crop}
          className="couple-portrait-frame-art"
        />

        <figcaption className="couple-portrait-plaque-name">
          {profile.name}
        </figcaption>
      </div>

      {profile.bio && <p className="couple-portrait-bio">{profile.bio}</p>}
    </figure>
  )
}

export function MobileInvitationContent({
  revealed,
}: MobileInvitationContentProps) {
  const rootRef = useRef<HTMLDivElement>(null)
  const [guestName, setGuestName] = useState('')
  const [attendance, setAttendance] = useState<'accept' | 'decline' | ''>('')
  const [guestCount, setGuestCount] = useState('1')
  const [rsvpPreviewSaved, setRsvpPreviewSaved] = useState(false)

  useEffect(() => {
    const root = rootRef.current
    if (!root) return

    const targets = Array.from(
      root.querySelectorAll<HTMLElement>('[data-reveal]'),
    )
    if (targets.length === 0) return

    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches

    if (reducedMotion) {
      targets.forEach((el) => el.classList.add('is-visible'))
      return
    }

    if (!revealed) return

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible')
            observer.unobserve(entry.target)
          }
        })
      },
      { threshold: 0.14, rootMargin: '0px 0px -24px 0px' },
    )

    targets.forEach((el) => observer.observe(el))
    return () => observer.disconnect()
  }, [revealed])

  const handleRsvpPreview = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!guestName.trim() || !attendance) return
    setRsvpPreviewSaved(true)
  }

  const {
    couple,
    scripture,
    formalInvitation,
    coupleProfiles,
    ceremony,
    reception,
    directions,
    rsvp,
    closing,
  } = WEDDING_DATA

  return (
    <div ref={rootRef} className="mobile-invitation-flow">
      {/* Side paper-cut floral accents tucked along the outer embossed borders */}
      <div className="mobile-side-decor mobile-side-decor-left" aria-hidden="true">
        <OrnamentImage
          src={INNER_ORNAMENTS.sideFlowerLeft.src}
          crop={INNER_ORNAMENTS.sideFlowerLeft.crop}
        />
      </div>
      <div className="mobile-side-decor mobile-side-decor-right" aria-hidden="true">
        <OrnamentImage
          src={INNER_ORNAMENTS.sideFlowerRight.src}
          crop={INNER_ORNAMENTS.sideFlowerRight.crop}
        />
      </div>

      {/* SECTION 01 — Opening / Couple Introduction */}
      <header className="invite-section invite-hero" data-reveal>
        <p className="invite-eyebrow">{couple.introEyebrow}</p>
        <h1 className="invite-couple-names" aria-label={`${couple.groomName} and ${couple.brideName}`}>
          <span className="invite-name">{couple.groomName}</span>
          <span className="invite-ampersand" aria-hidden="true">
            &amp;
          </span>
          <span className="invite-name">{couple.brideName}</span>
        </h1>
        <p className="invite-intro-statement">{couple.introStatement}</p>
      </header>

      <div className="invite-ornament-center invite-botanical-divider" data-reveal>
        <OrnamentImage
          src={INNER_ORNAMENTS.botanicalDivider.src}
          crop={INNER_ORNAMENTS.botanicalDivider.crop}
        />
      </div>

      {/* SECTION 02 — Bible Verse */}
      <section
        className="invite-section invite-scripture"
        aria-label="Wedding Scripture"
        data-reveal
      >
        <blockquote className="invite-scripture-quote">
          “{scripture.text}”
        </blockquote>
        <cite className="invite-scripture-ref">{scripture.reference}</cite>
      </section>

      <div className="invite-hairline-rule" aria-hidden="true" data-reveal />

      {/* SECTION 03 — Formal Wedding Invitation */}
      <section
        className="invite-section invite-formal"
        aria-labelledby="invite-formal-heading"
        data-reveal
      >
        <div className="invite-ornament-center invite-golden-crest">
          <OrnamentImage
            src={INNER_ORNAMENTS.goldenLeaves.src}
            crop={INNER_ORNAMENTS.goldenLeaves.crop}
          />
        </div>
        <h2 id="invite-formal-heading" className="invite-eyebrow">
          {formalInvitation.eyebrow}
        </h2>
        <p className="invite-formal-message">{formalInvitation.message}</p>
      </section>

      <div className="invite-hairline-rule" aria-hidden="true" data-reveal />

      {/* SECTION 04 — Introducing the Couple (framed slots for future custom illustrations) */}
      <section
        className="invite-section invite-couple-profiles"
        aria-labelledby="invite-couple-heading"
        data-reveal
      >
        <p className="invite-eyebrow">{coupleProfiles.eyebrow}</p>
        <h2 id="invite-couple-heading" className="invite-section-title">
          {coupleProfiles.heading}
        </h2>

        <div className="couple-portraits-grid">
          <CouplePortraitSlot profile={coupleProfiles.groom} />
          <CouplePortraitSlot profile={coupleProfiles.bride} />
        </div>
      </section>

      <div className="invite-hairline-rule" aria-hidden="true" data-reveal />

      {/* SECTION 05 — Wedding Ceremony Details */}
      <section
        className="invite-section invite-ceremony"
        aria-labelledby="invite-ceremony-heading"
        data-reveal
      >
        <p className="invite-eyebrow">Sacred Union</p>
        <h2 id="invite-ceremony-heading" className="invite-section-title">
          {ceremony.heading}
        </h2>

        <div className="ceremony-date-plaque">
          <OrnamentImage
            src={INNER_ORNAMENTS.datePlaque.src}
            crop={INNER_ORNAMENTS.datePlaque.crop}
          />
          <div className="ceremony-date-plaque-text">
            <span className="ceremony-date-day">{ceremony.dayOfWeek}</span>
            <span className="ceremony-date-main">{ceremony.dateDisplay}</span>
          </div>
        </div>

        <dl className="event-details-list">
          <div className="event-detail-row">
            <dt className="event-detail-label">Time</dt>
            <dd className="event-detail-value">{ceremony.time}</dd>
          </div>
          <div className="event-detail-row">
            <dt className="event-detail-label">Church</dt>
            <dd className="event-detail-value">{ceremony.churchName}</dd>
          </div>
          <div className="event-detail-row">
            <dt className="event-detail-label">Location</dt>
            <dd className="event-detail-value event-detail-sub">
              {ceremony.location}
            </dd>
          </div>
        </dl>
      </section>

      {/* SECTION 06 — Reception / Celebration */}
      {!reception.sameVenueAsCeremony && (
        <>
          <div className="invite-hairline-rule" aria-hidden="true" data-reveal />
          <section
            className="invite-section invite-reception"
            aria-labelledby="invite-reception-heading"
            data-reveal
          >
            <p className="invite-eyebrow">Celebration to Follow</p>
            <h2 id="invite-reception-heading" className="invite-section-title">
              {reception.heading}
            </h2>

            <dl className="event-details-list">
              <div className="event-detail-row">
                <dt className="event-detail-label">Date</dt>
                <dd className="event-detail-value">{reception.dateDisplay}</dd>
              </div>
              <div className="event-detail-row">
                <dt className="event-detail-label">Time</dt>
                <dd className="event-detail-value">{reception.time}</dd>
              </div>
              <div className="event-detail-row">
                <dt className="event-detail-label">Venue</dt>
                <dd className="event-detail-value">{reception.venueName}</dd>
              </div>
              <div className="event-detail-row">
                <dt className="event-detail-label">Location</dt>
                <dd className="event-detail-value event-detail-sub">
                  {reception.location}
                </dd>
              </div>
            </dl>
          </section>
        </>
      )}

      <div className="invite-hairline-rule" aria-hidden="true" data-reveal />

      {/* SECTION 07 — Venue and Directions */}
      <section
        className="invite-section invite-directions"
        aria-labelledby="invite-directions-heading"
        data-reveal
      >
        <p className="invite-eyebrow">Travel &amp; Guidance</p>
        <h2 id="invite-directions-heading" className="invite-section-title">
          {directions.heading}
        </h2>

        <div className="directions-card-inset">
          <p className="directions-venue-name">{directions.venueName}</p>
          <address className="directions-address">
            {directions.addressLines.map((line) => (
              <span key={line}>{line}</span>
            ))}
          </address>
          <a
            href={directions.googleMapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="invite-outline-btn"
          >
            Open in Google Maps
          </a>
        </div>
      </section>

      <div className="invite-hairline-rule" aria-hidden="true" data-reveal />

      {/* SECTION 08 — RSVP */}
      <section
        className="invite-section invite-rsvp"
        aria-labelledby="invite-rsvp-heading"
        data-reveal
      >
        <p className="invite-eyebrow">{rsvp.eyebrow}</p>
        <h2 id="invite-rsvp-heading" className="invite-section-title">
          {rsvp.heading}
        </h2>
        <p className="invite-rsvp-note">{rsvp.note}</p>

        <form className="rsvp-form" onSubmit={handleRsvpPreview}>
          <label className="rsvp-field">
            <span className="rsvp-field-label">Guest Name</span>
            <input
              type="text"
              className="rsvp-input"
              value={guestName}
              onChange={(e) => {
                setGuestName(e.target.value)
                if (rsvpPreviewSaved) setRsvpPreviewSaved(false)
              }}
              placeholder="Your full name"
              required
            />
          </label>

          <fieldset className="rsvp-attendance-group">
            <legend className="rsvp-field-label">Will you be attending?</legend>
            <div className="rsvp-choice-row">
              <button
                type="button"
                className={`rsvp-choice-btn${attendance === 'accept' ? ' is-selected' : ''}`}
                onClick={() => {
                  setAttendance('accept')
                  setRsvpPreviewSaved(false)
                }}
              >
                Joyfully Accepts
              </button>
              <button
                type="button"
                className={`rsvp-choice-btn${attendance === 'decline' ? ' is-selected' : ''}`}
                onClick={() => {
                  setAttendance('decline')
                  setRsvpPreviewSaved(false)
                }}
              >
                Regretfully Declines
              </button>
            </div>
          </fieldset>

          {attendance === 'accept' && (
            <label className="rsvp-field">
              <span className="rsvp-field-label">Number of Guests</span>
              <select
                className="rsvp-input"
                value={guestCount}
                onChange={(e) => {
                  setGuestCount(e.target.value)
                  setRsvpPreviewSaved(false)
                }}
              >
                <option value="1">1 Guest</option>
                <option value="2">2 Guests</option>
                <option value="3">3 Guests</option>
                <option value="4">4 Guests</option>
                <option value="5">5 Guests</option>
              </select>
            </label>
          )}

          <button
            type="submit"
            className="invite-outline-btn rsvp-submit-btn"
            disabled={!guestName.trim() || !attendance}
          >
            Confirm Response
          </button>

          {rsvpPreviewSaved && (
            <p className="rsvp-preview-notice" role="status">
              {rsvp.previewNotice}
            </p>
          )}
        </form>
      </section>

      <div className="invite-hairline-rule" aria-hidden="true" data-reveal />

      {/* SECTION 09 — Closing */}
      <footer className="invite-section invite-closing" data-reveal>
        <div className="invite-ornament-center invite-couple-outline">
          <OrnamentImage
            src={INNER_ORNAMENTS.coupleOutline.src}
            crop={INNER_ORNAMENTS.coupleOutline.crop}
          />
        </div>
        <p className="invite-closing-message">{closing.message}</p>
        <p className="invite-closing-signature">{closing.signature}</p>
      </footer>
    </div>
  )
}
