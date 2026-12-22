import type { Metadata } from 'next';
import AdminDashboard from './admindashboard';

export const metadata: Metadata = {
  title: 'Admin — Kris & Lauren Wedding',
  robots: {
    index: false,
    follow: false,
  },
};

export default function WeddingAdminPage() {
  return <AdminDashboard />;
}
