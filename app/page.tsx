"use client";

import dynamic from "next/dynamic";

const EmailBuilder = dynamic(() => import("@/components/EmailBuilder"), {
  ssr: false,
  loading: () => (
    <div className="flex h-screen items-center justify-center text-sm text-gray-400">
      Loading builder…
    </div>
  ),
});

export default function Page() {
  return <EmailBuilder />;
}
