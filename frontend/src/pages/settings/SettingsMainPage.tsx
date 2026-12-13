import { Moon, Sun } from "lucide-react";
import { ThemeToggle } from "../../utils/theme-toggle";

export default function SettingsMainPage() {
    return (
        <div className=" flex w-full flex-col gap-6 py-4 text-slate-900 dark:text-zinc-100">
            <div>
                <h1 className="text-2xl font-bold">Settings</h1>
                <p className="mt-1 text-sm text-slate-600 dark:text-zinc-400">Manage your account settings and preferences.</p>
            </div>

            <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
                <div className="flex flex-wrap items-center justify-between gap-5">
                    <div className="flex items-start gap-3">
                        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300">
                            <Moon size={18} />
                        </span>
                        <div>
                            <h2 className="text-sm font-semibold">Appearance</h2>
                            <p className="mt-1 text-xs text-slate-500 dark:text-zinc-400">Choose light or dark theme for CampusCluster.</p>
                        </div>
                    </div>
                    <div className="flex items-center gap-3">
                        <Sun size={16} className="text-amber-500" aria-hidden="true" />
                        <ThemeToggle />
                        <Moon size={16} className="text-blue-400" aria-hidden="true" />
                    </div>
                </div>
            </section>
        </div>
    );
}
