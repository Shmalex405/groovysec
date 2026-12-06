import React from "react";
import { PageTransition } from "@/components/motion";
import { Navigation } from "@/components/navigation";
import { Footer } from "@/components/footer";
import { usePageMeta } from "@/lib/use-page-meta";

type Subprocessor = {
  name: string;
  purpose: string;
  data: string;
  location: string;
};

const SUBPROCESSORS: Subprocessor[] = [
  {
    name: "Amazon Web Services, Inc.",
    purpose: "Hosting, database, storage, keys, inference servers, logging",
    data: "All customer personal data in Groovy-hosted deployments",
    location:
      "The hosting region chosen by the customer: United States or Sweden (EU). Backup copies stay in the same area: a second US region for US data, and Ireland (EU) for EU data.",
  },
  {
    name: "Resend, Inc.",
    purpose: "Transactional and alert email",
    data: "Names and email addresses, and alert text that can quote a prompt",
    location: "United States",
  },
  {
    name: "Google LLC (Google Workspace)",
    purpose: "Support mailbox",
    data: "Support requests",
    location: "United States",
  },
];

export default function Subprocessors() {
  usePageMeta(
    "Sub-processors",
    "The sub-processors Groovy Security uses to provide the Whiteout AI platform."
  );
  return (
    <PageTransition>
    <Navigation />
    <main className="min-h-screen text-[#0F1B2D] px-6 pt-32 pb-20">
      {/* Header */}
      <div className="max-w-4xl mx-auto text-center mb-12 border-b border-[#0F1B2D]/10 pb-10">
        <h1 className="text-4xl font-bold text-[#0F1B2D]">Sub-processors</h1>
        <p className="text-[#51617A] text-sm mt-2">
          Last updated 6 December 2026
        </p>
      </div>

      <div className="max-w-4xl mx-auto space-y-8 text-left">
        <section>
          <p className="text-[#51617A]">
            Groovy Security uses the sub-processors below to provide the
            Whiteout AI platform. Before we add or replace a sub-processor, we
            give customers at least 30 days’ notice by updating this page and
            emailing each customer’s administrative contact. Customers can
            object on reasonable data protection grounds during that period.
          </p>
        </section>

        {/* Sub-processor list. Scrolls inside its own box on narrow screens
            so the page itself never scrolls sideways. */}
        <section>
          <div className="overflow-x-auto rounded-xl border border-[#0F1B2D]/10">
            <table className="w-full min-w-[40rem] text-sm text-left">
              <thead className="bg-[#0F1B2D]/[0.04]">
                <tr className="border-b border-[#0F1B2D]/10">
                  <th scope="col" className="px-4 py-3 font-semibold text-[#0F1B2D]">
                    Sub-processor
                  </th>
                  <th scope="col" className="px-4 py-3 font-semibold text-[#0F1B2D]">
                    Purpose
                  </th>
                  <th scope="col" className="px-4 py-3 font-semibold text-[#0F1B2D]">
                    Customer data it receives
                  </th>
                  <th scope="col" className="px-4 py-3 font-semibold text-[#0F1B2D]">
                    Location
                  </th>
                </tr>
              </thead>
              <tbody>
                {SUBPROCESSORS.map((row) => (
                  <tr
                    key={row.name}
                    className="border-b border-[#0F1B2D]/10 last:border-0 align-top"
                  >
                    <th scope="row" className="px-4 py-3 font-medium text-[#0F1B2D]">
                      {row.name}
                    </th>
                    <td className="px-4 py-3 text-[#51617A]">{row.purpose}</td>
                    <td className="px-4 py-3 text-[#51617A]">{row.data}</td>
                    <td className="px-4 py-3 text-[#51617A]">{row.location}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section>
          <p className="text-[#51617A] mb-3">
            No AI model provider receives customer personal data unless the
            customer turns on vendor AI chat for its organization, which is off
            by default. Compliance checks always use a model Groovy Security
            hosts.
          </p>
          <p className="text-[#51617A]">
            Client-hosted deployments run in the customer’s own cloud account,
            and the customer decides which providers they use. Questions about
            this list can be sent to the contact address on our{" "}
            <a
              href="/privacy-policy"
              className="text-[#1A5FB4] underline hover:text-[#164F96]"
            >
              privacy policy
            </a>
            .
          </p>
        </section>
      </div>
    </main>
    <Footer />
    </PageTransition>
  );
}
