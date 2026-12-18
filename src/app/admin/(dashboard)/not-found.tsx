import Link from "next/link";

import { getAdminContext } from "@/admin/locale";
import { IconSearch } from "@/components/admin/Icons";
import { buttonClass } from "@/components/admin/Ui";

/** Reached by `notFound()` — a deleted record, or a mistyped id. */
export default async function DashboardNotFound() {
  const { dict } = await getAdminContext();

  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center px-6 text-center">
      <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-full bg-fg/[0.06] text-fg-subtle">
        <IconSearch />
      </div>

      <h1 className="font-display text-[1.5rem] text-fg">
        {dict.errors.notFound}
      </h1>
      <p className="mt-2 max-w-md text-[0.9375rem] leading-relaxed text-fg-muted">
        {dict.errors.notFoundBody}
      </p>

      <Link href="/" className={buttonClass("secondary", "md", "mt-5")}>
        {dict.errors.backToDashboard}
      </Link>
    </div>
  );
}
