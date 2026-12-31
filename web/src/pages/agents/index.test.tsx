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

import { render, screen, fireEvent } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter, useLocation } from 'react-router';
import { TooltipProvider } from '@/components/ui/tooltip';
import { AgentCategory } from '@/constants/agent';
import { AgentListItemType } from '@/interfaces/database/agent';
import Agents from './index';

// Fully isolate the agents list from the request/router/modal layers.
// The two list/builtin hooks are controlled per-test; every other hook the
// rendered subtree touches (AgentCard's dropdown/tag-editor, etc.) is stubbed
// to return an empty object so render never calls into real request code.
jest.mock(
  '@/hooks/use-agent-request',
  () =>
    new Proxy(
      {
        useFetchAgentListByPage: jest.fn(),
        useFetchBuiltinPipelines: jest.fn(),
      },
      {
        get: (target, prop: string) =>
          prop in target
            ? (target as Record<string, unknown>)[prop]
            : jest.fn(() => ({})),
      },
    ),
);
jest.mock('@/hooks/use-compilation-template-group-request', () => ({
  useDeleteCompilationTemplateGroup: () => ({ deleteGroup: jest.fn() }),
  useCreateCompilationTemplateGroup: () => ({
    createGroup: jest.fn(),
    loading: false,
  }),
}));
jest.mock('@/hooks/logic-hooks', () => ({
  useGoToPreviousPageOnEmpty: jest.fn(),
}));
const mockNavigateToAgentTemplates = jest.fn();
const mockNavigateToCompilationEditor = jest.fn();
jest.mock('@/hooks/logic-hooks/navigate-hooks', () => ({
  useNavigatePage: () => ({
    navigateToAgent: jest.fn(),
    navigateToAgentTemplates: mockNavigateToAgentTemplates,
    navigateToCompilationEditor: mockNavigateToCompilationEditor,
    navigateToBuiltinPipeline: jest.fn(() => jest.fn()),
  }),
}));
jest.mock('@/layouts/components/app-sidebar/use-sidebar-collapse', () => ({
  useSidebarCollapse: () => ({ setCollapsed: jest.fn() }),
}));
// The global routes mock supplies path constants without loading the data
// router, which needs the `Request` global jsdom lacks.
jest.mock('@/pages/agents/hooks/use-create-agent', () => ({
  useCreateAgentOrPipeline: () => ({
    creatingVisible: false,
    hideCreatingModal: jest.fn(),
    showCreatingModal: jest.fn(),
    loading: false,
    handleCreateAgentOrPipeline: jest.fn(),
  }),
}));
jest.mock('@/pages/agents/hooks/use-select-filters', () => ({
  useSelectFilters: jest.fn(() => []),
}));
const mockHandleImportJson = jest.fn();
jest.mock('@/pages/agents/use-import-json', () => ({
  useHandleImportJsonFile: jest.fn(() => ({
    handleImportJson: mockHandleImportJson,
    fileUploadVisible: false,
    onFileUploadOk: jest.fn(),
    hideFileUploadModal: jest.fn(),
  })),
}));
jest.mock('@/pages/agents/use-rename-agent', () => ({
  useRenameAgent: () => ({
    agentRenameLoading: false,
    initialAgentName: '',
    onAgentRenameOk: jest.fn(),
    agentRenameVisible: false,
    hideAgentRenameModal: jest.fn(),
    showAgentRenameModal: jest.fn(),
  }),
}));

// eslint-disable-next-line @typescript-eslint/no-var-requires
const agentRequest = jest.requireMock('@/hooks/use-agent-request');
// eslint-disable-next-line @typescript-eslint/no-var-requires
const importJson = jest.requireMock('@/pages/agents/use-import-json');

const catalog = [
  {
    id: 'general',
    title: 'General',
    description: 'Default',
    filename: 'a.json',
  },
  { id: 'book', title: 'Book', description: 'Long doc', filename: 'b.json' },
];

function LocationProbe() {
  return <output data-testid="location-search">{useLocation().search}</output>;
}

function renderAgents(initialEntry = '/agents') {
  return render(
    <MemoryRouter initialEntries={[initialEntry]}>
      <QueryClientProvider client={new QueryClient()}>
        <TooltipProvider>
          <Agents />
          <LocationProbe />
        </TooltipProvider>
      </QueryClientProvider>
    </MemoryRouter>,
  );
}

const defaultListPage = {
  data: [] as Array<Record<string, unknown>>,
  loading: false,
  pagination: { current: 1, pageSize: 10, total: 0 },
  setPagination: jest.fn(),
  searchString: '',
  setSearchString: jest.fn(),
  handleInputChange: jest.fn(),
  filterValue: undefined as Record<string, unknown> | undefined,
  setFilterValue: jest.fn(),
  handleFilterSubmit: jest.fn(),
  checkValue: jest.fn(),
  debouncedSearchString: '',
};

function setListPage(overrides: Partial<typeof defaultListPage> = {}) {
  agentRequest.useFetchAgentListByPage.mockReturnValue({
    ...defaultListPage,
    ...overrides,
  });
}

function setBuiltin(canvas = catalog, loading = false) {
  agentRequest.useFetchBuiltinPipelines.mockReturnValue({
    data: { canvas, total: canvas.length },
    loading,
  });
}

beforeEach(() => {
  jest.clearAllMocks();
  setBuiltin();
  setListPage();
});

describe('Agents tabs', () => {
  it.each([
    '/agents',
    '/agents?canvas_category=agent_canvas',
    '/agents?canvas_category=bogus',
  ])('shows agents under Application at %s', (path) => {
    renderAgents(path);
    expect(
      screen.getByRole('heading', { name: 'Application' }),
    ).toBeInTheDocument();
    expect(screen.getByText('Agent')).toHaveAttribute('data-state', 'on');
    expect(screen.getByText('Chat')).toBeInTheDocument();
    expect(screen.getByText('Search')).toBeInTheDocument();
    expect(screen.queryByText('Pipeline')).not.toBeInTheDocument();
    expect(screen.queryByText('Compilation')).not.toBeInTheDocument();
    expect(agentRequest.useFetchAgentListByPage).toHaveBeenCalledWith(
      AgentCategory.AgentCanvas,
    );
  });

  it('renders only Compilation and Pipeline below Studio and beside the toolbar', () => {
    renderAgents('/agents?canvas_category=compilation_template_group');
    const heading = screen.getByRole('heading', { name: 'Studio' });
    const pipelineTab = screen.getByText('Pipeline');
    const compilationTab = screen.getByText('Compilation');
    const toolbar = screen.getByRole('toolbar');
    expect(screen.queryByText('Workflow')).not.toBeInTheDocument();
    expect(screen.queryByText('Agent')).not.toBeInTheDocument();
    expect(heading.compareDocumentPosition(compilationTab)).toBe(
      Node.DOCUMENT_POSITION_FOLLOWING,
    );
    expect(compilationTab.compareDocumentPosition(pipelineTab)).toBe(
      Node.DOCUMENT_POSITION_FOLLOWING,
    );
    expect(pipelineTab.closest('h1')?.parentElement).toBe(
      toolbar.parentElement,
    );
    expect(compilationTab.querySelector('svg')).toHaveClass('lucide-shapes');
    expect(pipelineTab.querySelector('svg')).toHaveClass('lucide-route');
  });

  it('switches the tab through the URL and resets the page', () => {
    renderAgents('/agents?canvas_category=compilation_template_group&page=3');
    fireEvent.click(screen.getByText('Pipeline'));

    const currentSearch = screen.getByTestId('location-search').textContent;
    expect(currentSearch).toContain(
      `canvas_category=${AgentCategory.DataflowCanvas}`,
    );
    expect(currentSearch).toContain('page=1');
    expect(agentRequest.useFetchAgentListByPage.mock.calls.at(-1)?.[0]).toBe(
      AgentCategory.DataflowCanvas,
    );
  });
});

describe('Agents create actions per tab', () => {
  // The + dropdown and the non-search empty state render the same action
  // list; the empty state exposes them as plain buttons, which jsdom can
  // click reliably (radix dropdowns require pointer-capture polyfills).
  it('shows all three actions on the Agent tab', () => {
    setListPage({ data: [], debouncedSearchString: '' });
    renderAgents();
    expect(screen.getByText('Create from blank')).toBeInTheDocument();
    expect(screen.getByText('Create from template')).toBeInTheDocument();
    expect(screen.getByText('Import JSON file')).toBeInTheDocument();
    expect(screen.getByTestId('create-agent')).toBeInTheDocument();
  });

  it('shows blank creation and import on the Pipeline tab', () => {
    setListPage({ data: [], debouncedSearchString: '' });
    // An empty built-in catalog keeps the Pipeline tab on the empty card.
    setBuiltin([]);
    renderAgents(`/agents?canvas_category=${AgentCategory.DataflowCanvas}`);
    expect(screen.getByText('Create from blank')).toBeInTheDocument();
    expect(screen.queryByText('Create from template')).not.toBeInTheDocument();
    expect(screen.getByText('Import JSON file')).toBeInTheDocument();
  });

  it('shows the empty card on the Compilation tab when the caller owns no operator', () => {
    setListPage({ data: [], debouncedSearchString: '' });
    renderAgents(
      `/agents?canvas_category=${AgentListItemType.CompilationTemplateGroup}`,
    );
    // The Compiler tab lists the caller's own compilation template groups only:
    // the memory compilers behind the memory pipelines are not operators here.
    expect(screen.getByTestId('agents-empty-create')).toBeInTheDocument();
  });

  it('navigates straight to the compilation editor from the + button (no dropdown)', () => {
    renderAgents(
      `/agents?canvas_category=${AgentListItemType.CompilationTemplateGroup}`,
    );
    fireEvent.click(screen.getByTestId('create-agent'));
    expect(mockNavigateToCompilationEditor).toHaveBeenCalledWith();
    expect(screen.queryByTestId('agent-create-menu')).toBeNull();
  });

  it('opens workflow templates from the Agent tab', () => {
    setListPage({ data: [], debouncedSearchString: '' });
    renderAgents();
    fireEvent.click(screen.getByText('Create from template'));
    expect(mockNavigateToAgentTemplates).toHaveBeenCalledWith(
      AgentCategory.AgentCanvas,
    );
  });

  it('scopes JSON import to the active tab category', () => {
    renderAgents(`/agents?canvas_category=${AgentCategory.DataflowCanvas}`);
    expect(importJson.useHandleImportJsonFile).toHaveBeenCalledWith(
      AgentCategory.DataflowCanvas,
    );
  });

  it('scopes the filter popover data to the active tab category', () => {
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    const selectFilters = jest.requireMock(
      '@/pages/agents/hooks/use-select-filters',
    );
    renderAgents(`/agents?canvas_category=${AgentCategory.DataflowCanvas}`);
    expect(selectFilters.useSelectFilters).toHaveBeenCalledWith(
      AgentCategory.DataflowCanvas,
    );
  });
});

describe('Agents empty-state (built-in pipeline regression)', () => {
  it('shows the search-empty card on a zero-match search in the Pipeline tab', () => {
    // The bug: builtinVisible (category eligibility) kept the empty
    // CardContainer mounted instead of the search-empty card.
    setListPage({
      data: [],
      debouncedSearchString: 'zzz-no-match',
    });
    renderAgents(`/agents?canvas_category=${AgentCategory.DataflowCanvas}`);

    expect(screen.getByTestId('agents-search-empty')).toBeInTheDocument();
    expect(
      screen.queryByTestId('builtin-pipeline-section'),
    ).not.toBeInTheDocument();
  });

  it('keeps the built-in section when the search matches a built-in pipeline', () => {
    setListPage({
      data: [],
      debouncedSearchString: 'general',
    });
    renderAgents(`/agents?canvas_category=${AgentCategory.DataflowCanvas}`);

    expect(screen.getByTestId('builtin-pipeline-section')).toBeInTheDocument();
    expect(screen.queryByTestId('agents-search-empty')).not.toBeInTheDocument();
  });

  it('shows the non-search empty card with the tab-scoped actions', () => {
    setListPage({ data: [], debouncedSearchString: '' });
    renderAgents();

    expect(screen.queryByTestId('agents-search-empty')).not.toBeInTheDocument();
    // Workflow tab: the empty card exposes all three create actions.
    expect(screen.getByTestId('agents-empty-create')).toBeInTheDocument();
    expect(screen.getByText('Create from template')).toBeInTheDocument();
    expect(screen.getByText('Import JSON file')).toBeInTheDocument();
  });

  it('shows the search-empty card on a zero-match search in the Compilation tab', () => {
    setListPage({ data: [], debouncedSearchString: 'zzz-no-match' });
    renderAgents(
      `/agents?canvas_category=${AgentListItemType.CompilationTemplateGroup}`,
    );

    expect(screen.getByTestId('agents-search-empty')).toBeInTheDocument();
    expect(
      screen.queryByTestId('builtin-pipeline-section'),
    ).not.toBeInTheDocument();
  });

  it('shows the search-empty card in the Workflow tab (built-ins not eligible)', () => {
    setListPage({
      data: [],
      debouncedSearchString: 'zzz-no-match',
    });
    renderAgents();

    expect(screen.getByTestId('agents-search-empty')).toBeInTheDocument();
    expect(
      screen.queryByTestId('builtin-pipeline-section'),
    ).not.toBeInTheDocument();
  });

  it('renders nothing while the user list is loading', () => {
    setListPage({ data: [], loading: true });
    renderAgents();

    expect(screen.queryByTestId('agents-search-empty')).not.toBeInTheDocument();
    expect(screen.queryByTestId('agents-empty-create')).not.toBeInTheDocument();
  });

  it('renders the content branch with user items (and footer) without an empty card', () => {
    setListPage({
      data: [
        {
          id: 'user-1',
          title: 'My Agent',
          canvas_category: AgentCategory.AgentCanvas,
          type: 'agent',
        },
      ],
      debouncedSearchString: '',
    });
    renderAgents();

    // No empty state is shown when there is at least one user item.
    expect(screen.queryByTestId('agents-search-empty')).not.toBeInTheDocument();
    expect(screen.queryByTestId('agents-empty-create')).not.toBeInTheDocument();
    // The user card itself is rendered.
    expect(screen.getByText('My Agent')).toBeInTheDocument();
  });
});
