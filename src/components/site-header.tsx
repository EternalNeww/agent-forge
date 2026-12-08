import { authConfigured } from "@/auth";
import { NavBar } from "@/components/nav-bar";
import { getCurrentUser } from "@/lib/auth/current-user";

export async function SiteHeader() {
  const configured = authConfigured();
  const user = configured ? await getCurrentUser() : null;
  return <NavBar configured={configured} user={user} />;
}
