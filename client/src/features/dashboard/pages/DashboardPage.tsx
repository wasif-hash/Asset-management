import { useQuery } from '@tanstack/react-query';
import { PageHeader } from '@/components/shared/PageHeader';
import { KpiCard } from '@/components/shared/KpiCard';
import { dashboardKeys } from '@/lib/queryKeys';
import { getSummary } from '../api/dashboard.api';

export function DashboardPage() {
  const { data, isLoading } = useQuery({
    queryKey: dashboardKeys.summary,
    queryFn: getSummary,
  });

  return (
    <div>
      <PageHeader title="Dashboard" />

      {isLoading ? (
        <p className="text-[var(--muted-foreground)]">Loading…</p>
      ) : (
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
          <KpiCard label="Total Assets" value={data?.totalAssets ?? 0} />
          <KpiCard label="Available Assets" value={data?.availableAssets ?? 0} />
          <KpiCard label="Assigned Assets" value={data?.assignedAssets ?? 0} />
          <KpiCard label="Under Maintenance" value={data?.assetsUnderMaintenance ?? 0} />
          <KpiCard label="Retired Assets" value={data?.retiredAssets ?? 0} />
          <KpiCard label="Pending Requests" value={data?.pendingAssetRequests ?? 0} />
          <KpiCard label="Total Vendors" value={data?.totalVendors ?? 0} />
          <KpiCard label="Total Teams" value={data?.totalTeams ?? 0} />
        </div>
      )}

      <p className="mt-6 text-xs text-[var(--muted-foreground)]">
        Charts, recent activity, and reports are planned for Phase 3.
      </p>
    </div>
  );
}
