export type GuestTier = 'all-day' | 'evening';
export type QuestionType = 'text' | 'textarea' | 'select' | 'checkbox';

export interface RsvpQuestion {
  id: string;
  label: string;
  type: QuestionType;
  placeholder?: string;
  options?: string[]; // used when type === 'select'
  required: boolean;
  appliesTo: 'all' | GuestTier;
}

export interface TimelineItem {
  id: string;
  time: string;
  title: string;
  description: string;
  tier: 'all-day' | 'evening' | 'both';
}

export interface SiteContent {
  coupleNames: string;
  dateLabel: string;
  venueName: string;
  venueAddress: string;
  heroMessage: string;
  dressCodeTitle: string;
  dressCodeNote: string;
  carriagesTime: string;
  carriagesNote: string;
  timeline: TimelineItem[];
}

export interface GuestRecord {
  id: string;
  code: string;
  partyName: string;
  name: string;
  tier: GuestTier;
  rsvpStatus: 'pending' | 'accepted' | 'declined';
  tableId: string | null;
  dietary?: string;
}

export interface SeatingTable {
  id: string;
  name: string;
  capacity: number;
  shape: 'round' | 'long';
}

export interface WeddingAdminData {
  content: SiteContent;
  questions: RsvpQuestion[];
  guests: GuestRecord[];
  tables: SeatingTable[];
}

export const DEFAULT_ADMIN_DATA: WeddingAdminData = {
  content: {
    coupleNames: 'Kris & Lauren',
    dateLabel: '5th June 2027',
    venueName: 'The Barns at Hunsbury Hill',
    venueAddress: 'Hunsbury Hill Road, Northampton NN4 9QX',
    heroMessage:
      "We're getting married surrounded by woodland greenery, wild lavender, rosemary, and the people we love most.",
    dressCodeTitle: 'Woodland Smart',
    dressCodeNote: 'Sage, lavender, earthy tones welcome—sensible shoes for the courtyard.',
    carriagesTime: '12:00 AM',
    carriagesNote: 'Local taxis recommended to be pre-booked for midnight.',
    timeline: [
      {
        id: 't1',
        time: '12:30 PM',
        title: 'Guest Arrival & Welcome Drinks',
        description: 'Arrive at The Barns at Hunsbury Hill for garden drinks and acoustic music.',
        tier: 'all-day',
      },
      {
        id: 't2',
        time: '1:30 PM',
        title: 'The Ceremony',
        description: 'Join us as we exchange our vows surrounded by rustic blooms.',
        tier: 'all-day',
      },
      {
        id: 't3',
        time: '4:00 PM',
        title: 'Wedding Breakfast',
        description: 'A seasonal British feast served under the oak beams, followed by speeches.',
        tier: 'all-day',
      },
      {
        id: 't4',
        time: '7:00 PM',
        title: 'Evening Guests Arrive',
        description: 'Welcome to our evening guests—grab a drink at the bar and sign the guestbook.',
        tier: 'both',
      },
      {
        id: 't5',
        time: '8:00 PM',
        title: 'Cake Cutting & First Dance',
        description: 'Help us kick off the evening celebrations on the dance floor.',
        tier: 'both',
      },
    ],
  },
  questions: [
    {
      id: 'q1',
      label: 'Dietary Requirements or Allergies',
      type: 'textarea',
      placeholder: 'Vegetarian, gluten-free, nut allergy, etc.',
      required: false,
      appliesTo: 'all',
    },
    {
      id: 'q2',
      label: 'Starter Choice',
      type: 'select',
      options: ['Wild Mushroom Soup', 'Smoked Salmon Crostini', 'Whipped Goat Cheese Tart'],
      required: true,
      appliesTo: 'all-day',
    },
    {
      id: 'q3',
      label: 'Song Request',
      type: 'text',
      placeholder: 'A song that will get you on the dance floor...',
      required: false,
      appliesTo: 'all',
    },
  ],
  tables: [
    { id: 'tbl-top', name: 'Top Table (Sweetheart & Family)', capacity: 8, shape: 'long' },
    { id: 'tbl-lav', name: 'Table 1 — Lavender', capacity: 8, shape: 'round' },
    { id: 'tbl-ros', name: 'Table 2 — Rosemary', capacity: 8, shape: 'round' },
  ],
  guests: [
    {
      id: 'g1',
      code: 'WOODLAND26',
      partyName: 'The Sample Family',
      name: 'Alex Taylor',
      tier: 'all-day',
      rsvpStatus: 'accepted',
      tableId: 'tbl-lav',
      dietary: 'Vegetarian',
    },
    {
      id: 'g2',
      code: 'WOODLAND26',
      partyName: 'The Sample Family',
      name: 'Jordan Taylor',
      tier: 'all-day',
      rsvpStatus: 'accepted',
      tableId: 'tbl-lav',
    },
    {
      id: 'g3',
      code: 'EVENING26',
      partyName: 'Sam & Guest',
      name: 'Sam Morgan',
      tier: 'evening',
      rsvpStatus: 'pending',
      tableId: null,
    },
    {
      id: 'g4',
      code: 'WOODLAND26',
      partyName: 'The Sample Family',
      name: 'Jamie Patel',
      tier: 'all-day',
      rsvpStatus: 'accepted',
      tableId: null,
      dietary: 'Gluten-free',
    },
  ],
};

const STORAGE_KEY = 'wedding050627_admin_data_v1';

export function loadAdminData(): WeddingAdminData {
  if (typeof window === 'undefined') return DEFAULT_ADMIN_DATA;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as WeddingAdminData) : DEFAULT_ADMIN_DATA;
  } catch {
    return DEFAULT_ADMIN_DATA;
  }
}

export function saveAdminData(data: WeddingAdminData): void {
  if (typeof window === 'undefined') return;
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}
