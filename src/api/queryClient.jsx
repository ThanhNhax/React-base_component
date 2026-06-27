import { QueryClient } from "@tanstack/react-query";

const queryClient = new QueryClient({
    defaultOptions: {
        queries: {
            staleTime: 1000 * 60 * 5,   // 5 phút — không refetch nếu data còn fresh
            gcTime: 1000 * 60 * 10,      // 10 phút — giữ cache sau khi unmount
            retry: 1,                     // retry 1 lần nếu lỗi
            refetchOnWindowFocus: false,  // không refetch khi focus lại tab
        },
        mutations: {
            retry: 0,
        },
    },
});

export default queryClient;
