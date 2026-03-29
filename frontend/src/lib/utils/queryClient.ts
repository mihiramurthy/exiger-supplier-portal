import { ApiError } from "@/types/errors.types";
import { QueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5, // 5 minutes
      retry(failureCount, error) {
        if (error instanceof ApiError) {
          globalErrorHandler(error.status); // Do our API error handling
        }
        if (failureCount >= 3) return false;
        return true;
      },
    },
    mutations: {
      retry(failureCount, error) {
        if (error instanceof ApiError) {
          globalErrorHandler(error.status); // Do our API error handling
        }
        if (failureCount >= 3) return false;
        return true;
      },
    },
  },
});

const globalErrorHandler = (statusCode: number) => {
  switch (statusCode) {
    case 401:
      toast.error("Unauthorized - Please Sign In");
      window.location.href = "/";
      break;
    case 403:
      toast.error("You do not have permission to access this resource");
      window.location.href = "/dashboard";
      break;
    case 500:
      toast.error("Internal server error");
      break;
    default:
      toast.error(`An error occurred: ${statusCode}`);
  }
};
