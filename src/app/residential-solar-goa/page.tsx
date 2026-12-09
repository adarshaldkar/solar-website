import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowDown, ArrowRight, Battery, Sun, Zap } from "lucide-react";
import { ResidentialExperience } from "@/components/interactive/ResidentialExperience";
import { Breadcrumb } from "@/components/layout/Breadcrumb";

export const metadata: Metadata = {
  title: "Home Rooftop Solar with Battery Backup in Goa | Suncoast Energy",
  description:
    "Compare grid-tied vs. hybrid home rooftop solar with battery backup in Goa. Estimate system size, prepare for a site visit, and book from your phone.",
  alternates: {
    canonical: "/residential-solar-goa",
  },
};

export default function ResidentialSolarPage() {
  return (
    <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12 space-y-12">
      <div>
        <Breadcrumb current="Residential Solar in Goa" />

        <section className="grid gap-8 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-7 space-y-4">
            <span className="inline-block rounded-full bg-[#E6F0ED] px-3 py-1 text-xs font-semibold text-[#086957]">
              For Goa Homeowners &amp; Villas
            </span>
            <h1 className="font-heading text-3xl font-bold leading-tight text-[#113849] sm:text-4xl">
              Home Rooftop Solar &amp; Battery Backup for Goa Homeowners
            </h1>
            <p className="text-base leading-relaxed text-[#405460]">
              Whether you live in an independent villa with Mangalore clay
              tiles or a flat RCC home terrace, rooftop solar lowers monthly Goa
              Electricity Department (GED) bills — and adding the right battery
              keeps essential circuits running when monsoon feeders trip.
            </p>
            <div className="flex flex-wrap gap-3 pt-1">
              <a
                href="#advisor"
                className="min-h-[48px] inline-flex items-center gap-2 rounded-md bg-[#086957] px-5 text-sm font-semibold text-white hover:bg-[#065345]"
              >
                Estimate Home System
                <ArrowDown className="h-4 w-4" aria-hidden="true" />
              </a>
              <a
                href="#site-visit-form"
                className="min-h-[48px] inline-flex items-center gap-2 rounded-md border border-[#113849] px-5 text-sm font-semibold text-[#113849] hover:bg-[#F8FAF9]"
              >
                Request Site Visit
              </a>
            </div>
          </div>

          <div className="lg:col-span-5">
            <figure className="overflow-hidden rounded-xl border border-[#E4E7E9] bg-white">
              <Image
                src="/images/residential-3kw.jpg"
                alt="3 kWp rooftop solar panels mounted on a tropical residential terrace"
                width={1280}
                height={960}
                priority
                className="h-64 w-full object-cover"
              />
              <figcaption className="border-t border-[#E4E7E9] px-4 py-2.5 text-xs text-[#405460]">
                Illustrative 3 kWp terrace setup suitable for coastal Indian
                homes.
              </figcaption>
            </figure>
          </div>
        </section>
      </div>

      {/* Understanding Rooftop Solar + When Battery Backup Helps */}
      <section aria-labelledby="res-options-heading" className="grid gap-6 md:grid-cols-3">
        <article className="rounded-xl border border-[#E4E7E9] bg-white p-5 space-y-2.5">
          <Sun className="h-5 w-5 text-[#F29430]" aria-hidden="true" />
          <h2
            id="res-options-heading"
            className="font-heading text-lg font-bold text-[#113849]"
          >
            1. How Rooftop Solar Offsets GED Bills
          </h2>
          <p className="text-sm leading-relaxed text-[#405460]">
            Solar panels generate DC power during daylight hours, powering your
            fans, fridge, and daytime AC directly. Surplus units export to the
            GED grid via a bi-directional net meter to offset evening grid usage.
          </p>
        </article>

        <article className="rounded-xl border border-[#E4E7E9] bg-white p-5 space-y-2.5">
          <Zap className="h-5 w-5 text-[#086957]" aria-hidden="true" />
          <h2 className="font-heading text-lg font-bold text-[#113849]">
            2. Grid-Tied vs. Subsidy Context
          </h2>
          <p className="text-sm leading-relaxed text-[#405460]">
            If your feeder rarely goes down, a grid-tied system has the lowest
            upfront cost and simplest maintenance. Applicable PM Surya Ghar and
            GEDA residential subsidy eligibility depends on current government
            rules and ALMM/DCR component norms, which we verify at survey.
          </p>
        </article>

        <article className="rounded-xl border border-[#D7E6E2] bg-[#E6F0ED]/50 p-5 space-y-2.5">
          <Battery className="h-5 w-5 text-[#086957]" aria-hidden="true" />
          <h2 className="font-heading text-lg font-bold text-[#113849]">
            3. When Battery Backup Helps
          </h2>
          <p className="text-sm leading-relaxed text-[#233B48]">
            Standard grid-tied inverters shut off automatically during a power
            cut for lineworker safety. Choose a <strong>Hybrid + LFP Battery</strong>{" "}
            setup if your neighborhood faces frequent coastal or monsoon trips
            and you want seamless daytime &amp; evening backup.
          </p>
        </article>
      </section>

      {/* Interactive Advisor + SVG Diagram + Prep Checklist + Site Visit Form */}
      <ResidentialExperience />

      {/* Natural Internal Cross-Link */}
      <aside className="flex flex-col gap-3 rounded-xl border border-[#E4E7E9] bg-[#F8FAF9] p-5 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-[#233B48]">
          Running a boutique hotel, resort, or guesthouse in Goa? Review our
          commercial load and waterproofing guide.
        </p>
        <Link
          href="/commercial-solar-goa"
          className="shrink-0 inline-flex items-center gap-1.5 text-sm font-semibold text-[#086957] hover:underline underline-offset-4"
        >
          Solar installation for Goa hotels &amp; resorts
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </aside>
    </main>
  );
}
