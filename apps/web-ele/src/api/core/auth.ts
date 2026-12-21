import { baseRequestClient, requestClient } from '#/api/request';

function toLoginResult(
  token?: AuthApi.TokenResponse | null,
): AuthApi.LoginResult {
  return {
    accessToken:
      token?.access_token ?? token?.accessToken ?? token?.token ?? '',
  };
}

/**
 * 登录
 */
export async function loginApi(data: AuthApi.PasswordLoginReq) {
  const result = await requestClient.post<AuthApi.LoginResult>(
    `/sys/auth/loginByPassword`,
    data,
  );
  return toLoginResult(result);
}

/**
 * 刷新accessToken
 */
export async function refreshTokenApi() {
  return baseRequestClient.post<AuthApi.RefreshTokenResult>(
    `/sys/auth/refresh`,
    undefined,
    {
      withCredentials: true,
    },
  );
}

/**
 * 退出登录
 */
export async function logoutApi() {
  return baseRequestClient.post(`/sys/auth/logout`, undefined, {
    withCredentials: true,
  });
}

/**
 * 获取用户权限码
 */
export async function getAccessCodesApi() {
  return requestClient.get<string[]>(`/sys/auth/codes`);
}
