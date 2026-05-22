"use client";

import { AdminPageTransition } from "@/components/admin/AdminPageTransition";

export default function AdminTemplate({ children }: { children: React.ReactNode }) {
  return <AdminPageTransition>{children}</AdminPageTransition>;
}
