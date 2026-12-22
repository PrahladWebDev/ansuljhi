import Link from "next/link";
import { requireAdminPage } from "@/lib/auth";
import Importer from "@/components/Importer";
export const dynamic = "force-dynamic";
export default async function P() {
  await requireAdminPage();
  return <><p><Link href="/admin">Back to office</Link></p><h1 className="title">Add a case file</h1><p className="lead">Choose one or more .json files. Each is checked, its pictures are downloaded, and it is saved as a draft for you to review.</p><Importer /></>;
}
