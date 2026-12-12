import { connection } from 'next/server';
import { notFound } from 'next/navigation';
import { getOffer } from '@/content/offers';
import { OfferPage } from './offer-view';

/**
 * /offer/[offerId] — server wrapper. Unknown offers get a real 404 status before any HTML is sent.
 * The interactive view lives in offer-view.tsx.
 */
export default async function Page({ params }: { params: Promise<{ offerId: string }> }) {
  await connection(); // render per request, so an unknown id can return a real 404 status
  const { offerId } = await params;
  if (!getOffer(offerId)) {
    notFound();
  }
  return <OfferPage offerId={offerId} />;
}
