"use client";

import Link from "next/link";

export default function StoreError({ retry }: { retry: () => void }) {
  return (
    <section role="alert" className="px-6 py-20 text-center">
      <h1 className="font-serif text-2xl font-bold">We couldn’t load this page</h1>
      <p className="mt-2 text-sm">Please try again in a moment.</p>
      <button type="button" onClick={() => retry()} className="mt-6 rounded-lg bg-[#1b3b2c] px-5 py-3 text-white">
        Try again
      </button>
      <Link href="/" className="ml-5 underline">Back to home</Link>
    </section>
  );
}
