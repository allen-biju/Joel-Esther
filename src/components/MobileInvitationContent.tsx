import { useEffect, useRef, useState, type FormEvent } from 'react'
import { INNER_ORNAMENTS } from '../data/innerOrnaments'
import { WEDDING_DATA, type PersonProfile } from '../data/weddingData'
import { OrnamentImage } from './OrnamentImage'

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

type SeparatorVariant =
  | 'side-pair'
  | 'middle-garland'
  | 'top-single-right'
  | 'bottom-single-left'
  | 'floral-medallion'
  | 'gold-crest'
  | 'edge-cluster'
  | 'botanical-stem'

function SectionSeparator({ variant }: { variant: SeparatorVariant }) {
  if (variant === 'side-pair') {
    return (
      <div className="invite-floral-separator" aria-hidden="true" data-reveal>
        <div className="invite-floral-side invite-floral-side-left">
          <OrnamentImage
            src={INNER_ORNAMENTS.sideFlowerLeft.src}
            crop={INNER_ORNAMENTS.sideFlowerLeft.crop}
          />
        </div>
        <span className="invite-floral-separator-line" />
        <div className="invite-floral-side invite-floral-side-right">
          <OrnamentImage
            src={INNER_ORNAMENTS.sideFlowerRight.src}
            crop={INNER_ORNAMENTS.sideFlowerRight.crop}
          />
        </div>
      </div>
    )
  }

  if (variant === 'middle-garland') {
    return (
      <div
        className="invite-center-separator invite-middle-garland-sep"
        aria-hidden="true"
        data-reveal
      >
        <div className="invite-middle-garland-art">
          <OrnamentImage
            src={INNER_ORNAMENTS.middleFlowerGarland.src}
            crop={INNER_ORNAMENTS.middleFlowerGarland.crop}
          />
        </div>
      </div>
    )
  }

  if (variant === 'top-single-right') {
    return (
      <div
        className="invite-floral-separator invite-single-corner-sep invite-single-right-sep"
        aria-hidden="true"
        data-reveal
      >
        <span className="invite-floral-separator-line invite-line-fade-left" />
        <div className="invite-single-corner-art invite-single-right-art">
          <OrnamentImage
            src={INNER_ORNAMENTS.topSingleRightFlower.src}
            crop={INNER_ORNAMENTS.topSingleRightFlower.crop}
          />
        </div>
      </div>
    )
  }

  if (variant === 'bottom-single-left') {
    return (
      <div
        className="invite-floral-separator invite-single-corner-sep invite-single-left-sep"
        aria-hidden="true"
        data-reveal
      >
        <div className="invite-single-corner-art invite-single-left-art">
          <OrnamentImage
            src={INNER_ORNAMENTS.bottomSingleLeftFlower.src}
            crop={INNER_ORNAMENTS.bottomSingleLeftFlower.crop}
          />
        </div>
        <span className="invite-floral-separator-line invite-line-fade-right" />
      </div>
    )
  }

  if (variant === 'edge-cluster') {
    return (
      <div
        className="invite-floral-separator invite-edge-cluster-sep"
        aria-hidden="true"
        data-reveal
      >
        <div className="invite-edge-cluster invite-edge-cluster-left">
          <OrnamentImage
            src={INNER_ORNAMENTS.flowerClusterWide.src}
            crop={INNER_ORNAMENTS.flowerClusterWide.crop}
          />
        </div>
        <span className="invite-floral-separator-line" />
        <div className="invite-edge-cluster invite-edge-cluster-right">
          <OrnamentImage
            src={INNER_ORNAMENTS.flowerClusterWide.src}
            crop={INNER_ORNAMENTS.flowerClusterWide.crop}
          />
        </div>
      </div>
    )
  }

  if (variant === 'floral-medallion') {
    return (
      <div
        className="invite-center-separator invite-medallion-sep"
        aria-hidden="true"
        data-reveal
      >
        <span className="invite-floral-separator-line" />
        <div className="invite-medallion-art">
          <OrnamentImage
            src={INNER_ORNAMENTS.flowerMedallion.src}
            crop={INNER_ORNAMENTS.flowerMedallion.crop}
          />
        </div>
        <span className="invite-floral-separator-line" />
      </div>
    )
  }

  if (variant === 'gold-crest') {
    return (
      <div
        className="invite-center-separator invite-gold-crest-sep"
        aria-hidden="true"
        data-reveal
      >
        <span className="invite-floral-separator-line" />
        <div className="invite-gold-crest-pair">
          <div className="invite-gold-wing invite-gold-wing-left">
            <OrnamentImage
              src={INNER_ORNAMENTS.goldenLeaves.src}
              crop={INNER_ORNAMENTS.goldenLeaves.crop}
            />
          </div>
          <span className="invite-gold-diamond" />
          <div className="invite-gold-wing invite-gold-wing-right">
            <OrnamentImage
              src={INNER_ORNAMENTS.goldenLeaves.src}
              crop={INNER_ORNAMENTS.goldenLeaves.crop}
            />
          </div>
        </div>
        <span className="invite-floral-separator-line" />
      </div>
    )
  }

  return (
    <div
      className="invite-center-separator invite-botanical-sep"
      aria-hidden="true"
      data-reveal
    >
      <span className="invite-floral-separator-line" />
      <div className="invite-botanical-rotated">
        <OrnamentImage
          src={INNER_ORNAMENTS.botanicalDivider.src}
          crop={INNER_ORNAMENTS.botanicalDivider.crop}
        />
      </div>
      <span className="invite-floral-separator-line" />
    </div>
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

      <SectionSeparator variant="side-pair" />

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

      <SectionSeparator variant="middle-garland" />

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

      {/* Previous section ends on the right with top_single_right_flower_element */}
      <SectionSeparator variant="top-single-right" />

      {/* SECTION 05 — Wedding Ceremony Details (framed by top_right & bottom_left side flowers) */}
      <section
        className="invite-section invite-ceremony invite-ceremony-framed"
        aria-labelledby="invite-ceremony-heading"
        data-reveal
      >
        <div
          className="ceremony-corner-decor ceremony-corner-top-right"
          aria-hidden="true"
        >
          <OrnamentImage
            src={INNER_ORNAMENTS.topRightSideFlower.src}
            crop={INNER_ORNAMENTS.topRightSideFlower.crop}
          />
        </div>
        <div
          className="ceremony-corner-decor ceremony-corner-bottom-left"
          aria-hidden="true"
        >
          <OrnamentImage
            src={INNER_ORNAMENTS.bottomLeftSideFlower.src}
            crop={INNER_ORNAMENTS.bottomLeftSideFlower.crop}
          />
        </div>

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

      {/* Next section begins on the left with bottom_single_left_flower_element */}
      <SectionSeparator variant="bottom-single-left" />

      {/* SECTION 06 — Reception / Celebration */}
      {!reception.sameVenueAsCeremony && (
        <>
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
          <SectionSeparator variant="gold-crest" />
        </>
      )}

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

      <SectionSeparator variant="floral-medallion" />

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

      <SectionSeparator variant="botanical-stem" />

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
