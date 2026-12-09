import { headers } from "next/headers";
import { notFound } from "next/navigation";
import { areRequestHeadersLocal, isDevEnvironment } from "@/lib/admin-guard";
import { getFullContentBundle } from "@/lib/content";
import { AdminWorkspace } from "./components/AdminWorkspace";

export const dynamic = "force-dynamic";

export default function AdminPage() {
  if (!isDevEnvironment()) {
    notFound();
  }

  const hdrs = headers();
  if (!areRequestHeadersLocal(hdrs)) {
    notFound();
  }

  const initialBundle = getFullContentBundle();

  return <AdminWorkspace initialBundle={initialBundle} />;
}
