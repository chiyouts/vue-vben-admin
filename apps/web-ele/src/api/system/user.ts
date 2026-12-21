import { requestClient } from '#/api/request';

export const SysUserApi = {
  PREFIX: '/sys/user',
  /**
   * 获取用户列表数据
   */
  getUserList: async (params: SysApi.SysUserReq) => {
    return requestClient.get<SysApi.SysUser[]>(`${SysUserApi.PREFIX}/list`, {
      params,
    });
  },
  /**
   * 获取用户分页数据
   */
  getUserPage: async (params: SysApi.SysUserReq) => {
    return requestClient.get<CommonApi.PageRes<SysApi.SysUser>>(
      `${SysUserApi.PREFIX}/page`,
      {
        params,
      },
    );
  },
  /**
   * 创建用户
   * @param data 用户数据
   */
  createUser: async (data: Omit<SysApi.SysUser, 'id'>) => {
    return requestClient.post(SysUserApi.PREFIX, data);
  },
  /**
   * 更新用户
   * @param id 用户 ID
   * @param data 用户数据
   */
  updateUser: async (id: string, data: Omit<SysApi.SysUser, 'id'>) => {
    return requestClient.put(`${SysUserApi.PREFIX}/${id}`, data);
  },
  /**
   * 删除用户
   * @param id 用户 ID
   */
  deleteUser: async (id: string) => {
    return requestClient.delete(`${SysUserApi.PREFIX}/${id}`);
  },
};
