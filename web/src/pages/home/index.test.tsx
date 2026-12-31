import { TooltipProvider } from '@/components/ui/tooltip';
import { listDataset } from '@/services/knowledge-service';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import Home from './index';

jest.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string) => key }),
}));
jest.mock('@/services/knowledge-service', () => ({ listDataset: jest.fn() }));
jest.mock('./recents', () => ({ Recents: () => <h2>home.recents</h2> }));
jest.mock('@/routes', () => jest.requireActual('@/routes-base'));

function renderHome() {
  return render(
    <MemoryRouter>
      <QueryClientProvider client={new QueryClient()}>
        <TooltipProvider>
          <Home />
        </TooltipProvider>
      </QueryClientProvider>
    </MemoryRouter>,
  );
}

const mockList = jest.mocked(listDataset);
function respond(rows: unknown[], total = rows.length) {
  mockList.mockResolvedValueOnce({
    data: { code: 0, data: rows, total },
  } as Awaited<ReturnType<typeof mockList>>);
}

it('shows only quick actions, recents and task activity and links directly to creation', async () => {
  respond([]);
  renderHome();
  expect(await screen.findByText('home.noActivity')).toBeInTheDocument();
  expect(screen.getAllByRole('heading').map((el) => el.textContent)).toEqual([
    'home.quickActions',
    'home.recents',
    'home.activity',
  ]);
  expect(
    screen.getAllByRole('link').map((el) => el.getAttribute('href')),
  ).toEqual([
    '/datasets?isCreate=true',
    '/chats?isCreate=true',
    '/agents?isCreate=true',
    '/files?isCreate=true',
  ]);
});

it('shows document counts and links to the correct logs across pages', async () => {
  const row = {
    id: 'x',
    name: 'Docs',
    running_count: 2,
    fail_count: 3,
    done_count: 4,
    unstart_count: 5,
    cancel_count: 0,
  };
  respond(
    [
      row,
      ...Array.from({ length: 99 }, (_, i) => ({
        ...row,
        id: String(i),
        name: 'KB ' + i,
      })),
    ],
    101,
  );
  respond([{ ...row, id: 'y', name: 'Reports' }], 101);
  renderHome();
  const list = await screen.findByRole('list', { name: 'home.activity' });
  const items = within(list).getAllByRole('listitem');
  expect(items).toHaveLength(101);
  expect(screen.queryByRole('table')).not.toBeInTheDocument();
  expect(screen.getByText('common.action')).toBeInTheDocument();
  expect(items[0]).toHaveTextContent('Docs');
  for (const label of [
    'home.processing 2',
    'home.failed 3',
    'home.done 4',
    'home.waiting 5',
    'home.stopped 0',
  ]) {
    expect(items[0]).toHaveTextContent(label);
  }
  expect(within(items[0]).getByRole('link')).toHaveAttribute(
    'href',
    '/dataset/logs/x',
  );
  expect(mockList).toHaveBeenLastCalledWith(
    expect.objectContaining({ page: 2, include_parsing_status: true }),
  );
  expect(within(items[100]).getByRole('link')).toHaveAttribute(
    'href',
    '/dataset/logs/y',
  );
});

it('allows retrying an unavailable activity list', async () => {
  mockList.mockRejectedValueOnce(new Error('offline'));
  respond([]);
  renderHome();
  expect(await screen.findByRole('alert')).toHaveTextContent(
    'home.activityError',
  );
  fireEvent.click(screen.getByRole('button', { name: 'home.refresh' }));
  expect(await screen.findByText('home.noActivity')).toBeInTheDocument();
});
