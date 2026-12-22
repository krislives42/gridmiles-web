export type GuestTier = 'all-day' | 'evening';

export interface GuestInvite {
  code: string;
  partyName: string;
  guests: string[];
  tier: GuestTier;
  tableNote?: string;
}

export interface TimelineEvent {
  time: string;
  title: string;
  description: string;
  tier: 'all-day' | 'evening' | 'both';
}

export const DEMO_INVITES: Record<string, GuestInvite> = {
  WOODLAND26: {
    code: 'WOODLAND26',
    partyName: 'The Sample Family',
    guests: ['Alex Taylor', 'Jordan Taylor'],
    tier: 'all-day',
    tableNote: 'Full Day & Evening Celebration',
  },
  EVENING26: {
    code: 'EVENING26',
    partyName: 'Sam & Guest',
    guests: ['Sam Morgan', 'Plus One'],
    tier: 'evening',
    tableNote: 'Evening Reception & Celebrations',
  },
};

export const TIMELINE_EVENTS: TimelineEvent[] = [
  {
    time: '12:30 PM',
    title: 'Guest Arrival & Welcome Drinks',
    description: 'Arrive at The Barns at Hunsbury Hill for garden drinks and woodland acoustic music.',
    tier: 'all-day',
  },
  {
    time: '1:30 PM',
    title: 'The Ceremony',
    description: 'Join us as we exchange our vows surrounded by lavender, rosemary, and rustic blooms.',
    tier: 'all-day',
  },
  {
    time: '2:15 PM',
    title: 'Canapés, Photos & Lawn Games',
    description: 'Relax in the courtyard while we steal a few moments for photographs.',
    tier: 'all-day',
  },
  {
    time: '4:00 PM',
    title: 'Wedding Breakfast',
    description: 'A seasonal British feast served under the oak beams, followed by speeches.',
    tier: 'all-day',
  },
  {
    time: '7:00 PM',
    title: 'Evening Guests Arrive',
    description: 'Welcome to our evening guests—grab a drink at the bar and sign the guestbook.',
    tier: 'both',
  },
  {
    time: '8:00 PM',
    title: 'Cake Cutting & First Dance',
    description: 'Help us kick off the evening celebrations on the dance floor.',
    tier: 'both',
  },
  {
    time: '9:30 PM',
    title: 'Late-Night Grazing',
    description: 'Woodland-inspired evening bites to keep everyone going until carriages.',
    tier: 'both',
  },
  {
    time: '12:00 AM',
    title: 'Carriages',
    description: 'Last orders at the bar and taxis to your accommodation.',
    tier: 'both',
  },
];
