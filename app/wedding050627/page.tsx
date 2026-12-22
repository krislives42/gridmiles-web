import type { Metadata } from 'next';
import WeddingInvitation from './WeddingInvitation';

export const metadata: Metadata = {
  title: 'Kris & Lauren — 5th June 2027',
  description: 'Wedding invitation for Kris & Lauren at The Barns at Hunsbury Hill.',
  robots: {
    index: false,
    follow: false,
  },
};

export default function WeddingPage() {
  return <WeddingInvitation />;
}
