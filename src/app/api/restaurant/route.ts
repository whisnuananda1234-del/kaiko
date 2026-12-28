import { restaurantApi } from "@/server/ai/restaurant";
import { accountBudget, cloudUsageConfigured } from "@/server/ai/usage/cloud";

export const { GET, POST } = restaurantApi(accountBudget, cloudUsageConfigured);
