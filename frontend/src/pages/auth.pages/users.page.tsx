import { useEffect, useMemo, useState } from "react";
import { User as UserIcon } from "lucide-react";
import { getUsers, type UserItem } from "../../configuration/authConfiguration";
import SearchInput from "../../components/user-interface/SearchInput";

function formatJoinedDate(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export default function Users() {
  const [users, setUsers] = useState<UserItem[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let active = true;

    getUsers()
      .then((response) => {
        if (!active) return;
        setUsers(response.data.data ?? []);
        setError("");
      })
      .catch((err) => {
        console.error("Failed to fetch users:", err);
        if (active) {
          setError("Unable to load users. Please try again.");
        }
      })
      .finally(() => {
        if (active) {
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, [reloadKey]);

  const handleRetry = () => {
    setLoading(true);
    setError("");
    setReloadKey((current) => current + 1);
  };

  const filteredUsers = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return users;

    return users.filter((user) =>
      [user.name, user.email, user.authProvider]
        .filter(Boolean)
        .some((value) => String(value).toLowerCase().includes(query)),
    );
  }, [users, search]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-md font-bold text-gray-900 dark:text-white">
            Users
          </h1>
          <p className="text-xs text-gray-500 dark:text-gray-400">
            All registered users in the system ({users.length}).
          </p>
        </div>

        <div className="w-full sm:w-72">
          <SearchInput
            size="sm"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search by name or email..."
            aria-label="Search users"
          />
        </div>
      </div>

      {loading && (
        <p className="py-12 text-center text-sm text-gray-500 dark:text-gray-400">
          Loading users...
        </p>
      )}

      {!loading && error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700 dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-300">
          <p>{error}</p>
          <button
            type="button"
            onClick={handleRetry}
            className="mt-2 font-semibold underline"
          >
            Try again
          </button>
        </div>
      )}

      {!loading && !error && filteredUsers.length === 0 && (
        <div className="rounded-xl border border-dashed border-gray-300 px-6 py-14 text-center dark:border-zinc-700">
          <h2 className="text-base font-semibold text-gray-800 dark:text-gray-100">
            No users found
          </h2>
          <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
            {search.trim()
              ? "Try a different search term."
              : "No users have registered yet."}
          </p>
        </div>
      )}

      {!loading && !error && filteredUsers.length > 0 && (
        <div className="overflow-x-auto rounded-xl border border-gray-200 bg-white shadow-sm dark:border-zinc-800 dark:bg-[#131314]">
          <table className="w-full text-left text-sm">
            <thead className="bg-gray-50 text-xs font-semibold uppercase tracking-wide text-gray-600 dark:bg-zinc-900 dark:text-gray-300">
              <tr>
                <th className="px-4 py-3">User</th>
                <th className="px-4 py-3">Email</th>
                <th className="px-4 py-3">Provider</th>
                <th className="px-4 py-3">Joined</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100 dark:divide-zinc-800">
              {filteredUsers.map((user) => (
                <tr
                  key={user.id}
                  className="hover:bg-gray-50/70 dark:hover:bg-white/5"
                >
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      {user.profileUrl ? (
                        <img
                          src={user.profileUrl}
                          alt={user.name}
                          className="h-8 w-8 rounded-full object-cover ring-1 ring-gray-200 dark:ring-zinc-700"
                        />
                      ) : (
                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-blue-600 text-xs font-semibold text-white">
                          {user.name?.trim()?.charAt(0)?.toUpperCase() || (
                            <UserIcon size={15} />
                          )}
                        </div>
                      )}
                      <span className="font-medium text-gray-900 dark:text-white">
                        {user.name}
                      </span>
                    </div>
                  </td>

                  <td className="px-4 py-3 text-gray-600 dark:text-gray-300">
                    {user.email}
                  </td>

                  <td className="px-4 py-3">
                    <span
                      className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium capitalize ${
                        user.authProvider === "google"
                          ? "bg-blue-100 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300"
                          : "bg-gray-100 text-gray-700 dark:bg-zinc-800 dark:text-gray-300"
                      }`}
                    >
                      {user.authProvider || "local"}
                    </span>
                  </td>

                  <td className="px-4 py-3 text-gray-500 dark:text-gray-400">
                    {formatJoinedDate(user.createdAt)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
