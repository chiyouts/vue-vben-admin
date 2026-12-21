/**
 * 通用相关接口
 */
declare namespace CommonApi {
  /** 基础实体类型 */
  export interface BaseEntity {
    /** 备注 */
    remark?: string;
    /** 创建时间 */
    createdAt?: string;
    /** 创建人 */
    createdBy?: string;
    /** 更新时间 */
    updatedAt?: string;
    /** 更新人 */
    updatedBy?: string;
  }

  /** 分页请求类型 */
  export interface PageReq {
    /** 页码 */
    page?: number;
    /** 每页条数 */
    size?: number;
    /** 总页数 */
    pages?: number;
    /** 总条数 */
    total?: number;
  }

  /** 分页返回类型  */
  export interface PageRes<T> {
    items: T[];
    page: PageReq;
  }

  /** 状态枚举 */
  export type Status = (typeof Status)[number];
  /** 性别枚举 */
  export type Gender = (typeof Gender)[number];
}

/**
 * 认证相关接口
 */
declare namespace AuthApi {
  /** 密码登录 */
  export interface PasswordLoginReq {
    password?: string;
    username?: string;
    phone?: string;
    email?: string;
    autoRegister?: boolean;
  }

  export interface SendVerificationCodeReq {
    phone?: string;
    phoneNumber?: string;
    email?: string;
    usage?: 'login' | 'register' | (string & {});
  }

  export interface TokenResponse {
    accessToken?: string;
    access_token?: string;
    expiresIn?: number;
    expires_in?: number;
    refreshExpiresIn?: number;
    refresh_expires_in?: number;
    refreshToken?: string;
    refresh_token?: string;
    token?: string;
    tokenName?: string;
    tokenType?: string;
    token_type?: string;
    user?: UserInfo;
  }

  /** 登录接口返回值 */
  export interface LoginResult {
    accessToken: string;
  }

  /** 刷新accessToken返回值 */
  export type RefreshTokenResult = LoginResult;

  // 用户信息
  export interface UserInfo {
    [key: string]: any;
    /**
     * 用户id
     */
    id: string;
    /**
     * 用户名
     */
    username: string;
    /**
     * 手机号码
     */
    phone: string;
    /**
     * 邮箱
     */
    email: string;
    /**
     * 用户昵称
     */
    nickname: string;
    /**
     * 头像
     */
    avatar: string;
    desc?: string;
    homePath?: string;
    isSuper?: boolean;
    realname?: string;
    /**
     * 最近一次修改密码时间
     */
    passwordUpdateTime: string;
    /**
     * 是否锁定
     */
    lockFlag: boolean;
    /**
     * 租户ID
     */
    tenantId: string;
    /**
     * 用户角色
     */
    roles?: string[];
    roleCodes?: string[];
    /**
     * 权限编码列表
     */
    permissions?: string[];
  }
}
