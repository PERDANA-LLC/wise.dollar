import { currentUser } from "@/lib/auth";
import { getPlan } from "@/lib/db";
import { PlanProvider } from "@/components/PlanProvider";

export const dynamic = "force-dynamic";

export default async function PlanLayout({ children }: { children: React.ReactNode }) {
  const user = await currentUser();
  const initial = user ? await getPlan(user.id) : null;
  return (
    <div className="wrap">
      <PlanProvider initial={initial} loggedIn={!!user}>{children}</PlanProvider>
    </div>
  );
}
