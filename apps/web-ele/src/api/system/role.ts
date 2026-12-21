import { requestClient } from '#/api/request';

export const SysRoleApi = {
  PREFIX: '/sys/role',
  /**
   * 获取角色列表数据
   */
  getRoleList: async (params: SysApi.SysRoleReq) => {
    return requestClient.get<SysApi.SysRole[]>(`${SysRoleApi.PREFIX}/list`, {
      params,
    });
  },
  /**
   * 获取角色列表数据
   */
  getRolePage: async (params: SysApi.SysRoleReq) => {
    return requestClient.get<CommonApi.PageRes<SysApi.SysRole>>(
      `${SysRoleApi.PREFIX}/page`,
      {
        params,
      },
    );
  },
  /**
   * 创建角色
   * @param data 角色数据
   */
  createRole: async (data: Omit<SysApi.SysRole, 'id'>) => {
    return requestClient.post(SysRoleApi.PREFIX, data);
  },
  /**
   * 更新角色
   * @param id 角色 ID
   * @param data 角色数据
   */
  updateRole: async (id: string, data: Omit<SysApi.SysRole, 'id'>) => {
    return requestClient.put(`${SysRoleApi.PREFIX}/${id}`, data);
  },
  /**
   * 删除角色
   * @param id 角色 ID
   */
  deleteRole: async (id: string) => {
    return requestClient.delete(`${SysRoleApi.PREFIX}/${id}`);
  },
};
