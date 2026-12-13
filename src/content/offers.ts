/**
 * Fictional partners and their offers. Ids must match supabase/migrations/0003_seed_demo_partners.sql.
 * Every partner is labelled "Demo partner" and "fictional" in the UI (CLAUDE.md compliance rules).
 * No fund, stock or scheme names here: copy describes the product type only.
 */

import { pathComplete } from '@/content/lessons';
import type { Stage } from '@/content/personalization';

export type OfferCategory = 'investing' | 'credit_card';

export interface Partner {
  id: string;
  name: string;
  legalName: string;
  brandColor: string;
  category: OfferCategory;
}

export interface Offer {
  id: string;
  partnerId: string;
  /** The learning path that must be complete before the offer unlocks (MASTER_PROMPT §8.4). */
  pathId: string;
  product: string;
  category: OfferCategory;
  cta: string;
  benefits: readonly string[];
}

export const PARTNERS: Readonly<Record<string, Partner>> = {
  'peepal-invest': {
    id: 'peepal-invest',
    name: 'Peepal Invest',
    legalName: 'Peepal Invest Pvt. Ltd. (fictional)',
    brandColor: '#0F766E',
    category: 'investing',
  },
  'nilgiri-markets': {
    id: 'nilgiri-markets',
    name: 'Nilgiri Markets',
    legalName: 'Nilgiri Markets Pvt. Ltd. (fictional)',
    brandColor: '#1D4ED8',
    category: 'investing',
  },
  'tulsi-bank': {
    id: 'tulsi-bank',
    name: 'Tulsi Bank',
    legalName: 'Tulsi Bank Ltd. (fictional)',
    brandColor: '#C2410C',
    category: 'credit_card',
  },
};

export const OFFERS: Readonly<Record<string, Offer>> = {
  'peepal-first-sip': {
    id: 'peepal-first-sip',
    partnerId: 'peepal-invest',
    pathId: 'sip-path',
    product: 'Monthly investing account',
    category: 'investing',
    cta: 'Open account',
    benefits: ['Account opening in the app', 'Monthly SIP set-up in the app'],
  },
  'nilgiri-first-sip': {
    id: 'nilgiri-first-sip',
    partnerId: 'nilgiri-markets',
    pathId: 'sip-path',
    product: 'Investing account with ETF access',
    category: 'investing',
    cta: 'Open account',
    benefits: ['Account opening in the app', 'Fee table shown before you apply', 'Next-business-day activation'],
  },
  'tulsi-firstcard': {
    id: 'tulsi-firstcard',
    partnerId: 'tulsi-bank',
    pathId: 'credit-path',
    product: 'First salary credit card',
    category: 'credit_card',
    cta: 'Apply now',
    benefits: ['Annual fee table shown before you apply', 'Rewards terms shown in full', 'Decision by the bank'],
  },
};

/** An offer unlocks only when every lesson on its path is completed. Shared by the client and the server. */
export function offerUnlocked(offer: Offer, completedLessonIds: ReadonlySet<string>): boolean {
  return offer.category !== 'credit_card' && pathComplete(offer.pathId, completedLessonIds);
}

/** This demo's optional referral is available to adult workers with the relevant path complete. */
export function offerEligible(offer: Offer, completedLessonIds: ReadonlySet<string>, isAdult: boolean, stage?: Stage): boolean {
  return isAdult && !!stage && stage !== 'student' && offerUnlocked(offer, completedLessonIds);
}

export function getOffer(offerId: string): Offer | undefined {
  return Object.prototype.hasOwnProperty.call(OFFERS, offerId) ? OFFERS[offerId] : undefined;
}

export function getPartner(partnerId: string): Partner | undefined {
  return Object.prototype.hasOwnProperty.call(PARTNERS, partnerId) ? PARTNERS[partnerId] : undefined;
}
