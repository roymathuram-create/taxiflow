// app/page.tsx
import { redirect } from "next/navigation";

export default function RootPage() {
  // Middleware handles role-based redirect; this is a fallback
  redirect("/login");
}
