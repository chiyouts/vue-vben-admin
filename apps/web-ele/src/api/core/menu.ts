import type { RouteRecordStringComponent } from '@vben/types';

import { requestClient } from '#/api/request';
import { filterFrameworkMenus } from '#/utils/menu-filter';

function normalizeViewComponent(component?: string) {
  if (!component) {
    return '';
  }
  if (component === 'BasicLayout' || component === 'IFrameView') {
    return component;
  }
  const normalized = component
    .replace(/^#\//, '')
    .replace(/^src\//, '')
    .replace(/^views\//, '')
    .replace(/^\.\//, '');
  return normalized.startsWith('/') ? normalized : `/${normalized}`;
}

function resolveMenuComponent(menu: SysApi.SysMenu) {
  const component = normalizeViewComponent(menu.component);
  return component;
}

function mapMenuRoute(menu: SysApi.SysMenu): RouteRecordStringComponent {
  const children = (menu.children ?? []).map((child) => mapMenuRoute(child));
  const meta = menu.meta ?? {};
  const component = resolveMenuComponent(menu);
  return {
    children,
    component:
      children.length > 0
        ? component
        : component || '/_core/fallback/not-found',
    meta: {
      ...meta,
      order: meta.order ?? menu.sort ?? 0,
      title: meta.title || menu.name || menu.id,
    },
    name: menu.id,
    path: menu.path || `/${menu.id}`,
    redirect: menu.redirect,
  };
}

/**
 * 获取用户所有菜单
 */
export async function getAllMenusApi() {
  const menus = await requestClient.get<SysApi.SysMenu[]>('/sys/menu/tree');
  return filterFrameworkMenus(menus).map((menu) => mapMenuRoute(menu));
}
