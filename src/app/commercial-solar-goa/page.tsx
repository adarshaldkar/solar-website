import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowDown, ArrowRight, Building2, Droplets, Fuel } from "lucide-react";
import { CommercialExperience } from "@/components/interactive/CommercialExperience";
import { Breadcrumb } from "@/components/layout/Breadcrumb";

export const metadata: Metadata = {
  title: "Solar Installation for Hotels & Resorts in Goa | Suncoast",
  description:
    "Cut daytime AC and diesel generator costs with commercial solar installation for hotels and resorts in Goa. Built for coastal weather and minimal guest disruption.",
  alternates: {
    canonical: "/commercial-solar-goa",
  },
};

export default function CommercialSolarPage() {
  return (
    <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12 space-y-12">
      <div>
        <Breadcrumb current="Hotels & Resorts Solar in Goa" />

        <section className="grid gap-8 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-7 space-y-4">
            <span className="inline-block rounded-full bg-[#FFF7ED] px-3 py-1 text-xs font-semibold text-[#9A3412] border border-[#FED7AA]">
              For Goa Boutique Hotels, Resorts &amp; Guesthouses
            </span>
            <h1 className="font-heading text-3xl font-bold leading-tight text-[#113849] sm:text-4xl">
              Rooftop Solar Installation for Hotels &amp; Resorts in Goa
            </h1>
            <p className="text-base leading-relaxed text-[#405460]">
              Hospitality properties burn their heaviest electricity during sunny
              hours — split/VRV air conditioning, pool pumps, kitchens, and
              laundry. Suncoast engineers commercial solar systems around
              waterproofing integrity, zero guest disruption, and safe diesel
              generator (DG) integration.
            </p>
            <div className="flex flex-wrap gap-3 pt-1">
              <a
                href="#explorer"
                className="min-h-[48px] inline-flex items-center gap-2 rounded-md bg-[#086957] px-5 text-sm font-semibold text-white hover:bg-[#065345]"
              >
                Explore Resort Load Sizing
                <ArrowDown className="h-4 w-4" aria-hidden="true" />
              </a>
              <a
                href="#site-visit-form"
                className="min-h-[48px] inline-flex items-center gap-2 rounded-md border border-[#113849] px-5 text-sm font-semibold text-[#113849] hover:bg-[#F8FAF9]"
              >
                Book Facility Assessment
              </a>
            </div>
          </div>

          <div className="lg:col-span-5">
            <figure className="overflow-hidden rounded-xl border border-[#E4E7E9] bg-white">
              <Image
                src="/images/hero-solar-rooftop.jpg"
                alt="Solar PV arrays installed across multiple flat roofs of a hospitality property overlooking a swimming pool"
                width={1280}
                height={853}
                priority
                className="h-64 w-full object-cover"
              />
              <figcaption className="border-t border-[#E4E7E9] px-4 py-2.5 text-xs text-[#405460]">
                Illustrative commercial hospitality array utilizing multiple wing
                rooftops without occupying guest areas.
              </figcaption>
            </figure>
          </div>
        </section>
      </div>

      {/* Why Hospitality Matches Solar */}
      <section aria-labelledby="hosp-pillars-heading" className="grid gap-6 md:grid-cols-3">
        <article className="rounded-xl border border-[#E4E7E9] bg-white p-5 space-y-2.5">
          <Building2 className="h-5 w-5 text-[#086957]" aria-hidden="true" />
          <h2
            id="hosp-pillars-heading"
            className="font-heading text-lg font-bold text-[#113849]"
          >
            Daytime Load Alignment
          </h2>
          <p className="text-sm leading-relaxed text-[#405460]">
            Unlike homes that sit empty midday, Goa hotels consume power
            continuously between 9 AM and 4 PM for chiller/VRV cooling, laundry,
            and pool circulation — consuming solar power directly on site.
          </p>
        </article>

        <article className="rounded-xl border border-[#E4E7E9] bg-white p-5 space-y-2.5">
          <Droplets className="h-5 w-5 text-[#113849]" aria-hidden="true" />
          <h2 className="font-heading text-lg font-bold text-[#113849]">
            Monsoon Waterproofing First
          </h2>
          <p className="text-sm leading-relaxed text-[#405460]">
            We evaluate slab waterproofing before suggesting ballasted or
            sealed pedestal mounts, protecting guest-wing ceilings from coastal
            monsoon leaks.
          </p>
        </article>

        <article className="rounded-xl border border-[#E4E7E9] bg-white p-5 space-y-2.5">
          <Fuel className="h-5 w-5 text-[#EC522E]" aria-hidden="true" />
          <h2 className="font-heading text-lg font-bold text-[#113849]">
            Safe DG Synchronization
          </h2>
          <p className="text-sm leading-relaxed text-[#405460]">
            Properties running backup diesel generators need reverse-power
            protection so rooftop solar never back-feeds into an active DG
            alternator during grid blackouts.
          </p>
        </article>
      </section>

      {/* Interactive Commercial Explorer + Facility Manager FAQ + Site Visit Form */}
      <CommercialExperience />

      {/* Natural Internal Cross-Link */}
      <aside className="flex flex-col gap-3 rounded-xl border border-[#E4E7E9] bg-[#F8FAF9] p-5 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-[#233B48]">
          Evaluating solar for a private home or villa instead? Compare
          grid-tied and battery backup options for homeowners.
        </p>
        <Link
          href="/residential-solar-goa"
          className="shrink-0 inline-flex items-center gap-1.5 text-sm font-semibold text-[#086957] hover:underline underline-offset-4"
        >
          Home rooftop solar with battery backup in Goa
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </aside>
    </main>
  );
}
