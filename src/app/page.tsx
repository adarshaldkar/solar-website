import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, CheckCircle2, Compass, ShieldCheck, Sun } from "lucide-react";
import { HomeStartingPointFinder } from "@/components/interactive/HomeStartingPointFinder";

export const metadata: Metadata = {
  title: "Suncoast Energy | Rooftop Solar Company in Goa for Homes & Resorts",
  description:
    "Suncoast Energy designs and installs rooftop solar systems in Goa for homeowners and hospitality properties. Find your starting point and request a site visit.",
  alternates: {
    canonical: "/",
  },
};

export default function HomePage() {
  const localBusinessJsonLd = {
    "@context": "https://schema.org",
    "@type": "HomeAndConstructionBusiness",
    name: "Suncoast Energy Private Limited",
    areaServed: "Goa, India",
    email: "info@suncoastenergy.in",
    description:
      "Rooftop solar company in Goa designing and installing solar systems for homes and hospitality businesses.",
  };

  return (
    <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12 space-y-14">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(localBusinessJsonLd) }}
      />

      {/* Hero Section */}
      <section className="grid gap-8 lg:grid-cols-12 lg:items-center">
        <div className="lg:col-span-6 space-y-5">
          <span className="inline-flex items-center gap-2 rounded-full bg-[#E6F0ED] px-3 py-1 text-xs font-semibold text-[#086957]">
            <Sun className="h-3.5 w-3.5 text-[#EC522E]" aria-hidden="true" />
            Goa Residential &amp; Hospitality Solar
          </span>

          <h1 className="font-heading text-3xl font-bold leading-tight text-[#113849] sm:text-4xl lg:text-[42px]">
            Rooftop Solar Engineered for Goa&apos;s Homes and Businesses
          </h1>

          <p className="text-base leading-relaxed text-[#405460]">
            As a dedicated rooftop solar company in Goa, Suncoast Energy
            designs and installs weather-ready solar systems tailored to local
            homes, villas, and coastal hospitality properties — from roof
            inspection to Goa Electricity Department (GED) net metering.
          </p>

          <div className="flex flex-col gap-3 pt-1 sm:flex-row">
            <Link
              href="/residential-solar-goa"
              className="min-h-[48px] inline-flex items-center justify-center gap-2 rounded-md bg-[#086957] px-5 text-sm font-semibold text-white hover:bg-[#065345]"
            >
              For Homeowners
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link
              href="/commercial-solar-goa"
              className="min-h-[48px] inline-flex items-center justify-center gap-2 rounded-md border border-[#113849] bg-white px-5 text-sm font-semibold text-[#113849] hover:bg-[#F8FAF9]"
            >
              For Hotels &amp; Resorts
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <ul className="grid gap-2 pt-2 text-sm text-[#233B48] sm:grid-cols-2">
            <li className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-[#086957]" aria-hidden="true" />
              GED net-metering &amp; GEDA process guidance
            </li>
            <li className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-[#086957]" aria-hidden="true" />
              Monsoon-conscious mounting &amp; coastal hardware
            </li>
          </ul>
        </div>

        {/* Two Real Property + Solar Visuals */}
        <div className="lg:col-span-6 grid gap-4 sm:grid-cols-2">
          <figure className="overflow-hidden rounded-xl border border-[#E4E7E9] bg-white">
            <Image
              src="/images/residential-3kw.jpg"
              alt="Rooftop solar panels on a coastal Indian residential home surrounded by palm trees"
              width={1280}
              height={960}
              priority
              className="h-52 w-full object-cover"
            />
            <figcaption className="border-t border-[#E4E7E9] px-3.5 py-2.5 text-xs text-[#405460]">
              <strong className="text-[#113849]">Residential example:</strong> 3
              kWp coastal home terrace array (illustrative reference)
            </figcaption>
          </figure>

          <figure className="overflow-hidden rounded-xl border border-[#E4E7E9] bg-white">
            <Image
              src="/images/hero-solar-rooftop.jpg"
              alt="Hospitality property with rooftop solar arrays installed above guest rooms and swimming pool"
              width={1280}
              height={853}
              priority
              className="h-52 w-full object-cover"
            />
            <figcaption className="border-t border-[#E4E7E9] px-3.5 py-2.5 text-xs text-[#405460]">
              <strong className="text-[#113849]">Hospitality example:</strong>{" "}
              Multi-wing commercial array over resort courtyard (illustrative
              reference)
            </figcaption>
          </figure>
        </div>
      </section>

      {/* Two Property Starting-Point Cards */}
      <section aria-labelledby="paths-heading" className="space-y-5">
        <div className="max-w-2xl">
          <h2
            id="paths-heading"
            className="font-heading text-2xl font-bold text-[#113849]"
          >
            Choose Your Starting Point
          </h2>
          <p className="mt-1 text-sm text-[#405460]">
            Homes and commercial hospitality properties have very different load
            curves, roof constraints, and backup needs. Pick your track below.
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          <article className="flex flex-col justify-between rounded-xl border border-[#E4E7E9] bg-white p-6">
            <div className="space-y-3">
              <span className="inline-block rounded bg-[#E6F0ED] px-2.5 py-1 text-xs font-semibold text-[#086957]">
                Track 01 · Residential Solar
              </span>
              <h3 className="font-heading text-xl font-bold text-[#113849]">
                Independent Homes, Villas &amp; Apartments
              </h3>
              <p className="text-sm leading-relaxed text-[#405460]">
                Understand how grid-tied net metering offsets monthly GED
                bills, when adding LFP battery backup actually makes sense for
                feeder cuts, and what to keep ready before our survey.
              </p>
            </div>
            <div className="mt-6 pt-4 border-t border-[#E4E7E9]">
              <Link
                href="/residential-solar-goa"
                className="inline-flex items-center gap-2 text-sm font-semibold text-[#086957] hover:underline underline-offset-4"
              >
                Explore home rooftop solar &amp; battery options
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </article>

          <article className="flex flex-col justify-between rounded-xl border border-[#E4E7E9] bg-white p-6">
            <div className="space-y-3">
              <span className="inline-block rounded bg-[#FFF7ED] px-2.5 py-1 text-xs font-semibold text-[#9A3412]">
                Track 02 · Commercial Hospitality
              </span>
              <h3 className="font-heading text-xl font-bold text-[#113849]">
                Boutique Hotels, Resorts &amp; Guesthouses
              </h3>
              <p className="text-sm leading-relaxed text-[#405460]">
                Built around the questions hotel owners and facility managers
                ask: roof waterproofing, guest-friendly phased installation,
                diesel generator (DG) synchronization, and daytime AC offsets.
              </p>
            </div>
            <div className="mt-6 pt-4 border-t border-[#E4E7E9]">
              <Link
                href="/commercial-solar-goa"
                className="inline-flex items-center gap-2 text-sm font-semibold text-[#086957] hover:underline underline-offset-4"
              >
                Explore solar for Goa hotels &amp; resorts
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </article>
        </div>
      </section>

      {/* Interactive Triage Widget */}
      <HomeStartingPointFinder />

      {/* 3-Step Local Delivery Process */}
      <section aria-labelledby="process-heading" className="space-y-5">
        <h2
          id="process-heading"
          className="font-heading text-2xl font-bold text-[#113849]"
        >
          How Suncoast Takes You from Enquiry to Clean Power
        </h2>
        <div className="grid gap-4 md:grid-cols-3">
          {[
            {
              icon: Compass,
              step: "01 · On-Site Roof & Load Survey",
              text: "We inspect terrace waterproofing or clay-tile framing, afternoon palm shading, and your latest GED electricity bill.",
            },
            {
              icon: ShieldCheck,
              step: "02 · Engineering & GED Paperwork",
              text: "We size a grid-tied or hybrid system to your sanctioned load and guide GEDA/GED net-metering feasibility.",
            },
            {
              icon: Sun,
              step: "03 · Weather-Ready Installation",
              text: "Clean conduit routing, corrosion-conscious coastal mounting, and commissioning walkthrough before handover.",
            },
          ].map((item) => (
            <div
              key={item.step}
              className="rounded-xl border border-[#E4E7E9] bg-[#F8FAF9] p-5"
            >
              <item.icon
                className="h-5 w-5 text-[#086957]"
                aria-hidden="true"
              />
              <h3 className="mt-3 font-heading text-base font-bold text-[#113849]">
                {item.step}
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-[#405460]">
                {item.text}
              </p>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
