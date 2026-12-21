<script lang="ts" setup>
import type { Recordable } from '@vben/types';

import { Tree, useVbenDrawer } from '@vben/common-ui';
import { IconifyIcon } from '@vben/icons';

import { useVbenForm } from '#/adapter/form';
import { $t } from '#/locales';

import { useFormSchema } from '../data';

const emits = defineEmits(['success']);

const formData = ref<SysApi.SysRole>();

const [Form, formApi] = useVbenForm({
  schema: useFormSchema(),
  showDefaultActions: false,
});

const permissions = ref<SysApi.SysMenu[]>([]);
const loadingPermissions = ref(false);

const reportAuthData = ref<any[]>([]);
const loadingReportAuth = ref(false);

const h5Work = [
  {
    id: 'evaporator-fins',
    label: '蒸发器翅片',
    dataList: [
      {
        id: 'evaporator-fins-detect',
        label: '翅片检测',
        code: 'evaporator_fins',
      },
    ],
  },
  {
    id: 'condenser',
    label: '冷凝器',
    dataList: [
      { id: 'condenser-clean-box', label: '清洗装框', code: 'clean_box' },
      { id: 'condenser-clean-report', label: '碳氢清洗', code: 'clean_report' },
      { id: 'condenser-braze', label: '冷凝器钎焊', code: 'braze_cold' },
    ],
  },
  {
    id: 'evaporator',
    label: '蒸发器',
    dataList: [
      { id: 'evaporator-clean-box', label: '清洗装框', code: 'clean_box' },
      {
        id: 'evaporator-clean-report',
        label: '碳氢清洗',
        code: 'clean_report',
      },
      { id: 'evaporator-align', label: '冷板装配', code: 'align' },
      { id: 'evaporator-braze', label: '蒸发器钎焊', code: 'braze' },
      { id: 'evaporator-validity', label: '冷板时效', code: 'validity' },
    ],
  },
  {
    id: 'flat-base',
    label: '平基板机加',
    dataList: [
      { id: 'flat-base-testing', label: '零件检测', code: 'purch' },
      { id: 'flat-base-ncr-in', label: '零件入库', code: 'ncr_in' },
      { id: 'flat-base-part-box', label: '零件装框', code: 'part_box' },
    ],
  },
  {
    id: 'purchased',
    label: '采购件',
    dataList: [
      { id: 'purchased-in', label: '零件入库', code: 'purch_in' },
      { id: 'purchased-test', label: '采购件检验', code: 'purch_test' },
      { id: 'purchased-part-box', label: '零件装框', code: 'part_box' },
    ],
  },
];

const id = ref();
const [Drawer, drawerApi] = useVbenDrawer({
  async onConfirm() {
    const { valid } = await formApi.validate();
    if (!valid) return;
    const values = await formApi.getValues();
    drawerApi.lock();
    (id.value
      ? SysRoleApi.updateRole(id.value, values)
      : SysRoleApi.createRole(values)
    )
      .then(() => {
        emits('success');
        drawerApi.close();
      })
      .catch(() => {
        drawerApi.unlock();
      });
  },

  async onOpenChange(isOpen) {
    if (isOpen) {
      const data = drawerApi.getData<SysApi.SysRole>();
      formApi.resetForm();

      if (data) {
        formData.value = data;
        id.value = data.id;
      } else {
        id.value = undefined;
      }

      if (permissions.value.length === 0) {
        await loadPermissions();
      }
      if (reportAuthData.value.length === 0) {
        await loadReportAuthData();
      }
      // Wait for Vue to flush DOM updates (form fields mounted)
      await nextTick();
      if (data) {
        formApi.setValues(data);
      }
      if (data.id) {
        formApi.updateSchema([
          {
            fieldName: 'code',
            componentProps: { disabled: !!data },
          },
        ]);
      }
    }
  },
});

async function loadPermissions() {
  loadingPermissions.value = true;
  try {
    const res = await SysMenuApi.getMenuList();
    permissions.value = res as unknown as SysApi.SysMenu[];
  } finally {
    loadingPermissions.value = false;
  }
}

async function loadReportAuthData() {
  loadingReportAuth.value = true;
  try {
    // const res = await SysDictApi.dictLists('my_work_h5,report_2');
    // reportAuthData.value = res as any[];
    reportAuthData.value = h5Work;
  } finally {
    loadingReportAuth.value = false;
  }
}

const getDrawerTitle = computed(() => {
  return formData.value?.id
    ? $t('common.edit', $t('system.role.name'))
    : $t('common.create', $t('system.role.name'));
});

function getNodeClass(node: Recordable<any>) {
  const classes: string[] = [];
  if (node.value?.type === 'button') {
    classes.push('inline-flex');
  }

  return classes.join(' ');
}
</script>
<template>
  <Drawer :title="getDrawerTitle">
    <Form>
      <template #permissions="slotProps">
        <Tree
          :tree-data="permissions"
          v-spinning="loadingPermissions"
          multiple
          :get-node-class="getNodeClass"
          v-bind="slotProps"
          value-field="id"
          label-field="meta.title"
          icon-field="meta.icon"
        >
          <template #node="{ value }">
            <IconifyIcon v-if="value.meta.icon" :icon="value.meta.icon" />
            {{ $t(value.meta.title) }}
          </template>
        </Tree>
      </template>
      <template #reportAuths="slotProps">
        <Tree
          :tree-data="reportAuthData"
          v-spinning="loadingReportAuth"
          multiple
          v-bind="slotProps"
          value-field="id"
          label-field="label"
          children-field="dataList"
        />
      </template>
    </Form>
  </Drawer>
</template>
