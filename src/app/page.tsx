"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function Home() {
  const router = useRouter();

  useEffect(() => {
    const startupTimer = window.setTimeout(() => router.replace("/overview"), 2000);
    return () => window.clearTimeout(startupTimer);
  }, [router]);

  return null;
}
