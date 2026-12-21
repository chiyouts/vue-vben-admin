const FRAMEWORK_MENU_TITLES = new Set(['关于', '示例模块', '组件示例']);
const FRAMEWORK_MENU_PATHS = new Set(['/demos', '/vben-admin/about']);
const FRAMEWORK_MENU_NAMES = new Set(['Demos', 'VbenAbout']);

function isFrameworkMenu(menu: SysApi.SysMenu) {
  const meta = menu.meta ?? {};
  return (
    FRAMEWORK_MENU_TITLES.has(menu.name ?? '') ||
    FRAMEWORK_MENU_TITLES.has(meta.title ?? '') ||
    FRAMEWORK_MENU_PATHS.has(menu.path ?? '') ||
    FRAMEWORK_MENU_NAMES.has(menu.id)
  );
}

export function filterFrameworkMenus(
  menus: SysApi.SysMenu[],
): SysApi.SysMenu[] {
  return menus
    .filter((menu) => !isFrameworkMenu(menu))
    .map((menu) => ({
      ...menu,
      children: menu.children ? filterFrameworkMenus(menu.children) : [],
    }));
}
