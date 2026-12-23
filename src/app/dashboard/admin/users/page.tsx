"use client";

import { useState } from "react";
import { Search, Users } from "lucide-react";

import { useApi } from "@/hooks/use-api";
import { formatDate } from "@/lib/format";
import type { AdminUser } from "@/types/admin";
import PageHeader from "@/components/dashboard/PageHeader";
import StatusBadge from "@/components/dashboard/StatusBadge";
import EmptyState from "@/components/dashboard/EmptyState";
import ErrorState from "@/components/dashboard/ErrorState";
import LoadingRows from "@/components/dashboard/LoadingRows";
import { Input } from "@/components/ui/input";

export default function AdminUsersPage() {
  const { data, error, loading, refetch } = useApi<AdminUser[]>("/api/admin/users");
  const [search, setSearch] = useState("");

  const needle = search.trim().toLowerCase();
  const users = (data ?? []).filter(
    (user) =>
      !needle ||
      user.name.toLowerCase().includes(needle) ||
      user.email.toLowerCase().includes(needle) ||
      (user.role ?? "").toLowerCase().includes(needle)
  );

  return (
    <div className="mx-auto w-full max-w-6xl space-y-6">
      <PageHeader
        title="Manage Users"
        description="Every customer, technician and admin on the platform."
      />

      <div className="relative max-w-sm">
        <Search
          className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-slate-400"
          aria-hidden="true"
        />
        <label htmlFor="admin-user-search" className="sr-only">
          Search users
        </label>
        <Input
          id="admin-user-search"
          type="search"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search by name, email or role"
          className="h-10 pl-9"
        />
      </div>

      {loading ? (
        <LoadingRows rows={4} />
      ) : error ? (
        <ErrorState message={error} onRetry={refetch} />
      ) : users.length === 0 ? (
        <EmptyState
          icon={Users}
          title={needle ? "No matching users" : "No users found"}
          description={
            needle
              ? "Try a different name, email or role."
              : "Registered users will be listed here."
          }
        />
      ) : (
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead className="bg-slate-50 text-xs tracking-wide text-slate-500 uppercase">
                <tr>
                  <th scope="col" className="px-5 py-3 font-semibold">User</th>
                  <th scope="col" className="px-5 py-3 font-semibold">Role</th>
                  <th scope="col" className="px-5 py-3 font-semibold">Phone</th>
                  <th scope="col" className="px-5 py-3 font-semibold">Area</th>
                  <th scope="col" className="px-5 py-3 text-right font-semibold">Joined</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {users.map((user) => (
                  <tr key={user.id} className="transition-colors hover:bg-slate-50/70">
                    <td className="px-5 py-3.5">
                      <p className="font-medium text-slate-800">{user.name || "—"}</p>
                      <p className="text-xs text-slate-500">{user.email}</p>
                    </td>
                    <td className="px-5 py-3.5">
                      <StatusBadge status={user.role || "customer"} />
                    </td>
                    <td className="px-5 py-3.5 text-slate-600">{user.phone || "—"}</td>
                    <td className="px-5 py-3.5 text-slate-600">{user.area || "—"}</td>
                    <td className="px-5 py-3.5 text-right text-slate-500">
                      {formatDate(user.createdAt)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
