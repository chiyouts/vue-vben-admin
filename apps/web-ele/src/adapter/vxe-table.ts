import type { VxeTableGridOptions } from '@vben/plugins/vxe-table';
import type { Recordable } from '@vben/types';

import type { ComponentType } from './component';

import type { AccessConfig } from '#/directive/access';

import { h, resolveDirective, withDirectives } from 'vue';

import { Ellipsis, IconifyIcon } from '@vben/icons';
import { $te } from '@vben/locales';
import {
  setupVbenVxeTable,
  useVbenVxeGrid as useGrid,
} from '@vben/plugins/vxe-table';
import { get, isFunction, isString } from '@vben/utils';

import {
  Button,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@vben-core/shadcn-ui';

import { objectOmit } from '@vueuse/core';

import { useVbenForm } from './form';

setupVbenVxeTable({
  configVxeTable: (vxeUI) => {
    vxeUI.setConfig({
      grid: {
        align: 'center',
        border: false,
        columnConfig: {
          resizable: true,
        },
        minHeight: 180,
        formConfig: {
          // 全局禁用vxe-table的表单配置，使用formOptions
          enabled: false,
        },
        proxyConfig: {
          autoLoad: true,
          response: {
            result: 'items',
            total: 'page.total',
            list: '',
          },
          showActiveMsg: true,
          showResponseMsg: false,
        },
        round: true,
        showOverflow: true,
        size: 'small',
      } as VxeTableGridOptions,
    });

    // 表格配置项可以用 cellRender: { name: 'CellImage' },
    vxeUI.renderer.add('CellImage', {
      renderTableDefault(_renderOpts, params) {
        const { column, row } = params;
        const src = row[column.field];
        return h(ElImage, { src, previewSrcList: [src] });
      },
    });

    // 表格配置项可以用 cellRender: { name: 'CellLink' },
    vxeUI.renderer.add('CellLink', {
      renderTableDefault(renderOpts) {
        const { props } = renderOpts;
        return h(
          ElButton,
          { size: 'small', link: true },
          { default: () => props?.text },
        );
      },
    });

    // 单元格渲染： Tag
    vxeUI.renderer.add('CellTag', {
      renderTableDefault({ options, props }, { column, row }) {
        const value = get(row, column.field);
        const tagOptions = options ?? [
          { type: 'success', label: $t('common.enabled'), value: 'enabled' },
          { type: 'error', label: $t('common.disabled'), value: 'disabled' },
        ];
        const tagItem = tagOptions.find((item) => item.value === value);
        return h(
          ElTag,
          {
            hit: true,
            ...props,
            ...objectOmit(tagItem ?? {}, ['label']),
          },
          { default: () => tagItem?.label ?? value },
        );
      },
    });

    vxeUI.renderer.add('CellSwitch', {
      renderTableDefault({ attrs, props }, { column, row }) {
        const loadingKey = `__loading_${column.field}`;
        const textProps = {
          activeText: $t('common.enabled'),
          inactiveText: $t('common.disabled'),
        };
        const showText = props?.showText ?? true;
        const finallyProps = {
          activeValue: 'enabled',
          inactiveValue: 'disabled',
          ...(showText ? textProps : {}),
          ...props,
          modelValue: row[column.field],
          loading: row[loadingKey] ?? false,
          'onUpdate:modelValue': onChange,
        };
        async function onChange(newVal: any) {
          row[loadingKey] = true;
          try {
            const result = await attrs?.beforeChange?.(newVal, row);
            if (result !== false) {
              row[column.field] = newVal;
            }
          } finally {
            row[loadingKey] = false;
          }
        }
        const ret = h(ElSwitch, finallyProps);
        const accessConfig = props?.access as unknown as AccessConfig;
        // 如果需要应用指令，使用 withDirectives
        const accessDirective = resolveDirective('access');
        if (accessDirective && accessConfig) {
          return withDirectives(ret, [[accessDirective, accessConfig]]);
        }
        return ret;
      },
    });

    /**
     * 注册表格的操作按钮渲染器
     */
    vxeUI.renderer.add('CellOperation', {
      renderTableDefault({ attrs, options, props }, { column, row }) {
        const defaultProps = { size: 'small', text: true, bg: true, ...props };
        const align = (() => {
          switch (column.align) {
            case 'center': {
              return 'center';
            }
            case 'left': {
              return 'start';
            }
            default: {
              return 'end';
            }
          }
        })();
        const presets: Recordable<Recordable<any>> = {
          delete: {
            type: 'danger',
            btnText: $t('common.delete'),
          },
          edit: {
            btnText: $t('common.edit'),
          },
        };
        const operations: Array<Recordable<any>> = (
          options || ['edit', 'delete']
        )
          .map((opt) => {
            if (isString(opt)) {
              return presets[opt]
                ? { code: opt, ...presets[opt], ...defaultProps }
                : {
                    code: opt,
                    btnText: $te(`common.${opt}`) ? $t(`common.${opt}`) : opt,
                    ...defaultProps,
                  };
            } else {
              return { ...defaultProps, ...presets[opt.code], ...opt };
            }
          })
          .map((opt) => {
            const optBtn: Recordable<any> = {};
            Object.keys(opt).forEach((key) => {
              optBtn[key] = isFunction(opt[key]) ? opt[key](row) : opt[key];
            });
            return optBtn;
          })
          .filter((opt) => opt.show !== false);

        function withAccess(vnode: any, opt: Recordable<any>) {
          const accessDirective = resolveDirective('access');
          if (accessDirective && opt.access) {
            return withDirectives(vnode, [[accessDirective, opt.access]]);
          }
          return vnode;
        }

        function renderBtn(opt: Recordable<any>, listen = true) {
          const btn = h(
            ElButton,
            {
              ...props,
              ...objectOmit(opt, [
                'access',
                'btnText',
                'confirmMessage',
                'confirmTitle',
                'icon',
              ]),
              icon: undefined,
              onClick: listen
                ? () =>
                    attrs?.onClick?.({
                      code: opt.code,
                      row,
                    })
                : undefined,
            },
            {
              default: () => {
                const content = [];
                if (opt.icon) {
                  content.push(
                    h(IconifyIcon, { class: 'size-5', icon: opt.icon }),
                  );
                }
                content.push(opt.btnText);
                return content;
              },
            },
          );

          return withAccess(btn, opt);
        }

        function getConfirmTitle(opt: Recordable<any>) {
          return (
            opt.confirmTitle ??
            $t('ui.actionTitle.delete', [attrs?.nameTitle || ''])
          );
        }

        function getConfirmMessage(opt: Recordable<any>) {
          return (
            opt.confirmMessage ??
            $t('ui.actionMessage.deleteConfirm', [
              row[attrs?.nameField || 'name'],
            ])
          );
        }

        function renderConfirm(opt: Recordable<any>) {
          return h(
            ElPopconfirm,
            {
              getPopupContainer(el: any) {
                return el.closest('tbody') || document.body;
              },
              placement: 'left-start',
              title: getConfirmTitle(opt),
              ...props,
              ...objectOmit(opt, [
                'access',
                'btnText',
                'confirmMessage',
                'confirmTitle',
                'icon',
              ]),
              icon: undefined,
              onConfirm: () => {
                attrs?.onClick?.({
                  code: opt.code,
                  row,
                });
              },
            },
            {
              reference: () => renderBtn({ ...opt }, false),
              description: () =>
                h('div', { class: 'truncate' }, getConfirmMessage(opt)),
            },
          );
        }

        function triggerAction(opt: Recordable<any>) {
          attrs?.onClick?.({
            code: opt.code,
            row,
          });
        }

        function confirmDropdownAction(opt: Recordable<any>) {
          ElMessageBox.confirm(getConfirmMessage(opt), getConfirmTitle(opt))
            .then(() => triggerAction(opt))
            .catch(() => {});
        }

        function renderMoreItem(opt: Recordable<any>) {
          const item = h(
            DropdownMenuItem,
            {
              key: opt.code,
              disabled: opt.disabled,
              class: [
                'mb-1 cursor-pointer gap-2',
                opt.type === 'danger'
                  ? 'text-destructive focus:text-destructive'
                  : '',
              ],
              onClick: (event: MouseEvent) => {
                event.stopPropagation();
                if (opt.disabled) return;
                opt.code === 'delete'
                  ? confirmDropdownAction(opt)
                  : triggerAction(opt);
              },
            },
            {
              default: () => {
                const content = [];
                if (opt.icon) {
                  content.push(
                    h(IconifyIcon, { class: 'size-4', icon: opt.icon }),
                  );
                }
                content.push(h('span', opt.btnText));
                return content;
              },
            },
          );

          return withAccess(item, opt);
        }

        function renderMoreDropdown(opts: Recordable<any>[]) {
          return h(
            DropdownMenu,
            {
              modal: false,
            },
            {
              default: () => [
                h(
                  DropdownMenuTrigger,
                  {
                    asChild: true,
                  },
                  {
                    default: () =>
                      h(
                        Button,
                        {
                          size: 'icon',
                          variant: 'ghost',
                          class:
                            'h-8 w-8 rounded-md border border-border/40 bg-background/76 text-muted-foreground shadow-sm transition-colors hover:bg-accent/80 hover:text-foreground',
                          title: $t('base.more'),
                          onClick: (event: MouseEvent) =>
                            event.stopPropagation(),
                        },
                        {
                          default: () => [
                            h(Ellipsis, { class: 'size-4' }),
                            h('span', { class: 'sr-only' }, $t('base.more')),
                          ],
                        },
                      ),
                  },
                ),
                h(
                  DropdownMenuContent,
                  {
                    align: 'end',
                    class: 'min-w-28',
                  },
                  {
                    default: () =>
                      h(DropdownMenuGroup, null, {
                        default: () => opts.map((opt) => renderMoreItem(opt)),
                      }),
                  },
                ),
              ],
            },
          );
        }

        const visibleOperationLimit = attrs?.visibleOperationLimit ?? 2;
        const shouldFoldOperations = operations.length > visibleOperationLimit;
        const inlineOperations = shouldFoldOperations
          ? operations.slice(0, visibleOperationLimit)
          : operations;
        const overflowOperations = shouldFoldOperations
          ? operations.slice(visibleOperationLimit)
          : [];

        const btns = inlineOperations.map((opt) =>
          opt.code === 'delete' ? renderConfirm(opt) : renderBtn(opt),
        );
        if (overflowOperations.length > 0) {
          btns.push(renderMoreDropdown(overflowOperations));
        }
        return h(
          'div',
          {
            class: 'flex table-operations gap-1',
            style: { justifyContent: align },
          },
          btns,
        );
      },
    });

    // 这里可以自行扩展 vxe-table 的全局配置，比如自定义格式化
    // vxeUI.formats.add
  },
  useVbenForm,
});

// export { useVbenVxeGrid };

export const useVbenVxeGrid = <T extends Record<string, any>>(
  ...rest: Parameters<typeof useGrid<T, ComponentType>>
) => useGrid<T, ComponentType>(...rest);

export type OnActionClickParams<T = Recordable<any>> = {
  code: string;
  row: T;
};
export type OnActionClickFn<T = Recordable<any>> = (
  params: OnActionClickParams<T>,
) => void;
export type * from '@vben/plugins/vxe-table';
