import { Suspense } from 'react';
import CityPageClient from './CityPageClient';

export default function CityPageWrapper() {
  return (
    <Suspense fallback={<p className="text-black">Loading city page…</p>}>
      <CityPageClient />
    </Suspense>
  );
}