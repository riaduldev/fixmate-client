"use client";

import { useState } from "react";
import { BadgeCheck, Loader2, Search, Users } from "lucide-react";
import { toast } from "sonner";

import { authClient } from "@/lib/auth-client";
import { ApiError, authFetch } from "@/lib/auth-fetch";
import { useApi } from "@/hooks/use-api";
import { formatDate } from "@/lib/format";
import type { AdminUser } from "@/types/admin";
import PageHeader from "@/components/dashboard/PageHeader";
import StatusBadge from "@/components/ui/status-badge";
import EmptyState from "@/components/dashboard/EmptyState";
import ErrorState from "@/components/dashboard/ErrorState";
import TableSkeleton from "@/components/skeletons/TableSkeleton";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

const ASSIGNABLE_ROLES = ["customer", "technician", "admin"] as const;

export default function AdminUsersPage() {
  const { data, error, loading, refetch } = useApi<AdminUser[]>("/api/admin/users");
  const { data: session } = authClient.useSession();
  const [search, setSearch] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);

  async function changeRole(user: AdminUser, role: string) {
    setBusyId(user.id);
    try {
      await authFetch(`/api/admin/users/${user.id}/role`, {
        method: "PATCH",
        body: JSON.stringify({ role }),
      });
      toast.success(`${user.name || user.email} is now a ${role}.`);
      refetch();
    } catch (requestError) {
      toast.error(
        requestError instanceof ApiError
          ? requestError.message
          : "Could not change the role. Please try again."
      );
    } finally {
      setBusyId(null);
    }
  }

  async function toggleVerification(user: AdminUser) {
    setBusyId(user.id);
    try {
      await authFetch(`/api/admin/users/${user.id}/verify`, {
        method: "PATCH",
        body: JSON.stringify({ isVerified: !user.isVerified }),
      });
      toast.success(
        user.isVerified
          ? `${user.name || user.email} is no longer verified.`
          : `${user.name || user.email} is now a verified technician.`
      );
      refetch();
    } catch (requestError) {
      toast.error(
        requestError instanceof ApiError
          ? requestError.message
          : "Could not update verification. Please try again."
      );
    } finally {
      setBusyId(null);
    }
  }

  const needle = search.trim().toLowerCase();
  const users = (data ?? []).filter(
    (user) =>
      !needle ||
      (user.name ?? "").toLowerCase().includes(needle) ||
      (user.email ?? "").toLowerCase().includes(needle) ||
      (user.role ?? "").toLowerCase().includes(needle)
  );

  return (
    <div className="w-full space-y-6">
      <PageHeader
        title="Manage Users"
        description="Every customer, technician and admin on the platform."
      />

      <div className="relative max-w-sm">
        <Search
          className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground/70"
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
        <TableSkeleton rows={4} />
      ) : error ? (
        <ErrorState message={error} onRetry={refetch} />
      ) : users.length === 0 ? (
        <EmptyState
          icon={Users}
          title={needle ? "No matching users" : "No users found"}
          message={
            needle
              ? "Try a different name, email or role."
              : "Registered users will be listed here."
          }
        />
      ) : (
        <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
          <p className="px-4 py-2 text-xs text-muted-foreground sm:hidden">
            Scroll horizontally to view all columns.
          </p>
          <div
            role="region"
            aria-label="Users table"
            tabIndex={0}
            className="overflow-x-auto focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring/50"
          >
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead className="bg-muted text-xs tracking-wide text-muted-foreground uppercase">
                <tr>
                  <th scope="col" className="px-5 py-3 font-semibold">User</th>
                  <th scope="col" className="px-5 py-3 font-semibold">Role</th>
                  <th scope="col" className="px-5 py-3 font-semibold">Phone</th>
                  <th scope="col" className="px-5 py-3 font-semibold">Area</th>
                  <th scope="col" className="px-5 py-3 text-right font-semibold">Joined</th>
                  <th scope="col" className="px-5 py-3 text-right font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {users.map((user) => {
                  const isSelf = user.id === session?.user?.id;
                  const busy = busyId === user.id;

                  return (
                    <tr key={user.id} className="transition-colors hover:bg-muted/70">
                      <td className="px-5 py-3.5">
                        <p className="font-medium text-foreground">{user.name || "—"}</p>
                        <p className="text-xs text-muted-foreground">{user.email}</p>
                      </td>
                      <td className="px-5 py-3.5">
                        <StatusBadge status={user.role || "customer"} />
                      </td>
                      <td className="px-5 py-3.5 text-muted-foreground">{user.phone || "—"}</td>
                      <td className="px-5 py-3.5 text-muted-foreground">{user.area || "—"}</td>
                      <td className="px-5 py-3.5 text-right text-muted-foreground">
                        {formatDate(user.createdAt)}
                      </td>
                      <td className="px-5 py-3.5">
                        <div className="flex items-center justify-end gap-2">
                          <label htmlFor={`role-${user.id}`} className="sr-only">
                            Role for {user.name || user.email}
                          </label>
                          <select
                            id={`role-${user.id}`}
                            value={user.role || "customer"}
                            onChange={(event) => void changeRole(user, event.target.value)}
                            disabled={busy || isSelf}
                            title={isSelf ? "You cannot change your own role" : undefined}
                            className="h-9 rounded-lg border border-input bg-transparent px-2 text-sm text-muted-foreground outline-none transition-colors focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-50"
                          >
                            {ASSIGNABLE_ROLES.map((role) => (
                              <option key={role} value={role}>
                                {role}
                              </option>
                            ))}
                          </select>
                          {user.role === "technician" && (
                            <Button
                              type="button"
                              variant={user.isVerified ? "secondary" : "outline"}
                              size="sm"
                              onClick={() => void toggleVerification(user)}
                              disabled={busy}
                              title={
                                user.isVerified
                                  ? "Remove the verified badge"
                                  : "Mark this technician as verified"
                              }
                              className="rounded-full"
                            >
                              <BadgeCheck
                                className={user.isVerified ? "size-4 text-primary" : "size-4"}
                                aria-hidden="true"
                              />
                              {user.isVerified ? "Verified" : "Verify"}
                            </Button>
                          )}
                          {busy && (
                            <Loader2 className="size-4 animate-spin text-muted-foreground/70" aria-hidden="true" />
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
