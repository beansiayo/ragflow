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

import { PageFrame } from '@/components/page-frame';
import { QuickActions } from './quick-actions';
import { Recents } from './recents';
import { TaskActivity } from './task-activity';

const Home = () => {
  return (
    <div className="h-full pt-2.5">
      <PageFrame className="overflow-hidden rounded-xl border border-border-default p-5 md:p-8 [@media(max-height:700px)]:p-4 [@media(max-height:480px)]:p-2">
        <article className="flex min-h-0 w-full flex-1 flex-col gap-[clamp(1rem,5vh,3rem)] [@media(max-height:480px)]:gap-2">
          <QuickActions />
          <Recents />
          <TaskActivity />
        </article>
      </PageFrame>
    </div>
  );
};

export default Home;
