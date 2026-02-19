import { Card } from "@/components/ui/card";
import { fetchWithAuth } from "@/utils/fetchWithAuth";
import { useQuery } from "@tanstack/react-query";

const HomePage = () => {
  // TEST DATA for react query - TODO remove
  const { data, isLoading, error } = useQuery({
    queryKey: ["users"],
    queryFn: async () => {
      return await fetchWithAuth<{ id: number; name: string }[]>({
        overrideBaseUrl: "https://jsonplaceholder.typicode.com", // with our backend, dont include this line and it will work
        path: "/users",
        params: { id: 1, isadmin: false }, //example query params
        debug: true,
      });
    },
  });

  return (
    <div className="flex min-h-screen w-screen flex-row items-center justify-center space-x-10">
      <div className="flex min-h-svh flex-col items-center justify-center gap-6 p-6 md:p-10">
        <Card className="p-10 flex flex-col gap-15">
          <div className="flex items-center gap-4 self-center font-medium text-2xl">
            <img src="/favicon.png" alt="Exiger" width={32} height={32} />
            <span>Exiger Supplier Portal</span>
          </div>
          {/* <SignInButton /> */}

          {/* TODO remove */}
          {/* For now when we do loading states for whole pages, make sure theyre in-line and not at the base of the component */}
          {/* If we put this loading check at the base of the component, we would see a blank page instead of the Exiger logo */}
          {/* which we obviously dont want. Same with errors */}
          {isLoading && <div>Loading...</div>}
          {error && <div>Error: {error.message}</div>}
          <ul>
            {data?.map((user: { id: number; name: string }) => (
              <li key={user.id}>{user.name}</li>
            ))}
          </ul>
        </Card>
      </div>
    </div>
  );
};

export default HomePage;
