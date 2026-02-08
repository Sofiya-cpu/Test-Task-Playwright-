import { APIRequestContext } from "@playwright/test";
import { endpoints } from "../feature.library/endpoints";

export async function getAuthToken(
  userDev: APIRequestContext,
): Promise<string> {
  const response = await userDev.post(endpoints.login, {
    data: {
      email: "dev@launchpad.test",
      password: "dev123",
    },
  });

  const data = await response.json();
  return data.accessToken;
}
