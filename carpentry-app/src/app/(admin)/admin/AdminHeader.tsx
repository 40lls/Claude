"use client";

import { useRouter } from "next/navigation";

export default function AdminHeader() {
  const router = useRouter();

  async function logout() {
    await fetch("/api/admin/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  }

  return (
    <header className="border-b border-stone-200 bg-white px-4 py-3">
      <div className="mx-auto flex max-w-5xl items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="text-xl">🪵</span>
          <span className="font-semibold text-stone-900">Carpentry Admin</span>
        </div>
        <button
          onClick={logout}
          className="text-sm text-stone-500 hover:text-stone-900"
        >
          Logout
        </button>
      </div>
    </header>
  );
}
