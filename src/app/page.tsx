import { redirect } from 'next/navigation';

/** The landing page comes in Phase 5. */
export default function Home() {
  redirect('/dashboard');
}
