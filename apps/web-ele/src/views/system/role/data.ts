import type { VbenFormSchema } from '#/adapter/form';
import type { OnActionClickFn, VxeTableGridOptions } from '#/adapter/vxe-table';

import { $t } from '#/locales';

export function useFormSchema(): VbenFormSchema[] {
  return [
    {
      component: 'Input',
      fieldName: 'name',
      label: $t('system.role.roleName'),
      rules: 'required',
    },
    {
      component: 'Input',
      fieldName: 'code',
      label: $t('system.role.code'),
      rules: 'required',
    },
    {
      component: 'RadioGroup',
      componentProps: {
        buttonStyle: 'solid',
        options: [
          { label: $t('common.enabled'), value: 'enabled' },
          { label: $t('common.disabled'), value: 'disabled' },
        ],
        optionType: 'button',
      },
      defaultValue: 'enabled',
      fieldName: 'status',
      label: $t('base.status'),
    },
    {
      component: 'Input',
      fieldName: 'desc',
      label: $t('base.description'),
      componentProps: {
        type: 'textarea',
        maxRows: 3,
        minRows: 1,
      },
    },
    {
      component: 'Input',
      fieldName: 'permissions',
      formItemClass: 'items-start',
      label: $t('system.role.setPermissions'),
      modelPropName: 'modelValue',
    },
    // {
    //   component: 'Input',
    //   fieldName: 'reportAuths',
    //   formItemClass: 'items-start',
    //   label: 'h5授权',
    //   modelPropName: 'modelValue',
    // },
  ];
}

export function useGridFormSchema(): VbenFormSchema[] {
  return [
    {
      component: 'Input',
      fieldName: 'name',
      label: $t('system.role.roleName'),
    },
    {
      component: 'Input',
      fieldName: 'code',
      label: $t('system.role.code'),
    },
    {
      component: 'Select',
      componentProps: {
        allowClear: true,
        options: [
          { label: $t('common.enabled'), value: Status[0] },
          { label: $t('common.disabled'), value: Status[1] },
        ],
      },
      fieldName: 'status',
      label: $t('base.status'),
    },
    {
      component: 'DatePicker',
      fieldName: 'createTime',
      label: $t('system.role.createTime'),
      componentProps: {
        type: 'datetimerange',
        rangeSeparator: $t('base.timeTo'),
        startPlaceholder: $t('base.startTime'),
        endPlaceholder: $t('base.endTime'),
        valueFormat: 'YYYY-MM-DD HH:mm:ss',
      },
    },
  ];
}

export function useColumns<T = SysApi.SysRole>(
  onActionClick: OnActionClickFn<T>,
  onStatusChange?: (newStatus: any, row: T) => PromiseLike<boolean | undefined>,
): VxeTableGridOptions['columns'] {
  return [
    // {
    //   field: 'id',
    //   title: $t('system.role.id'),
    //   width: 260,
    // },
    {
      field: 'name',
      title: $t('system.role.roleName'),
      minWidth: 200,
    },
    {
      field: 'code',
      title: $t('system.role.code'),
      minWidth: 200,
    },
    {
      cellRender: {
        attrs: { beforeChange: onStatusChange },
        name: onStatusChange ? 'CellSwitch' : 'CellTag',
        props: {
          inlinePrompt: true,
          access: {
            value: 'system:role:edit',
            behavior: 'disabled',
            tip: $t('base.noAccess'),
          },
        },
      },
      field: 'status',
      title: $t('base.status'),
      minWidth: 100,
    },
    {
      field: 'desc',
      minWidth: 100,
      title: $t('base.description'),
    },
    {
      field: 'createdAt',
      title: $t('base.createdAt'),
      minWidth: 200,
    },
    {
      align: 'center',
      cellRender: {
        attrs: {
          nameField: 'name',
          nameTitle: $t('system.role.name'),
          onClick: onActionClick,
        },
        name: 'CellOperation',
        options: [
          {
            code: 'edit',
            btnText: $t('common.edit'),
            access: {
              value: 'system:role:edit',
              behavior: 'disabled',
              tip: $t('base.noAccess'),
            },
          },
          {
            code: 'delete',
            type: 'danger',
            btnText: $t('common.delete'),
            access: {
              value: 'system:role:delete',
              behavior: 'disabled',
              tip: $t('base.noAccess'),
            },
          },
        ],
      },
      field: 'operation',
      fixed: 'right',
      title: $t('system.role.operation'),
      width: 130,
    },
  ];
}
