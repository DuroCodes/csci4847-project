import type { Preferences, Profile } from '../lib/types';

/** The prototype runs on a fixed demo clock so every screen tells the same story. */
export const DEMO_NOW = '2026-10-23T12:54:00-04:00';

export const seedProfile: Profile = {
  firstName: 'Alex',
  lastName: 'Morgan',
  preferredName: 'Alex',
  dob: '1984-03-14',
  email: 'alex.morgan@example.com',
  phone: '(555) 010-4417',
  pronouns: 'they/them',
};

export const insurancePlan = {
  orgId: 'horizon',
  planName: 'Horizon Choice PPO 2500',
  memberId: 'HZN-4471-0923',
  group: '30881',
  deductible: 2500,
  deductibleMet: 1310,
  outOfPocketMax: 6000,
  outOfPocketMet: 1632,
  coinsurance: '20% after deductible',
  specialistCopay: 50,
  planYear: 'Jan 1 – Dec 31, 2026',
};

export const seedPreferences: Preferences = {
  theme: 'system',
  textSize: 'default',
  reduceMotion: false,
  highContrast: false,
  notify: {
    medication: true,
    lab: true,
    appointment: true,
    claim: true,
    bill: true,
    connection: true,
  },
  channels: { push: true, email: true, sms: false },
};
