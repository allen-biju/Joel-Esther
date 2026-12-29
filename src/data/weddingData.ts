export interface PersonProfile {
  name: string
  role: string
  /** Optional short introduction line when ready */
  bio?: string
  /** Supply image path/URL once custom character illustration is ready */
  illustrationUrl: string | null
  illustrationAlt: string
}

export interface CeremonyDetails {
  heading: string
  dayOfWeek: string
  dateDisplay: string
  monthYear: string
  time: string
  churchName: string
  location: string
}

export interface ReceptionDetails {
  heading: string
  sameVenueAsCeremony: boolean
  dateDisplay: string
  time: string
  venueName: string
  location: string
}

export interface VenueDirections {
  heading: string
  venueName: string
  addressLines: string[]
  /** Replace with exact Google Maps share URL when venue is confirmed */
  googleMapsUrl: string
}

export interface WeddingInvitationData {
  couple: {
    groomName: string
    brideName: string
    monogram: string
    introEyebrow: string
    introStatement: string
  }
  scripture: {
    text: string
    reference: string
  }
  formalInvitation: {
    eyebrow: string
    message: string
  }
  coupleProfiles: {
    eyebrow: string
    heading: string
    groom: PersonProfile
    bride: PersonProfile
  }
  ceremony: CeremonyDetails
  reception: ReceptionDetails
  directions: VenueDirections
  rsvp: {
    eyebrow: string
    heading: string
    note: string
    previewNotice: string
  }
  closing: {
    message: string
    signature: string
  }
}

export const WEDDING_DATA: WeddingInvitationData = {
  couple: {
    groomName: 'Joel',
    brideName: 'Esther',
    monogram: 'J & E',
    introEyebrow: 'Together with their families',
    introStatement: 'By the grace of God, joyfully announce their wedding',
  },
  scripture: {
    text: 'And over all these virtues put on love, which binds them all together in perfect unity.',
    reference: 'Colossians 3:14',
  },
  formalInvitation: {
    eyebrow: 'The Wedding Invitation',
    message:
      'With grateful hearts and the blessings of our families, we joyfully invite you to celebrate the beginning of our life together.',
  },
  coupleProfiles: {
    eyebrow: 'The Couple',
    heading: 'Bride & Groom',
    groom: {
      name: 'Joel',
      role: 'The Groom',
      illustrationUrl: null,
      illustrationAlt: 'Joel — Groom illustration',
    },
    bride: {
      name: 'Esther',
      role: 'The Bride',
      illustrationUrl: null,
      illustrationAlt: 'Esther — Bride illustration',
    },
  },
  ceremony: {
    heading: 'Holy Matrimony',
    dayOfWeek: 'Day of the Week',
    dateDisplay: 'Date TBD',
    monthYear: 'Month · Year',
    time: 'Ceremony Time TBD',
    churchName: 'Church Name TBD',
    location: 'Church Location TBD',
  },
  reception: {
    heading: 'Wedding Reception',
    sameVenueAsCeremony: false,
    dateDisplay: 'Reception Date TBD',
    time: 'Reception Time TBD',
    venueName: 'Reception Venue TBD',
    location: 'Reception Location TBD',
  },
  directions: {
    heading: 'Venue & Directions',
    venueName: 'Venue Name TBD',
    addressLines: ['Street Address TBD', 'City, Region'],
    googleMapsUrl: 'https://maps.google.com',
  },
  rsvp: {
    eyebrow: 'Kindly Reply',
    heading: 'RSVP',
    note: 'Please let us know if you will be able to join us in celebration and prayer.',
    previewNotice:
      'RSVP confirmation will be enabled once the wedding date and venue details are finalized.',
  },
  closing: {
    message:
      'Your presence, prayers and blessings would mean so much to us. We look forward to celebrating this beautiful beginning with you.',
    signature: 'JOEL & ESTHER',
  },
}
