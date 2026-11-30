import Link from "next/link";

import { APP_NAME } from "@/lib/brand";

export default function NotFound() {
  return (
    <main className="cb-notfound">
      <div className="cb-notfound-inner">
        <Link href="/" className="cb-notfound-brand">
          {APP_NAME}
        </Link>
        <div className="cb-card cb-notfound-card">
          <span className="cb-eyebrow">404</span>
          <h1 className="cb-notfound-title">Page not found</h1>
          <p className="cb-notfound-copy">
            The page you are looking for may have moved, or the clinic link is not active.
          </p>
          <Link href="/" className="cb-booking-cta">
            Go to {APP_NAME}
          </Link>
        </div>
      </div>
    </main>
  );
}
