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

import { QueryPreservingNavigate } from '@/components/query-preserving-navigate';
import { TooltipProvider } from '@/components/ui/tooltip';
import NavGroupLayout from '@/layouts/nav-group-layout';
import { Routes as Paths } from '@/routes';
import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router';
import UserSettingTeam from './index';

jest.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string) => key }),
}));

jest.mock('@/hooks/use-user-setting-request', () => ({
  useFetchTenantInfo: () => ({ data: { tenant_id: 'mine' } }),
  useFetchUserInfo: () => ({ data: { id: 'me' } }),
  useListTenantUser: () => ({
    data: [
      {
        user_id: 'user',
        nickname: 'Alice',
        email: 'alice@example.org',
        role: 'normal',
      },
    ],
  }),
  useListTenant: () => ({
    data: [
      {
        tenant_id: 'other',
        nickname: 'Engineering',
        email: 'eng@example.org',
        status: '2',
      },
    ],
  }),
  useAddTenantUser: () => ({}),
  useDeleteTenantUser: () => ({}),
  useAgreeTenant: () => ({}),
}));

function renderTeam(path = '/team') {
  render(
    <MemoryRouter initialEntries={[path]}>
      <TooltipProvider>
        <Routes>
          <Route
            path="/user-setting/team"
            element={<QueryPreservingNavigate to={Paths.JoinedTeams} />}
          />
          <Route element={<NavGroupLayout />}>
            <Route
              path={`${Paths.JoinedTeams}?`}
              element={<UserSettingTeam />}
            />
          </Route>
        </Routes>
      </TooltipProvider>
    </MemoryRouter>,
  );
}

describe('Team tabs', () => {
  it('opens the member list with the invitation action', () => {
    renderTeam();
    expect(
      screen.getByRole('heading', { name: 'sidebar.team' }),
    ).toBeInTheDocument();
    expect(screen.getByText('setting.teamMembers')).toHaveAttribute(
      'data-state',
      'on',
    );
    expect(screen.getByRole('table')).toHaveTextContent('Alice');
    expect(screen.queryByText('Engineering')).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'setting.invite' }));
    expect(screen.getByRole('dialog')).toBeInTheDocument();
  });

  it('keeps searches separate when switching between lists', () => {
    renderTeam();
    const search = screen.getByRole('searchbox');
    fireEvent.change(search, { target: { value: 'missing' } });
    expect(screen.getByText('common.noData')).toBeInTheDocument();
    fireEvent.click(screen.getByText('setting.joinedTeams'));
    expect(screen.getByRole('searchbox')).toHaveValue('');
    expect(screen.getByRole('table')).toHaveTextContent('Engineering');
    expect(screen.queryByText('setting.invite')).not.toBeInTheDocument();
    fireEvent.change(screen.getByRole('searchbox'), {
      target: { value: 'eng' },
    });
    fireEvent.click(screen.getByText('setting.teamMembers'));
    expect(screen.getByRole('searchbox')).toHaveValue('missing');
    expect(screen.getByText('common.noData')).toBeInTheDocument();
    fireEvent.click(screen.getByText('setting.joinedTeams'));
    expect(screen.getByRole('searchbox')).toHaveValue('eng');
  });

  it.each(['/team/joined', '/user-setting/team'])(
    'opens pending invitations at %s',
    (path) => {
      renderTeam(path);
      expect(screen.getByText('setting.joinedTeams')).toHaveAttribute(
        'data-state',
        'on',
      );
      expect(screen.getByText('setting.agree')).toBeInTheDocument();
      expect(screen.getByText('setting.refuse')).toBeInTheDocument();
      expect(screen.queryByText('Alice')).not.toBeInTheDocument();
    },
  );
});
