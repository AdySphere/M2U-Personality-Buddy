import { isDemoMode } from "@/lib/config";

export function DemoBanner() {
  if (!isDemoMode) return null;
  return (
    <div className="bg-amber-100 px-4 py-1.5 text-center text-xs font-medium text-amber-950">
      Demo mode: data is stored locally on this server and Supabase is not connected. Don't enter real personal information.
    </div>
  );
}
