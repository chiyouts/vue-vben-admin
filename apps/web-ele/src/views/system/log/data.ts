import type { VbenFormSchema } from '#/adapter/form';
import type { OnActionClickFn, VxeTableGridOptions } from '#/adapter/vxe-table';

import { $t } from '#/locales';

export function useGridFormSchema(): VbenFormSchema[] {
  return [
    {
      component: 'Input',
      fieldName: 'keyword',
      label: $t('base.keyword'),
    },
    {
      component: 'Select',
      fieldName: 'type',
      label: $t('system.log.type'),
      componentProps: {
        options: LogTypes.map((type) => ({
          label: $t(`system.log.logTypes.${type}`),
          value: type,
        })),
      },
    },
    {
      component: 'DatePicker',
      fieldName: 'createdAt',
      label: $t('base.createdAt'),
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

export function useColumns<T = SysApi.SysLog>(
  onActionClick: OnActionClickFn<T>,
): VxeTableGridOptions['columns'] {
  return [
    {
      field: 'id',
      title: $t('base.id'),
      width: 260,
      visible: false,
    },
    {
      type: 'checkbox',
      width: 60,
      align: 'center',
    },
    {
      field: 'type',
      title: $t('system.log.type'),
      width: 100,
      formatter({ cellValue }) {
        return $t(`system.log.logTypes.${cellValue}`);
      },
    },
    {
      field: 'name',
      title: $t('system.log.name'),
      width: 160,
    },
    {
      field: 'method',
      title: $t('system.log.method'),
      width: 160,
    },
    {
      field: 'path',
      title: $t('system.log.path'),
      width: 160,
    },
    {
      field: 'ip',
      title: $t('system.log.ip'),
      width: 160,
    },
    {
      field: 'userAgent',
      title: $t('system.log.userAgent'),
      width: 160,
    },
    {
      field: 'headers',
      title: $t('system.log.headers'),
      width: 160,
    },
    {
      field: 'queryParams',
      title: $t('system.log.queryParams'),
      width: 160,
    },
    {
      field: 'bodyParams',
      title: $t('system.log.bodyParams'),
      width: 160,
    },
    {
      field: 'executionTime',
      title: $t('system.log.executionTime'),
      width: 160,
    },
    {
      field: 'response',
      title: $t('system.log.response'),
      width: 160,
    },
    {
      field: 'exception',
      title: $t('system.log.exception'),
      width: 160,
    },
    {
      cellRender: {
        name: 'CellTag',
        options: [
          { type: 'success', label: $t('base.success'), value: true },
          { type: 'danger', label: $t('base.error'), value: false },
        ],
      },
      field: 'success',
      title: $t('base.status'),
      width: 100,
    },
    {
      field: 'desc',
      minWidth: 100,
      title: $t('base.description'),
    },
    {
      field: 'createdAt',
      title: $t('base.createdAt'),
      width: 200,
    },
    {
      align: 'center',
      cellRender: {
        attrs: {
          onClick: onActionClick,
        },
        name: 'CellOperation',
        options: [
          {
            code: 'delete',
            type: 'danger',
            btnText: $t('common.delete'),
            access: {
              value: 'system:log:delete',
              behavior: 'disabled',
              tip: $t('base.noAccess'),
            },
          },
        ],
      },
      field: 'operation',
      fixed: 'right',
      title: $t('base.operation'),
      width: 130,
    },
  ];
}
