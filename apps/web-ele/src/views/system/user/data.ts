import type { VbenFormSchema } from '#/adapter/form';
import type { OnActionClickFn, VxeTableGridOptions } from '#/adapter/vxe-table';

import { $t } from '#/locales';

export function useFormSchema(): VbenFormSchema[] {
  return [
    {
      component: 'Input',
      fieldName: 'username',
      label: '账号名称',
      rules: 'required',
    },
    {
      component: 'VbenInputPassword',
      fieldName: 'password',
      label: $t('system.user.password'),
      rules: 'required',
    },
    {
      component: 'ApiSelect',
      componentProps: {
        api: SysRoleApi.getRoleList,
        labelField: 'name',
        valueField: 'id',
        clearable: true,
        multiple: true,
      },
      rules: 'required',
      fieldName: 'roles',
      label: $t('system.user.roles'),
    },
    {
      component: 'Input',
      fieldName: 'realname',
      label: '真实姓名',
      rules: 'required',
    },
    {
      component: 'Input',
      fieldName: 'phone',
      label: $t('system.user.phone'),
    },
    {
      component: 'Input',
      fieldName: 'email',
      label: $t('system.user.email'),
    },
    {
      component: 'RadioGroup',
      componentProps: {
        buttonStyle: 'solid',
        options: [
          { label: $t('base.gender.secure'), value: Gender[0] },
          { label: $t('base.gender.male'), value: Gender[1] },
          { label: $t('base.gender.female'), value: Gender[2] },
        ],
        optionType: 'button',
      },
      defaultValue: Gender[0],
      fieldName: 'gender',
      label: $t('base.gender.title'),
    },
    {
      component: 'RadioGroup',
      componentProps: {
        buttonStyle: 'solid',
        options: [
          { label: $t('common.enabled'), value: Status[0] },
          { label: $t('common.disabled'), value: Status[1] },
        ],
        optionType: 'button',
      },
      defaultValue: Status[0],
      fieldName: 'status',
      label: $t('base.status'),
    },
    {
      component: 'Input',
      fieldName: 'remark',
      label: '备注',
      componentProps: {
        type: 'textarea',
        maxRows: 3,
        minRows: 1,
      },
    },
  ];
}

export function useGridFormSchema(): VbenFormSchema[] {
  return [
    {
      component: 'Input',
      fieldName: 'keyword',
      label: $t('base.keyword'),
    },
    // {
    //   component: 'Input',
    //   fieldName: 'username',
    //   label: $t('system.user.username'),
    // },
    // {
    //   component: 'Input',
    //   fieldName: 'phone',
    //   label: $t('system.user.phone'),
    // },
    // {
    //   component: 'Input',
    //   fieldName: 'email',
    //   label: $t('system.user.email'),
    // },
    // {
    //   component: 'Input',
    //   fieldName: 'realname',
    //   label: '真实姓名',
    // },
    {
      component: 'Select',
      componentProps: {
        clearable: true,
        options: [
          { label: $t('base.gender.secure'), value: Gender[0] },
          { label: $t('base.gender.male'), value: Gender[1] },
          { label: $t('base.gender.female'), value: Gender[2] },
        ],
      },
      fieldName: 'gender',
      label: $t('base.gender.title'),
    },
    {
      component: 'Select',
      componentProps: {
        clearable: true,
        options: [
          { label: $t('common.enabled'), value: Status[0] },
          { label: $t('common.disabled'), value: Status[1] },
        ],
      },
      fieldName: 'status',
      label: $t('base.status'),
    },
    {
      component: 'ApiSelect',
      componentProps: {
        api: SysRoleApi.getRoleList,
        labelField: 'name',
        valueField: 'id',
        clearable: true,
        // multiple: true,
      },
      // rules: 'required',
      fieldName: 'roleId',
      label: $t('system.user.roles'),
    },
    // {
    //   component: 'DatePicker',
    //   fieldName: 'createdAt',
    //   label: $t('base.createdAt'),
    //   componentProps: {
    //     type: 'datetimerange',
    //     rangeSeparator: $t('base.timeTo'),
    //     startPlaceholder: $t('base.startTime'),
    //     endPlaceholder: $t('base.endTime'),
    //     valueFormat: 'YYYY-MM-DD HH:mm:ss',
    //   },
    // },
    // {
    //   component: 'DatePicker',
    //   fieldName: 'updatedAt',
    //   label: $t('base.updatedAt'),
    //   componentProps: {
    //     type: 'datetimerange',
    //     rangeSeparator: $t('base.timeTo'),
    //     startPlaceholder: $t('base.startTime'),
    //     endPlaceholder: $t('base.endTime'),
    //     valueFormat: 'YYYY-MM-DD HH:mm:ss',
    //   },
    // },
  ];
}

export function useColumns<T = SysApi.SysUser>(
  onActionClick: OnActionClickFn<T>,
  onStatusChange?: (newStatus: any, row: T) => PromiseLike<boolean | undefined>,
): VxeTableGridOptions['columns'] {
  return [
    {
      field: 'username',
      title: '账号名称',
      minWidth: 110,
    },
    {
      field: 'phone',
      title: $t('system.user.phone'),
      minWidth: 160,
    },
    {
      field: 'realname',
      title: '姓名',
      minWidth: 110,
    },
    // {
    //   field: 'roleName',
    //   title: '角色',
    //   minWidth: 110,
    // },
    {
      cellRender: {
        attrs: { beforeChange: onStatusChange },
        name: onStatusChange ? 'CellSwitch' : 'CellTag',
        props: {
          inlinePrompt: true,
          access: {
            value: 'system:user:edit',
            behavior: 'disabled',
            tip: $t('base.noAccess'),
          },
        },
      },
      field: 'status',
      title: $t('base.status'),
      minWidth: 100,
    },
    // {
    //   field: 'remark',
    //   minWidth: 100,
    //   title: $t('base.remark'),
    // },
    {
      field: 'createdAt',
      title: $t('base.createdAt'),
      minWidth: 140,
    },
    {
      field: 'updatedAt',
      title: $t('base.updatedAt'),
      minWidth: 140,
      visible: false,
    },
    {
      align: 'center',
      cellRender: {
        attrs: {
          onClick: onActionClick,
          visibleOperationLimit: 3,
        },
        name: 'CellOperation',
        options: [
          {
            code: 'edit',
            btnText: $t('common.edit'),
            access: {
              value: 'system:user:edit',
              behavior: 'disabled',
              tip: $t('base.noAccess'),
            },
          },
          {
            code: 'delete',
            type: 'danger',
            btnText: $t('common.delete'),
            access: {
              value: 'system:user:delete',
              behavior: 'disabled',
              tip: $t('base.noAccess'),
            },
          },
        ],
      },
      field: 'operation',
      fixed: 'right',
      title: $t('base.operation'),
      width: 210,
    },
  ];
}
