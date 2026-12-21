<script lang="ts" setup>
import type {
  OnActionClickParams,
  VxeTableGridOptions,
} from '#/adapter/vxe-table';

import { Page } from '@vben/common-ui';
import { X } from '@vben/icons';

import { useVbenVxeGrid } from '#/adapter/vxe-table';

import { useColumns, useGridFormSchema } from './data';

const [Grid, gridApi] = useVbenVxeGrid<SysApi.SysLog>({
  formOptions: {
    schema: useGridFormSchema(),
    submitOnChange: true,
  },
  gridOptions: {
    columns: useColumns(onActionClick),
    height: 'auto',
    keepSource: true,
    proxyConfig: {
      ajax: {
        query: async ({ page }, formValues) => {
          return await SysLogApi.getLogPage({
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
    toolbarConfig: {
      custom: true,
      export: false,
      refresh: true,
      search: true,
      zoom: true,
    },
  } as VxeTableGridOptions<SysApi.SysLog>,
  gridEvents: {
    checkboxChange: (_params: any) => {
      checkedRecords.value = gridApi.grid.getCheckboxRecords();
    },
    checkboxAll: (_params: any) => {
      checkedRecords.value = gridApi.grid.getCheckboxRecords();
    },
  },
});

const checkedRecords = ref<SysApi.SysLog[]>([]);

function onActionClick(e: OnActionClickParams<SysApi.SysLog>) {
  switch (e.code) {
    case 'delete': {
      onDelete(e.row);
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

function onDelete(row: SysApi.SysLog) {
  const hideLoading = ElLoading.service({
    text: $t('ui.actionMessage.deleting', [row.name]),
  });
  SysLogApi.deleteLog(row.id)
    .then(() => {
      ElMessage.success($t('ui.actionMessage.deleteSuccess', [row.name]));
      onRefresh();
    })
    .finally(() => {
      hideLoading.close();
    });
}

async function onBatchDelete() {
  const selectedRows = unref(checkedRecords);
  confirm(
    $t('ui.actionMessage.batchDeleteConfirm', [
      selectedRows.length,
      $t('system.log.btnName'),
    ]),
    $t('ui.actionTitle.batchDelete', [
      selectedRows.length,
      $t('system.log.btnName'),
    ]),
  ).then(async () => {
    const hideLoading = ElLoading.service({
      text: $t('ui.actionMessage.batchDeleting', [
        selectedRows.length,
        $t('system.log.btnName'),
      ]),
    });
    SysLogApi.batchDeleteLog({ ids: selectedRows.map((row) => row.id) })
      .then(() => {
        ElMessage.success(
          $t('ui.actionMessage.batchDeleteSuccess', [
            selectedRows.length,
            $t('system.log.btnName'),
          ]),
        );
        onRefresh();
      })
      .finally(() => {
        hideLoading.close();
      });
  });
}

function onRefresh() {
  gridApi.query();
}
</script>
<template>
  <Page auto-content-height>
    <Grid :table-title="$t('system.log.list')">
      <template #toolbar-tools>
        <ElButton
          type="primary"
          @click="onBatchDelete"
          v-if="checkedRecords.length > 0"
        >
          <X class="size-5" />
          {{
            $t('ui.actionTitle.batchDelete', [
              checkedRecords.length,
              $t('system.log.btnName'),
            ])
          }}
        </ElButton>
      </template>
    </Grid>
  </Page>
</template>
