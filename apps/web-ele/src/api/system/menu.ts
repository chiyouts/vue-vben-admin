import { requestClient } from '#/api/request';
import { filterFrameworkMenus } from '#/utils/menu-filter';

function getExists(value: boolean | { exists?: boolean }) {
  return typeof value === 'boolean' ? value : !!value?.exists;
}

function hasNestedChildren(menu: SysApi.SysMenu) {
  return Array.isArray(menu.children) && menu.children.length > 0;
}

function cloneMenuTree(menus: SysApi.SysMenu[]): SysApi.SysMenu[] {
  return menus.map((menu) => ({
    ...menu,
    children: menu.children ? cloneMenuTree(menu.children) : [],
  }));
}

function buildMenuTree(menus: SysApi.SysMenu[]) {
  if (menus.some((menu) => hasNestedChildren(menu))) {
    return cloneMenuTree(menus);
  }

  const menuMap = new Map<string, SysApi.SysMenu>();
  const roots: SysApi.SysMenu[] = [];

  for (const menu of menus) {
    menuMap.set(menu.id, { ...menu, children: [] });
  }

  for (const menu of menus) {
    const node = menuMap.get(menu.id);
    if (!node) continue;

    const parentId = menu.parentId;
    const parent =
      parentId === undefined || parentId === null || parentId === ''
        ? undefined
        : menuMap.get(parentId);

    if (parent && parent.id !== node.id) {
      parent.children?.push(node);
    } else {
      roots.push(node);
    }
  }

  return roots;
}

export const SysMenuApi = {
  PREFIX: '/sys/menu',
  /**
   * 获取菜单列表数据（树结构）
   */
  getMenuList: async () => {
    const menus = await requestClient.get<Array<SysApi.SysMenu>>(
      `${SysMenuApi.PREFIX}/list`,
    );
    return filterFrameworkMenus(buildMenuTree(menus));
  },
  /**
   * 检查菜单名称是否存在
   * @param name 菜单名称
   * @param id 菜单ID
   */
  isMenuNameExists: async (name: string, id?: SysApi.SysMenu['id']) => {
    const result = await requestClient.get<boolean | { exists?: boolean }>(
      `${SysMenuApi.PREFIX}/exists`,
      {
        params: { name, id },
      },
    );
    return getExists(result);
  },
  /**
   * 检查菜单权限标识是否存在
   * @param authCode 权限标识
   * @param id 菜单ID
   */
  isMenuAuthCodeExists: async (authCode: string, id?: SysApi.SysMenu['id']) => {
    const result = await requestClient.get<boolean | { exists?: boolean }>(
      `${SysMenuApi.PREFIX}/exists`,
      {
        params: { authCode, id },
      },
    );
    return getExists(result);
  },
  /**
   * 检查菜单路径是否存在
   * @param path 菜单路径
   * @param id 菜单ID
   */
  isMenuPathExists: async (path: string, id?: SysApi.SysMenu['id']) => {
    const result = await requestClient.get<boolean | { exists?: boolean }>(
      `${SysMenuApi.PREFIX}/exists`,
      {
        params: { path, id },
      },
    );
    return getExists(result);
  },
  /**
   * 创建菜单
   * @param data 菜单数据
   */
  createMenu: async (data: Omit<SysApi.SysMenu, 'children' | 'id'>) => {
    return requestClient.post(SysMenuApi.PREFIX, data);
  },
  /**
   * 更新菜单
   * @param id 菜单ID
   * @param data 菜单数据
   */
  updateMenu: async (
    id: string,
    data: Omit<SysApi.SysMenu, 'children' | 'id'>,
  ) => {
    return requestClient.put(`${SysMenuApi.PREFIX}/${id}`, data);
  },
  /**
   * 删除菜单
   * @param id 菜单ID
   */
  deleteMenu: async (id: string) => {
    return requestClient.delete(`${SysMenuApi.PREFIX}/${id}`);
  },
};
