'use client';

import { useQuery } from '@tanstack/react-query';
import { api } from '@/services/client';
import { queryKeys } from '@/lib/queryKeys';
import { useAuth } from '@/hooks/useAuth';
import { formatAmount } from '@/lib/format';
import { ManagementIcon } from '@/components/management/ManagementIcon';
import { Button } from '@/components/ui/Button';
import { Spinner } from '@/components/ui/Spinner';

type Tone = 'green' | 'blue' | 'amber' | 'purple';
type IconName = 'table' | 'users' | 'utensils' | 'tags';

const TONES: Record<Tone, string> = {
  green: 'bg-gl text-g',
  blue: 'bg-blue-50 text-blue-600',
  amber: 'bg-amber-50 text-amber-600',
  purple: 'bg-violet-50 text-violet-600',
};

function StatCard({ label, value, helper, icon, tone = 'green' }: {
  label: string; value: string | number; helper: string; icon: IconName; tone?: Tone;
}) {
  return (
    <section className="rounded-xl border border-line bg-white p-4 transition hover:border-gb hover:shadow-[0_6px_18px_rgba(16,35,27,.06)]">
      <div className="flex items-center gap-2">
        <span className={`grid h-8 w-8 shrink-0 place-items-center rounded-lg ${TONES[tone]}`}>
          <ManagementIcon name={icon} size={16} />
        </span>
        <p className="text-[12px] font-medium text-mute">{label}</p>
      </div>
      <p className="mt-3 text-[24px] font-semibold leading-none tracking-tight text-ink mob:text-[22px]">{value}</p>
      <p className="mt-2 text-[11px] text-mute">{helper}</p>
    </section>
  );
}

function OpsRow({ icon, tone, label, value, live }: {
  icon: IconName; tone: Tone; label: string; value: number; live?: boolean;
}) {
  return (
    <div className="flex items-center justify-between gap-3 rounded-lg border border-line px-3 py-[10px]">
      <div className="flex items-center gap-3">
        <span className={`grid h-8 w-8 place-items-center rounded-lg ${TONES[tone]}`}>
          <ManagementIcon name={icon} size={15} />
        </span>
        <span className="text-[12.5px] font-medium text-ink">{label}</span>
      </div>
      <div className="flex items-center gap-2">
        {live && value > 0 && (
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-violet-400 opacity-60" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-violet-500" />
          </span>
        )}
        <strong className="text-[15px] font-semibold text-ink">{value}</strong>
      </div>
    </div>
  );
}

function greeting() {
  const h = new Date().getHours();
  return h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening';
}

export function DashboardPage() {
  const { restaurant } = useAuth();
  const summary = useQuery({
    queryKey: queryKeys.dashboardSummary,
    queryFn: api.orders.summary,
    refetchInterval: 30_000,
    refetchOnWindowFocus: true,
  });

  const today = new Intl.DateTimeFormat('en-IN', {
    weekday: 'short', day: 'numeric', month: 'short', year: 'numeric',
  }).format(new Date());

  if (summary.isLoading) {
    return <div className="flex min-h-[50vh] items-center justify-center"><Spinner label="Loading today's restaurant summary..." /></div>;
  }

  if (summary.isError || !summary.data) {
    return (
      <div className="space-y-3">
        <h1 className="text-[20px] font-semibold text-ink">Dashboard</h1>
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-[13px] text-red-700">
          Unable to load today's sales summary. Please check your connection and try again.
        </div>
        <Button onClick={() => summary.refetch()}>Try again</Button>
      </div>
    );
  }

  const data = summary.data;
  const avgBill = data.orders_paid_today > 0 ? data.sales_today / data.orders_paid_today : 0;

  return (
    <main className="space-y-4">
      {/* Hero */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#0b3d2c] via-[#0a5a3f] to-[#0a8f5d] p-5 text-white mob:p-4">
        <div className="pointer-events-none absolute -right-16 -top-20 h-[220px] w-[220px] rounded-full bg-white/10 blur-2xl" />
        <div className="pointer-events-none absolute inset-0 opacity-[.07] [background-image:radial-gradient(#fff_1px,transparent_1px)] [background-size:20px_20px]" />
        <div className="relative flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-[10px] font-medium tracking-[.16em] text-white/60">RESTAURANT OVERVIEW</p>
            <h1 className="mt-1 text-[22px] font-semibold tracking-tight mob:text-[19px]">{greeting()}, {restaurant.name}</h1>
            <p className="mt-1 text-[12.5px] text-white/70">Today's business at a glance.</p>
          </div>
          <div className="flex items-center gap-2">
            <span className="rounded-lg bg-white/15 px-3 py-[7px] text-[11.5px] font-medium ring-1 ring-white/20">{today}</span>
            <button
              type="button"
              onClick={() => summary.refetch()}
              disabled={summary.isFetching}
              className="inline-flex items-center gap-[6px] rounded-lg bg-white px-3 py-[7px] text-[11.5px] font-semibold text-g transition hover:bg-white/90 disabled:opacity-70"
            >
              <ManagementIcon name="arrow" size={13} className={summary.isFetching ? 'animate-spin' : ''} />
              Refresh
            </button>
          </div>
        </div>
      </div>

      {/* Stats */}
      <section>
        <div className="mb-2 flex items-center justify-between">
          <h2 className="text-[13px] font-semibold text-ink">Today's performance</h2>
          <span className="text-[11px] text-mute">Auto-refreshes every 30s</span>
        </div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard label="Today's sales" value={formatAmount(data.sales_today, restaurant.currency)} helper="Total from paid bills" icon="tags" tone="green" />
          <StatCard label="Paid orders" value={data.orders_paid_today} helper="Bills paid today" icon="users" tone="blue" />
          <StatCard label="Open tables" value={data.open_tables} helper="Tables with an open bill" icon="table" tone="amber" />
          <StatCard label="Kitchen tickets" value={data.tickets_in_kitchen} helper="New, cooking or ready" icon="utensils" tone="purple" />
        </div>
      </section>

      {/* Details */}
      <section className="grid gap-3 lg:grid-cols-[1.2fr_.8fr]">
        <div className="rounded-xl border border-line bg-white p-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-[13px] font-semibold text-ink">Sales snapshot</h2>
              <p className="mt-[2px] text-[11px] text-mute">Collected from completed payments</p>
            </div>
            <span className="rounded-md bg-gl px-2 py-[3px] text-[10.5px] font-medium text-g">Today</span>
          </div>

          <p className="mt-5 text-[30px] font-semibold leading-none tracking-tight text-ink mob:text-[26px]">
            {formatAmount(data.sales_today, restaurant.currency)}
          </p>

          <div className="mt-5 grid grid-cols-3 divide-x divide-line rounded-lg border border-line">
            {[
              ['Paid orders', String(data.orders_paid_today)],
              ['Avg. bill', formatAmount(avgBill, restaurant.currency)],
              ['In kitchen', String(data.tickets_in_kitchen)],
            ].map(([k, v]) => (
              <div key={k} className="px-3 py-2">
                <p className="text-[10.5px] text-mute">{k}</p>
                <p className="mt-[2px] truncate text-[13px] font-semibold text-ink">{v}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-xl border border-line bg-white p-4">
          <h2 className="text-[13px] font-semibold text-ink">Live operations</h2>
          <p className="mt-[2px] text-[11px] text-mute">Work that may need attention</p>
          <div className="mt-4 space-y-2">
            <OpsRow icon="table" tone="amber" label="Open table bills" value={data.open_tables} />
            <OpsRow icon="utensils" tone="purple" label="Active kitchen tickets" value={data.tickets_in_kitchen} live />
          </div>
        </div>
      </section>
    </main>
  );
}