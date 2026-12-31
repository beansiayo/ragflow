import { buttonVariants } from '@/components/ui/button';
import { IS_DESKTOP_BUILD } from '@/constants/build-target';
import { useCanCreateChat } from '@/ee/pages/next-chats/chat-session-access';
import { cn } from '@/lib/utils';
import { Routes } from '@/routes';
import { BookOpen, Bot, MessageSquare, Upload } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';

export function QuickActions() {
  const { t } = useTranslation();
  const canCreateChat = useCanCreateChat();
  const actions = [
    { route: Routes.Datasets, label: t('home.newDataset'), icon: BookOpen },
    {
      route: Routes.Chats,
      label: t('home.newChat'),
      icon: MessageSquare,
      hidden: !canCreateChat,
    },
    {
      route: Routes.Agents,
      label: t('home.newAgent'),
      icon: Bot,
      hidden: IS_DESKTOP_BUILD,
    },
    {
      route: Routes.Files,
      label: t('home.upload'),
      icon: Upload,
      hidden: IS_DESKTOP_BUILD,
    },
  ];
  return (
    <section aria-labelledby="quick-actions" className="shrink-0">
      <h1
        id="quick-actions"
        className="mb-5 text-xl font-semibold [@media(max-height:700px)]:mb-2 [@media(max-height:480px)]:sr-only"
      >
        {t('home.quickActions')}
      </h1>
      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4 xl:gap-5 [@media(max-height:600px)]:flex [@media(max-height:600px)]:overflow-x-auto">
        {actions
          .filter((action) => !action.hidden)
          .map(({ route, label, icon: Icon }) => (
            <Link
              key={route}
              to={route + '?isCreate=true'}
              className={cn(
                buttonVariants({ variant: 'outline' }),
                'h-auto min-w-0 justify-start gap-2 whitespace-normal rounded-xl border border-border-button bg-bg-base px-2 py-3 text-sm xl:min-h-20 xl:gap-4 xl:px-5 xl:py-4 xl:text-base [@media(max-height:600px)]:min-h-0 [@media(max-height:600px)]:min-w-fit [@media(max-height:600px)]:flex-1 [@media(max-height:600px)]:py-1 font-medium text-text-primary shadow-sm hover:border-team-member hover:bg-bg-accent focus-visible:border-team-member',
              )}
            >
              <span className="flex size-9 shrink-0 max-sm:hidden items-center justify-center rounded-xl bg-bg-member text-[color:var(--graph-node-1)] dark:text-team-member">
                <Icon className="size-5" />
              </span>
              {label}
            </Link>
          ))}
      </div>
    </section>
  );
}
