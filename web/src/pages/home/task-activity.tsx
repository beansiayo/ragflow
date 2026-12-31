import { TruncatedText } from '@/components/truncated-text';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';
import { Routes } from '@/routes';
import { listDataset } from '@/services/knowledge-service';
import { useQuery } from '@tanstack/react-query';
import { ChevronRight, RefreshCw } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { useScrollIndicator } from './use-scroll-indicator';

interface DatasetActivity {
  id: string;
  name: string;
  running_count: number;
  fail_count: number;
  done_count: number;
  unstart_count: number;
  cancel_count: number;
}

const BatchSize = 100;
const ActivityRow =
  'grid grid-cols-[28%_repeat(5,minmax(0,1fr))_8rem] items-center text-center';
const ActivityKeys = {
  all: () => ['home', 'document-activity'] as const,
};

async function fetchActivity({ signal }: { signal: AbortSignal }) {
  const datasets = new Map<string, DatasetActivity>();
  for (let page = 1; ; page++) {
    if (signal.aborted) throw signal.reason;
    const { data } = await listDataset({
      page,
      page_size: BatchSize,
      orderby: 'update_time',
      include_parsing_status: true,
    });
    if (data?.code !== 0) throw new Error(data?.message);
    const rows: DatasetActivity[] = data.data ?? [];
    for (const row of rows) datasets.set(row.id, row);
    if (!rows.length || page * BatchSize >= (data.total ?? rows.length)) break;
  }
  const rows = Array.from(datasets.values());
  return rows;
}

export function TaskActivity() {
  const horizontal = useScrollIndicator();
  const vertical = useScrollIndicator();
  const { t } = useTranslation();
  const { data, isPending, isFetching, isError, refetch } = useQuery({
    queryKey: ActivityKeys.all(),
    queryFn: fetchActivity,
    refetchInterval: (query) =>
      query.state.data?.some((row) => row.running_count > 0) ? 10000 : 60000,
    retry: false,
  });
  const refresh = () => void refetch();
  const columns = [
    {
      key: 'running_count',
      label: t('home.processing'),
      color:
        'bg-bg-member text-[color:var(--graph-node-1)] dark:text-team-member',
    },
    {
      key: 'fail_count',
      label: t('home.failed'),
      color: 'bg-state-error/10 text-state-error',
    },
    {
      key: 'done_count',
      label: t('home.done'),
      color: 'bg-state-success/10 text-state-success',
    },
    {
      key: 'unstart_count',
      label: t('home.waiting'),
      color: 'text-text-primary',
    },
    {
      key: 'cancel_count',
      label: t('home.stopped'),
      color: 'text-text-secondary',
    },
  ] as const;
  return (
    <section
      aria-labelledby="task-activity"
      className="flex min-h-0 min-w-0 flex-1 flex-col"
    >
      <div className="mb-5 flex shrink-0 items-center gap-4 [@media(max-height:700px)]:mb-2">
        <h2 id="task-activity" className="text-xl font-semibold">
          {t('home.activity')}
        </h2>
        <span className="min-w-0 truncate text-sm text-text-secondary max-sm:hidden">
          {t('home.documentStatus')}
        </span>
        <Button
          className="ml-auto"
          variant="ghost"
          size="icon-sm"
          onClick={refresh}
          disabled={isFetching}
          aria-label={t('home.refresh')}
          title={t('home.refresh')}
        >
          <RefreshCw className="size-4" />
        </Button>
      </div>
      {isError && (
        <p role="alert" className="mb-2 text-sm text-state-error">
          {t('home.activityError')}
        </p>
      )}
      {isPending && <Skeleton className="h-24 rounded-xl" />}
      {data && (
        <div
          {...horizontal}
          className="flex min-h-0 flex-col overflow-x-auto overflow-y-hidden overscroll-x-contain rounded-xl border border-border-button bg-bg-base shadow-sm"
        >
          <div className="flex min-h-0 min-w-[740px] flex-col text-sm tabular-nums">
            <div
              aria-hidden="true"
              className={cn(
                ActivityRow,
                'min-h-12 shrink-0 border-b border-border-button bg-bg-member font-medium text-text-primary [@media(max-height:480px)]:min-h-8',
              )}
            >
              <span className="px-6 text-start">{t('header.dataset')}</span>
              {columns.map(({ key, label }) => (
                <span key={key}>{label}</span>
              ))}
              <span>{t('common.action')}</span>
            </div>
            {data.length === 0 ? (
              <p className="py-6 text-center text-text-secondary">
                {t('home.noActivity')}
              </p>
            ) : (
              <ul
                aria-labelledby="task-activity"
                {...vertical}
                className="min-h-0 divide-y divide-border-button overflow-y-auto overscroll-y-contain"
              >
                {data.map((row) => (
                  <li
                    key={row.id}
                    className={cn(ActivityRow, 'min-h-16 hover:bg-bg-accent')}
                  >
                    <TruncatedText
                      className="min-w-0 truncate px-6 text-start font-semibold"
                      tooltip={row.name}
                    >
                      {row.name}
                    </TruncatedText>
                    {columns.map(({ key, label, color }) => (
                      <span
                        key={key}
                        className={cn(
                          'relative inline-flex min-w-9 justify-center justify-self-center rounded-full px-2 py-1',
                          row[key] ? color : 'text-text-secondary',
                        )}
                      >
                        <span className="sr-only">{label} </span>
                        {row[key] ?? '—'}
                      </span>
                    ))}
                    <Link
                      className="inline-flex items-center justify-self-center gap-1 rounded-lg px-3 py-2 text-[color:var(--graph-node-1)] hover:bg-bg-member hover:text-text-primary dark:text-team-member"
                      to={
                        Routes.DatasetBase +
                        Routes.DataSetOverview +
                        '/' +
                        row.id
                      }
                    >
                      {t('home.logs')}
                      <ChevronRight className="size-4" />
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
