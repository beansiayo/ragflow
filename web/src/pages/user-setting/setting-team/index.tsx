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

import { Button } from '@/components/ui/button';
import { useActiveNavigation } from '@/layouts/components/app-sidebar/navigation';
import { NavGroupListFilterBar } from '@/layouts/components/nav-group-list-filter-bar';
import { Routes } from '@/routes';
import { UserPlus } from 'lucide-react';
import { type ChangeEvent, useState } from 'react';
import { useTranslation } from 'react-i18next';
import AddingUserModal from './add-user-modal';
import { useAddUser } from './hooks';
import TenantTable from './tenant-table';
import UserTable from './user-table';

export default function UserSettingTeam() {
  const { t } = useTranslation();
  const { pageTab } = useActiveNavigation();
  const isJoined = pageTab?.activePath === Routes.JoinedTeams;
  const [memberSearch, setMemberSearch] = useState('');
  const [teamSearch, setTeamSearch] = useState('');
  const {
    addingTenantModalVisible,
    hideAddingTenantModal,
    showAddingTenantModal,
    handleAddUserOk,
  } = useAddUser();

  function handleSearchChange(event: ChangeEvent<HTMLInputElement>) {
    const setSearch = isJoined ? setTeamSearch : setMemberSearch;
    setSearch(event.target.value);
  }

  return (
    <article className="flex size-full min-w-0 flex-col">
      <header className="mb-5 min-w-0 shrink-0 px-5 pt-5">
        <NavGroupListFilterBar
          searchString={isJoined ? teamSearch : memberSearch}
          onSearchChange={handleSearchChange}
        >
          {!isJoined && (
            <Button onClick={showAddingTenantModal}>
              <UserPlus className="size-4" />
              {t('setting.invite')}
            </Button>
          )}
        </NavGroupListFilterBar>
      </header>

      <div className="min-h-0 flex-1 overflow-auto px-5 pb-5">
        {isJoined ? (
          <TenantTable searchTerm={teamSearch} />
        ) : (
          <UserTable searchUser={memberSearch} />
        )}
      </div>

      {addingTenantModalVisible && (
        <AddingUserModal
          visible
          hideModal={hideAddingTenantModal}
          onOk={handleAddUserOk}
        />
      )}
    </article>
  );
}
