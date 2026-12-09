import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="border-t border-[#E4E7E9] bg-[#113849] text-white">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="grid gap-8 md:grid-cols-12">
          <div className="md:col-span-5">
            <p className="font-heading text-xl font-bold tracking-tight bg-gradient-to-r from-[#F29430] to-[#EC522E] bg-clip-text text-transparent">
              SUNCOAST
            </p>
            <p className="mt-1 text-xs font-medium uppercase tracking-[0.14em] text-[#D7E6E2]">
              Solving Energy. Sustainably.
            </p>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-[#E4E7E9]">
              Rooftop solar design and installation across North and South Goa
              for homeowners, villas, and coastal hospitality properties.
            </p>
          </div>

          <div className="md:col-span-4">
            <h2 className="font-heading text-sm font-semibold uppercase tracking-wider text-[#D7E6E2]">
              Solar Guides
            </h2>
            <ul className="mt-3 space-y-2.5 text-sm">
              <li>
                <Link
                  href="/"
                  className="text-white/90 hover:text-white hover:underline underline-offset-4"
                >
                  Goa Rooftop Solar Overview
                </Link>
              </li>
              <li>
                <Link
                  href="/residential-solar-goa"
                  className="text-white/90 hover:text-white hover:underline underline-offset-4"
                >
                  Home Rooftop Solar &amp; Battery Backup
                </Link>
              </li>
              <li>
                <Link
                  href="/commercial-solar-goa"
                  className="text-white/90 hover:text-white hover:underline underline-offset-4"
                >
                  Solar for Goa Hotels &amp; Resorts
                </Link>
              </li>
            </ul>
          </div>

          <div className="md:col-span-3">
            <h2 className="font-heading text-sm font-semibold uppercase tracking-wider text-[#D7E6E2]">
              Suncoast Goa
            </h2>
            <p className="mt-3 text-sm text-white/90">
              Suncoast Energy Private Limited
              <br />
              Goa, India
            </p>
            <p className="mt-2 text-sm text-[#D7E6E2]">info@suncoastenergy.in</p>
          </div>
        </div>

        <div className="mt-10 border-t border-white/15 pt-6 text-xs leading-relaxed text-[#CFD4D7] space-y-2">
          <p>
            <strong>Illustrative figures notice:</strong> System capacity ranges,
            roof-area rules of thumb, and sample Goa scenarios shown on this
            site are illustrative planning estimates only. Final system sizing,
            Goa Electricity Department (GED) net-metering feasibility, and any
            applicable government subsidy eligibility are confirmed after an
            on-site inspection.
          </p>
          <p>
            Reference photography sourced under Creative Commons licenses via
            Wikimedia Commons (CC BY 4.0 / CC BY-SA 4.0).
          </p>
        </div>
      </div>
    </footer>
  );
}
