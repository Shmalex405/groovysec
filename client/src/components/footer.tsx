import { Link } from "wouter";
import { ScrollReveal } from "@/components/motion";
import { GroovyLogo } from "./groovy-logo";

type LinkItem = {
  label: string;
  href: string;
  external?: boolean;
};

const footerLinks: Record<string, LinkItem[]> = {
  "Whiteout AI": [
    { label: "Overview", href: "/" },
    { label: "How it works", href: "/platform" },
    { label: "Agents & connectors", href: "/platform/agents" },
    { label: "Live Evidence", href: "/live-evidence" },
    { label: "Product tour", href: "/tour" },
    { label: "Pricing", href: "/pricing" },
  ],
  Products: [
    { label: "Whiteout AI", href: "/" },
    { label: "Maestro", href: "/maestro" },
    // TEMP: Skills page unpublished 2026-07-16 — restore to relist in footer.
    // { label: "Secure AI Skills", href: "/skills" },
    // TEMP: Downloads page unpublished 2026-09-17 — restore to relist in footer.
    // { label: "Downloads", href: "/download" },
    { label: "Documentation", href: "/docs", external: false },
  ],
  Solutions: [
    { label: "Government & Public Sector", href: "/whiteout-ai/government" },
    { label: "Academic Integrity", href: "/whiteout-ai/academic-integrity" },
    { label: "Data Loss Prevention", href: "/solutions/data-loss-prevention" },
    { label: "Regulated & Compliance", href: "/solutions/compliance" },
  ],
  Resources: [
    { label: "News & Research", href: "/resources" },
    { label: "Talks", href: "/talks" },
    { label: "Blog", href: "/blog" },
    { label: "Security Whitepaper", href: "/whiteout-ai/security-whitepaper" },
    { label: "System Status", href: "/status" },
  ],
  Company: [
    { label: "About", href: "/about" },
    { label: "Partners", href: "/partners" },
    { label: "Partner Portal", href: "https://partners.groovysec.com" },
    { label: "Contact", href: "/contact" },
    { label: "Trust & Security", href: "/security" },
    { label: "Privacy Policy", href: "/privacy-policy" },
    { label: "Terms of Service", href: "/terms-of-service" },
    { label: "Sub-processors", href: "/subprocessors" },
  ],
};

export function Footer() {
  return (
    <ScrollReveal>
      <footer className="relative bg-white border-t border-[#0F1B2D]/10 overflow-hidden">


        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-x-8 gap-y-10">
            <div className="col-span-2 md:col-span-3 lg:col-span-1 space-y-4">
              <GroovyLogo />
              <p className="text-[#51617A] text-sm leading-relaxed mt-4">
                Securing AI. Automating Security. Enterprise-grade cybersecurity
                products for the AI era.
              </p>
            </div>

            {Object.entries(footerLinks).map(([category, links]) => (
              <div key={category}>
                <h4 className="text-xs font-semibold uppercase tracking-[0.18em] text-[#6E7B8C] mb-5">
                  {category}
                </h4>
                <ul className="space-y-3">
                  {links.map((link) => (
                    <li key={link.label}>
                      {link.external !== undefined && link.external === false && link.href.startsWith("/docs") ? (
                        <a
                          href={link.href}
                          className="text-sm text-[#51617A] hover:text-[#1A5FB4] transition-colors duration-300 flex items-center group"
                        >
                          <span className="w-0 group-hover:w-2 h-px bg-[#1A5FB4] mr-0 group-hover:mr-2 transition-all duration-300" />
                          {link.label}
                        </a>
                      ) : link.href.startsWith("/") ? (
                        <Link
                          href={link.href}
                          className="text-sm text-[#51617A] hover:text-[#1A5FB4] transition-colors duration-300 flex items-center group"
                        >
                          <span className="w-0 group-hover:w-2 h-px bg-[#1A5FB4] mr-0 group-hover:mr-2 transition-all duration-300" />
                          {link.label}
                        </Link>
                      ) : (
                        <a
                          href={link.href}
                          target={link.external ? "_blank" : undefined}
                          rel={link.external ? "noopener noreferrer" : undefined}
                          className="text-sm text-[#51617A] hover:text-[#1A5FB4] transition-colors duration-300 flex items-center group"
                        >
                          <span className="w-0 group-hover:w-2 h-px bg-[#1A5FB4] mr-0 group-hover:mr-2 transition-all duration-300" />
                          {link.label}
                        </a>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          <div className="mt-12 pt-8 border-t border-[#0F1B2D]/10 space-y-8">
            {/* NVIDIA Inception Program membership */}
            <div className="flex flex-col items-center text-center gap-3">
              <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#6E7B8C]">
                Proud Member Of
              </span>
              <a
                href="https://www.nvidia.com/en-us/startups/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="NVIDIA Inception Program member"
                className="inline-block opacity-90 hover:opacity-100 transition-opacity duration-300"
              >
                {/* White badge artwork needs a dark ground to stay legible on paper */}
                <span className="inline-flex items-center bg-[#0B1218] rounded-md px-2.5 py-1.5">
                  <img
                    src="/nvidia-inception-white.png"
                    alt="NVIDIA Inception Program"
                    className="h-10 w-auto"
                    loading="lazy"
                  />
                </span>
              </a>
            </div>

            {/* Bottom bar */}
            <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
            <div className="space-y-1 text-center sm:text-left">
              <p className="text-xs text-[#6E7B8C]">
                &copy; 2026 Groovy Security. All rights reserved.
              </p>
              <p className="text-xs text-[#6E7B8C]">
                Raise a concern (conduct, ethics, fraud or security):{" "}
                <a
                  href="mailto:support@groovysec.com"
                  className="text-[#51617A] underline hover:text-[#1A5FB4] transition-colors duration-300"
                >
                  support@groovysec.com
                </a>
              </p>
            </div>
            <div className="flex items-center gap-4">
<a
                href="https://bsky.app/profile/groovysecurity.bsky.social"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#51617A] hover:text-[#1A5FB4] transition-colors duration-300"
                aria-label="Bluesky"
              >
                <svg width="20" height="18" viewBox="0 0 600 530" fill="currentColor">
                  <path d="m135.72 44.03c66.496 49.921 138.02 151.14 164.28 205.46 26.262-54.316 97.782-155.54 164.28-205.46 47.98-36.021 125.72-63.892 125.72 24.795 0 17.712-10.155 148.79-16.111 170.07-20.703 73.984-96.144 92.854-163.25 81.433 117.3 19.964 147.14 86.092 82.697 152.22-122.39 125.59-175.91-31.511-189.63-71.766-2.514-7.3797-3.6904-10.832-3.7077-7.8964-0.0174-2.9357-1.1937 0.51669-3.7077 7.8964-13.72 40.255-67.24 197.36-189.63 71.766-64.444-66.128-34.605-132.26 82.697-152.22-67.108 11.421-142.55-7.4491-163.25-81.433-5.9562-21.282-16.111-152.36-16.111-170.07 0-88.687 77.742-60.816 125.72-24.795z" />
                </svg>
              </a>
              <a
                href="https://www.linkedin.com/company/groovy-security/"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#51617A] hover:text-[#1A5FB4] transition-colors duration-300"
                aria-label="LinkedIn"
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 01-2.063-2.065 2.064 2.064 0 112.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
                </svg>
              </a>
            </div>
            </div>
          </div>
        </div>
      </footer>
    </ScrollReveal>
  );
}
