import { requireAdminPage } from "@/lib/admin-page";
import React from "react";
import { getDb } from "@/lib/db";
import { SettingsForm } from "./SettingsForm";


export default async function AdminSettingsPage() {
  await requireAdminPage();
  const settings = await getDb().storeSetting.findMany();

  const settingsMap = settings.reduce((acc, s) => {
    acc[s.key] = s.value;
    return acc;
  }, {} as Record<string, string>);

  return (
    <div className="space-y-6">
      <div>
        <span className="text-[11px] uppercase tracking-[0.2em] font-bold text-[#d9a760]">
          Configuration
        </span>
        <h1 className="font-serif text-3xl font-semibold text-[#f5efe6] mt-1">
          Store Settings &amp; Domestic Logistics
        </h1>
        <p className="text-xs text-[#b8afa2] mt-1">
          Configure branding, support contact details, delivery fees, and announcement bar notifications.
        </p>
      </div>

      <SettingsForm initialSettings={settingsMap} />
    </div>
  );
}
