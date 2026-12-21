import { requestClient } from '#/api/request';

export const SysLogApi = {
  PREFIX: '/sys/log',
  /**
   * 获取角色列表数据
   */
  getLogPage: async (params: SysApi.SysLogReq) => {
    return requestClient.get<CommonApi.PageRes<SysApi.SysLog>>(
      `${SysLogApi.PREFIX}/page`,
      {
        params,
      },
    );
  },
  /**
   * 删除日志
   * @param id 日志 ID
   */
  deleteLog: async (id: string) => {
    return requestClient.delete(`${SysLogApi.PREFIX}/${id}`);
  },
  /**
   * 批量删除日志
   * @param params 批量删除日志请求参数
   */
  batchDeleteLog: async (params: SysApi.SysLogBatchDeleteReq) => {
    return requestClient.delete(`${SysLogApi.PREFIX}/batch`, {
      params: {
        ...params,
        ids: Array.isArray(params.ids) ? params.ids.join(',') : params.ids,
      },
    });
  },
};
