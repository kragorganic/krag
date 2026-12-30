"use client";

import Link from "next/link";

export default function StoreError({ retry }: { retry: () => void }) {
  return (
    <section role="alert" className="px-6 py-24 text-center max-w-lg mx-auto">
      <div className="atelier-card rounded-3xl p-10">
        <h1 className="font-serif text-2xl font-bold text-[#f5efe6]">We couldn’t load this page</h1>
        <p className="mt-2 text-sm text-[#b8afa2]">Please try again in a moment.</p>
        <div className="mt-6 flex items-center justify-center gap-4">
          <button
            type="button"
            onClick={() => retry()}
            className="rounded-xl bg-[#d9a760] px-5 py-3 text-xs font-bold text-[#110e0a] hover:bg-[#e7be82] transition-colors"
          >
            Try again
          </button>
          <Link href="/" className="text-xs font-semibold text-[#b8afa2] hover:text-[#f5efe6] underline underline-offset-4">
            Back to home
          </Link>
        </div>
      </div>
    </section>
  );
}
