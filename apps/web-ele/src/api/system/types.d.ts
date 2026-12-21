declare namespace SysApi {
  /**
   * 用户信息
   */
  export interface SysUser extends CommonApi.BaseEntity {
    [key: string]: any;
    id: string;
    username?: string;
    phone?: string;
    email?: string;
    password?: string;
    realname?: string;
    avatar?: string;
    gender?: CommonApi.Gender;
    status?: CommonApi.Status;
    desc?: string;
    roles?: string[];
    permissions?: string[];
  }

  /**
   * 用户查询参数
   */
  export interface SysUserReq extends CommonApi.PageReq {
    keyword?: string;
    username?: string;
    phone?: string;
    email?: string;
    realname?: string;
    gender?: CommonApi.Gender;
    status?: CommonApi.Status;
    createdAt?: [string, string];
    updatedAt?: [string, string];
  }

  /**
   * 角色信息
   */
  export interface SysRole {
    [key: string]: any;
    id: string;
    name: string;
    permissions: string[];
    remark?: string;
    status: CommonApi.Status;
  }

  /**
   * 角色查询参数
   */
  export interface SysRoleReq extends CommonApi.PageReq {
    name?: string;
    code?: string;
    status?: CommonApi.Status;
    startTime?: string;
    endTime?: string;
  }

  /** 系统菜单 */
  export interface SysMenu {
    [key: string]: any;
    /** 后端权限标识 */
    authCode: string;
    /** 子级 */
    children?: SysMenu[];
    /** 组件 */
    component?: string;
    /** 菜单ID */
    id: string;
    /** 菜单元数据 */
    meta?: {
      /** 激活时显示的图标 */
      activeIcon?: string;
      /** 作为路由时，需要激活的菜单的Path */
      activePath?: string;
      /** 固定在标签栏 */
      affixTab?: boolean;
      /** 在标签栏固定的顺序 */
      affixTabOrder?: number;
      /** 徽标内容(当徽标类型为normal时有效) */
      badge?: string;
      /** 徽标类型 */
      badgeType?: (typeof BadgeTypes)[number];
      /** 徽标颜色 */
      badgeVariants?: (typeof BadgeVariants)[number];
      /** 在菜单中隐藏下级 */
      hideChildrenInMenu?: boolean;
      /** 在面包屑中隐藏 */
      hideInBreadcrumb?: boolean;
      /** 在菜单中隐藏 */
      hideInMenu?: boolean;
      /** 在标签栏中隐藏 */
      hideInTab?: boolean;
      /** 菜单图标 */
      icon?: string;
      /** 内嵌Iframe的URL */
      iframeSrc?: string;
      /** 是否缓存页面 */
      keepAlive?: boolean;
      /** 外链页面的URL */
      link?: string;
      /** 同一个路由最大打开的标签数 */
      maxNumOfOpenTab?: number;
      /** 无需基础布局 */
      noBasicLayout?: boolean;
      /** 是否在新窗口打开 */
      openInNewWindow?: boolean;
      /** 菜单排序 */
      order?: number;
      /** 额外的路由参数 */
      query?: Recordable<any>;
      /** 菜单标题 */
      title?: string;
    };
    /** 菜单名称 */
    name: string;
    /** 路由路径 */
    path: string;
    /** 父级ID */
    parentId: string;
    /** 重定向 */
    redirect?: string;
    /** 菜单类型 */
    type: (typeof MenuTypes)[number];
    /** 状态 */
    status: CommonApi.Status;
  }

  /** 系统日志 */
  export interface SysLog extends CommonApi.BaseEntity {
    [key: string]: any;
    id: string;
    name?: string;
    method?: string;
    user?: UserInfo;
    userId?: string;
    path?: string;
    ip?: string;
    userAgent?: string;
    headers?: string;
    queryParams?: string;
    bodyParams?: string;
    executionTime?: number; // 执行时间(毫秒)
    response?: string;
    exception?: string;
    success?: boolean;
    desc?: string;
    type?: (typeof LogTypes)[number];
  }

  /** 系统日志查询参数 */
  export interface SysLogReq extends CommonApi.PageReq {
    keyword?: string;
    type?: (typeof LogTypes)[number];
    createdAt?: [string, string];
  }

  /** 系统日志批量删除请求 */
  export interface SysLogBatchDeleteReq {
    ids?: string[];
    type?: (typeof LogTypes)[number];
  }
}
