import { requestClient } from '#/api/request';

function uniqueStrings(values: Array<null | string | undefined>) {
  return [...new Set(values.filter((value): value is string => !!value))];
}

function toUserInfo(data: AuthApi.UserInfo): AuthApi.UserInfo {
  const roles = uniqueStrings([
    ...(data.roleCodes ?? []),
    ...(data.roles ?? []),
  ]);

  return {
    ...data,
    avatar: data.avatar ?? '',
    deptIds: data.deptIds ?? data.depts ?? [],
    email: data.email ?? '',
    isSuper: data.isSuper ?? roles.includes('ADMIN'),
    lockFlag: data.lockFlag ?? data.status === 'disabled',
    nickname: data.nickname ?? data.realname ?? data.username ?? '',
    passwordUpdateTime: data.passwordUpdateTime ?? '',
    permissions: data.permissions ?? [],
    phone: data.phone ?? '',
    roles,
    tenantId: data.tenantId ?? '',
    username: data.username ?? '',
  };
}

/**
 * 获取用户信息
 */
export async function getUserInfoApi() {
  const userInfo =
    await requestClient.get<AuthApi.UserInfo>(`/sys/user/current`);
  return toUserInfo(userInfo);
}
