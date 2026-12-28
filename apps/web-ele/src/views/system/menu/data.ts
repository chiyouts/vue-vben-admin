import type { OnActionClickFn, VxeTableGridOptions } from '#/adapter/vxe-table';

export function getMenuTypeOptions() {
  return [
    {
      type: 'primary',
      label: $t('system.menu.typeCatalog'),
      value: 'catalog',
    },
    { type: 'warning', label: $t('system.menu.typeMenu'), value: 'menu' },
    { type: 'danger', label: $t('system.menu.typeButton'), value: 'button' },
    {
      type: 'success',
      label: $t('system.menu.typeEmbedded'),
      value: 'embedded',
    },
    { type: 'success', label: $t('system.menu.typeLink'), value: 'link' },
  ];
}

export function useColumns(
  onActionClick: OnActionClickFn<SysApi.SysMenu>,
): VxeTableGridOptions<SysApi.SysMenu>['columns'] {
  return [
    {
      align: 'left',
      field: 'meta.title',
      fixed: 'left',
      slots: { default: 'title' },
      title: $t('system.menu.menuTitle'),
      treeNode: true,
      width: 250,
    },
    {
      align: 'center',
      cellRender: { name: 'CellTag', options: getMenuTypeOptions() },
      field: 'type',
      title: $t('system.menu.type'),
      width: 100,
    },
    {
      field: 'authCode',
      title: $t('system.menu.authCode'),
      width: 200,
    },
    {
      align: 'left',
      field: 'path',
      title: $t('system.menu.path'),
      width: 200,
    },

    {
      align: 'left',
      field: 'component',
      formatter: ({ row }) => {
        switch (row.type) {
          case 'catalog':
          case 'menu': {
            return row.component ?? '';
          }
          case 'embedded': {
            return row.meta?.iframeSrc ?? '';
          }
          case 'link': {
            return row.meta?.link ?? '';
          }
        }
        return '';
      },
      minWidth: 200,
      title: $t('system.menu.component'),
    },
    {
      cellRender: { name: 'CellTag' },
      field: 'status',
      title: $t('base.status'),
      width: 100,
    },
    {
      field: 'sort',
      title: $t('system.menu.sort'),
      width: 80,
    },
    {
      align: 'right',
      cellRender: {
        attrs: {
          nameField: 'name',
          onClick: onActionClick,
          visibleOperationLimit: 3,
        },
        name: 'CellOperation',
        options: [
          {
            code: 'append',
            btnText: '新增下级',
            access: {
              value: 'system:menu:create',
              behavior: 'disabled',
              tip: $t('base.noAccess'),
            },
          },
          {
            code: 'edit',
            btnText: $t('common.edit'),
            access: {
              value: 'system:menu:edit',
              behavior: 'disabled',
              tip: $t('base.noAccess'),
            },
          },
          {
            code: 'delete',
            type: 'danger',
            btnText: $t('common.delete'),
            access: {
              value: 'system:menu:delete',
              behavior: 'disabled',
              tip: $t('base.noAccess'),
            },
          },
        ],
      },
      field: 'operation',
      fixed: 'right',
      headerAlign: 'center',
      showOverflow: false,
      title: $t('system.menu.operation'),
      width: 210,
    },
  ];
}
