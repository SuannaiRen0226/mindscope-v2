import { getCurrentUser } from "@/lib/auth";
import { AdminLoginGate } from "@/components/AdminLoginGate";
import { AdminConsoleClient } from "@/components/AdminConsoleClient";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const user = await getCurrentUser();

  if (!user || user.role !== "admin") {
    return <AdminLoginGate currentEmail={user?.email} />;
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <AdminConsoleClient adminEmail={user.email} />
    </div>
  );
}
