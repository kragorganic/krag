import { requireAdminPage } from "@/lib/admin-page";
import React from "react";
import { getDb } from "@/lib/db";
import { formatDateTime } from "@/lib/utils";


export default async function AdminAuditLogsPage() {
  await requireAdminPage();
  const logs = await getDb().auditLog.findMany({
    orderBy: { createdAt: "desc" },
    take: 50,
    include: {
      admin: { select: { id: true, name: true, email: true } },
    },
  });

  return (
    <div className="space-y-6">
      <div>
        <span className="text-[11px] uppercase tracking-[0.2em] font-bold text-[#d9a760]">
          Security &amp; Compliance
        </span>
        <h1 className="font-serif text-3xl font-semibold text-[#f5efe6] mt-1">
          Administrative Audit Trail ({logs.length})
        </h1>
        <p className="text-xs text-[#b8afa2] mt-1">
          Chronological immutable record of order modifications, inventory restocks, product changes, and store settings updates.
        </p>
      </div>

      <div className="atelier-card rounded-2xl overflow-hidden">
        {logs.length === 0 ? (
          <p className="text-xs text-[#b8afa2] py-12 text-center">
            No administrative operations recorded yet.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="bg-[#0e0c0a] border-b border-white/[0.08] text-[#7d7468] font-semibold uppercase text-[10px]">
                  <th className="py-3.5 px-4">Timestamp</th>
                  <th className="py-3.5 px-4">Action</th>
                  <th className="py-3.5 px-4">Entity Type</th>
                  <th className="py-3.5 px-4">Operator / Admin</th>
                  <th className="py-3.5 px-4">Operation Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06]">
                {logs.map((log) => (
                  <tr key={log.id} className="hover:bg-white/[0.03]">
                    <td className="py-3 px-4 font-mono text-[11px] text-[#b8afa2] whitespace-nowrap">
                      {formatDateTime(log.createdAt)}
                    </td>

                    <td className="py-3 px-4">
                      <span className="font-bold text-[#e7be82] bg-[#d9a760]/12 border border-[#d9a760]/25 px-2 py-0.5 rounded text-[11px]">
                        {log.action}
                      </span>
                    </td>

                    <td className="py-3 px-4 font-semibold text-[#f5efe6]">
                      {log.entityType}
                    </td>

                    <td className="py-3 px-4">
                      <div className="font-medium text-[#f5efe6]">
                        {log.admin?.name || "System Automated"}
                      </div>
                      {log.admin?.email && (
                        <div className="text-[10px] text-[#7d7468]">{log.admin.email}</div>
                      )}
                    </td>

                    <td className="py-3 px-4 font-mono text-[11px] text-[#b8afa2] max-w-md truncate">
                      {log.details || "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
