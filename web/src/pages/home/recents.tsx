/*
 *  Copyright 2026 The InfiniFlow Authors. All Rights Reserved.
 *
 *  Licensed under the Apache License, Version 2.0 (the "License");
 *  you may not use this file except in compliance with the License.
 *  You may obtain a copy of the License at
 *
 *      http://www.apache.org/licenses/LICENSE-2.0
 *
 *  Unless required by applicable law or agreed to in writing, software
 *  distributed under the License is distributed on an "AS IS" BASIS,
 *  WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 *  See the License for the specific language governing permissions and
 *  limitations under the License.
 */

import { HomeCard } from '@/components/home-card';
import { Skeleton } from '@/components/ui/skeleton';
import { AgentCategory } from '@/constants/agent';
import { IS_DESKTOP_BUILD } from '@/constants/build-target';
import { useNavigatePage } from '@/hooks/logic-hooks/navigate-hooks';
import { useFetchRecentApps } from '@/hooks/use-recent-app-request';
import { IRecentApp, RecentAppType } from '@/interfaces/database/recent-app';
import { formatDate } from '@/utils/date';
import { useEventListener } from 'ahooks';
import { useCallback, useMemo, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { useScrollIndicator } from './use-scroll-indicator';

interface RecentCardProps {
  recent: IRecentApp;
  onOpen: (recent: IRecentApp) => void;
}

function RecentCard({ recent, onOpen }: RecentCardProps) {
  const { t } = useTranslation();
  const updatedAt = formatDate(recent.update_time);
  const labels = {
    [RecentAppType.Dataset]: t('header.dataset'),
    [RecentAppType.Memory]: t('header.memories'),
    [RecentAppType.Agent]: t('header.flow'),
    [RecentAppType.Chat]: t('header.chat'),
    [RecentAppType.Search]: t('header.search'),
  };
  const handleOpen = useCallback(() => {
    onOpen(recent);
  }, [onOpen, recent]);

  return (
    <HomeCard
      testId={`recent-card-${recent.id}`}
      data={{
        name: recent.name ?? '',
        description: recent.description,
        avatar: recent.avatar,
      }}
      className="gap-3 [@media(max-height:600px)]:py-1 rounded-xl border border-border-button bg-bg-base p-4 shadow-sm hover:border-team-member hover:bg-bg-accent hover:shadow-sm [&_[role=presentation]]:!bg-none [&_[role=presentation]]:bg-bg-member [&_[role=presentation]]:text-[color:var(--graph-node-1)] dark:[&_[role=presentation]]:text-team-member"
      contentClassName="w-full"
      extra={
        <time
          dateTime={updatedAt.replace(' ', 'T')}
          className="text-sm tabular-nums text-text-secondary [@media(max-height:600px)]:text-xs"
        >
          {updatedAt}
        </time>
      }
      onClick={handleOpen}
      moreDropdown={
        <span className="rounded-md bg-bg-list px-2 py-1 text-xs text-text-secondary">
          {labels[recent.type]}
        </span>
      }
    />
  );
}

const RecentRail =
  'grid grid-flow-col auto-cols-[min(100%,max(15rem,calc((100%-3.75rem)/4)))] gap-5 overflow-x-auto overflow-y-hidden overscroll-x-contain py-0.5';
const SkeletonCardCount = 3;

export function Recents() {
  const rail = useRef<HTMLDivElement>(null);
  const indicator = useScrollIndicator();
  useEventListener(
    'wheel',
    (event: WheelEvent) => {
      const node = rail.current;
      if (
        !node ||
        event.ctrlKey ||
        event.shiftKey ||
        event.deltaX ||
        !event.deltaY ||
        node.scrollWidth <= node.clientWidth
      )
        return;
      event.preventDefault();
      const unit =
        event.deltaMode === 1
          ? 16
          : event.deltaMode === 2
            ? node.clientWidth
            : 1;
      node.scrollLeft += event.deltaY * unit;
    },
    { target: rail, passive: false },
  );
  const { t } = useTranslation();
  const {
    navigateToAgent,
    navigateToChat,
    navigateToDataset,
    navigateToMemory,
    navigateToSearch,
  } = useNavigatePage();
  const { recentApps: allRecentApps, isLoading } = useFetchRecentApps();
  const recentApps = useMemo(
    () =>
      IS_DESKTOP_BUILD
        ? allRecentApps?.filter((app) => app.type !== RecentAppType.Agent)
        : allRecentApps,
    [allRecentApps],
  );

  const handleOpen = useCallback(
    (recent: IRecentApp) => {
      switch (recent.type) {
        case RecentAppType.Dataset:
          navigateToDataset(recent.id)();
          break;
        case RecentAppType.Memory:
          navigateToMemory(recent.id)();
          break;
        case RecentAppType.Chat:
          navigateToChat(recent.id)();
          break;
        case RecentAppType.Search:
          navigateToSearch(recent.id)();
          break;
        case RecentAppType.Agent:
          navigateToAgent(recent.id, AgentCategory.AgentCanvas)();
          break;
      }
    },
    [
      navigateToAgent,
      navigateToChat,
      navigateToDataset,
      navigateToMemory,
      navigateToSearch,
    ],
  );

  return (
    <section aria-labelledby="home-recents-title" className="min-w-0 shrink-0">
      <header className="shrink-0">
        <h2
          id="home-recents-title"
          className="mb-5 text-xl font-semibold [@media(max-height:700px)]:mb-2"
        >
          {t('home.recents')}
        </h2>
      </header>

      {isLoading && (
        <div className={RecentRail}>
          {Array.from({ length: SkeletonCardCount }, (_, index) => (
            <Skeleton key={index} className="h-24 rounded-xl" />
          ))}
        </div>
      )}

      {!isLoading && (recentApps?.length ?? 0) > 0 && (
        <div ref={rail} className={RecentRail} {...indicator}>
          {recentApps?.map((recent) => (
            <RecentCard key={recent.id} recent={recent} onOpen={handleOpen} />
          ))}
        </div>
      )}

      {!isLoading && (recentApps?.length ?? 0) === 0 && (
        <p className="text-sm text-text-secondary">{t('home.noRecents')}</p>
      )}
    </section>
  );
}
