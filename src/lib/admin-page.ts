import { redirect } from "next/navigation";
import { getCurrentUser, isAdminEmail } from "./auth";

export async function requireAdminPage() {
  const user = await getCurrentUser();
  if (!user || user.role !== "ADMIN" || !isAdminEmail(user.email)) {
    redirect("/login?error=admin_access_required");
  }
  return user;
}
