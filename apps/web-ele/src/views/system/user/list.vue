<script lang="ts" setup>
import type {
  OnActionClickParams,
  VxeTableGridOptions,
} from '#/adapter/vxe-table';

import { Page, Tippy, useVbenDrawer } from '@vben/common-ui';
import { Plus } from '@vben/icons';

import { useVbenVxeGrid } from '#/adapter/vxe-table';

import { useColumns, useGridFormSchema } from './data';
import Form from './modules/form.vue';

const [FormDrawer, formDrawerApi] = useVbenDrawer({
  connectedComponent: Form,
  destroyOnClose: true,
});

const [Grid, gridApi] = useVbenVxeGrid({
  formOptions: {
    fieldMappingTime: [['createTime', ['startTime', 'endTime']]],
    schema: useGridFormSchema(),
    submitOnChange: true,
  },
  gridOptions: {
    columns: useColumns(onActionClick, onStatusChange),
    height: 'auto',
    keepSource: true,
    proxyConfig: {
      ajax: {
        query: async ({ page }, formValues) => {
          return await SysUserApi.getUserPage({
            page: page.currentPage,
            size: page.pageSize,
            ...formValues,
          });
        },
      },
    },
    rowConfig: {
      keyField: 'id',
      isHover: true,
    },
    showOverflow: false,
    toolbarConfig: {
      custom: true,
      export: false,
      refresh: true,
      search: true,
      zoom: true,
    },
  } as VxeTableGridOptions<SysApi.SysUser>,
});

function onActionClick(e: OnActionClickParams<SysApi.SysUser>) {
  switch (e.code) {
    case 'delete': {
      onDelete(e.row);
      break;
    }
    case 'edit': {
      onEdit(e.row);
      break;
    }
  }
}

/**
 * 将Antd的Modal.confirm封装为promise，方便在异步函数中调用。
 * @param content 提示内容
 * @param title 提示标题
 */
function confirm(content: string, title: string) {
  return new Promise((reslove, reject) => {
    ElMessageBox.confirm(content, title)
      .then(() => {
        reslove(true);
      })
      .catch((error: unknown) => {
        reject(error);
      });
  });
}

/**
 * 状态开关即将改变
 * @param newStatus 期望改变的状态值
 * @param row 行数据
 * @returns 返回false则中止改变，返回其他值（undefined、true）则允许改变
 */
async function onStatusChange(
  newStatus: CommonApi.Status,
  row: SysApi.SysUser,
) {
  const status: Record<CommonApi.Status, string> = {
    [Status[0]]: $t('common.enabled'),
    [Status[1]]: $t('common.disabled'),
  };
  try {
    await confirm(
      `你要将${row.username}的状态切换为 【${status[newStatus]}】 吗？`,
      `切换状态`,
    );
    await SysUserApi.updateUser(row.id, { status: newStatus });
    return true;
  } catch {
    return false;
  }
}

function onEdit(row: SysApi.SysUser) {
  formDrawerApi.setData(row).open();
}

function onDelete(row: SysApi.SysUser) {
  const hideLoading = ElLoading.service({
    text: $t('ui.actionMessage.deleting', [row.username]),
  });
  SysUserApi.deleteUser(row.id)
    .then(() => {
      ElMessage.success($t('ui.actionMessage.deleteSuccess', [row.username]));
      onRefresh();
    })
    .finally(() => {
      hideLoading.close();
    });
}

function onRefresh() {
  gridApi.query();
}

function onCreate() {
  formDrawerApi.setData({}).open();
}
</script>
<template>
  <Page auto-content-height>
    <FormDrawer @success="onRefresh" />
    <Grid>
      <template #table-title>
        <span class="pr-1 text-[1rem]">{{ $t('system.user.list') }}</span>
      </template>
      <template #permissions="{ row }">
        <template v-if="row?.permissions?.length">
          <Tippy :delay="[0, 200]" trigger="click">
            <ElButton type="primary" plain size="small">查看权限</ElButton>
            <template #content>
              <div class="flex flex-wrap gap-1.5">
                <div
                  class="flex"
                  v-for="permission in row.permissions"
                  :key="permission"
                >
                  <ElTag type="primary" hit effect="plain">
                    {{ permission }}
                  </ElTag>
                </div>
              </div>
            </template>
          </Tippy>
        </template>
        <template v-else>
          <ElTag type="info">{{ $t('common.noData') }}</ElTag>
        </template>
      </template>
      <template #toolbar-tools>
        <ElButton
          type="primary"
          v-access:code="{
            value: 'system:user:create',
            behavior: 'disabled',
            tip: $t('base.noAccess'),
          }"
          @click="onCreate"
        >
          <Plus class="size-5" />
          {{ $t('ui.actionTitle.create', [$t('system.user.name')]) }}
        </ElButton>
      </template>
    </Grid>
  </Page>
</template>
