import { Link } from "wouter";
import { Navigation } from "@/components/navigation";
import { Footer } from "@/components/footer";
import { GradientButton } from "@/components/ui/gradient-button";
import { AuroraBackground } from "@/components/ui/aurora-background";
import {
  PageTransition,
  HeroTextReveal,
  HeroLine,
  ScrollReveal,
  StaggerChildren,
  StaggerItem,
} from "@/components/motion";
import {
  ShieldCheck,
  Lock,
  Server,
  Database,
  Timer,
  Mail,
  ArrowRight,
  BookOpen,
  CheckCircle,
} from "lucide-react";
import { usePageMeta } from "@/lib/use-page-meta";

export default function Security() {
  usePageMeta(
    "Trust & Security",
    "How Groovy Security secures its own products: SOC 2 in progress, encryption in transit and at rest, each company's data kept separate on every deployment tier, audit logging, and a 48-hour critical patch commitment."
  );

  const pillars = [
    {
      icon: ShieldCheck,
      title: "Compliance Program",
      items: [
        "SOC 2 in progress",
        "Security-first development lifecycle",
        "NVIDIA Inception program member",
        "Documented threat models for our products",
      ],
    },
    {
      icon: Lock,
      title: "Encryption Everywhere",
      items: [
        "TLS for all data in transit",
        "Encryption at rest for databases and storage",
        "Managed key services (KMS) for key material",
        "Platform-native credential storage on endpoints",
      ],
    },
    {
      icon: Server,
      title: "Isolated Customer Data",
      items: [
        "On every tier, each company has its own database, database login, storage, encryption key and secrets",
        "No company can see another company's data, including on the Standard shared tier and Plus shared tier",
        "A Standard Groovy Security hosted deployment runs one company on its own stack",
        "A Client hosted deployment runs in your own cloud account",
        "Private networking for inference workloads",
      ],
    },
    {
      icon: Database,
      title: "Data Ownership & Audit",
      items: [
        "Your data stays yours: exportable on request",
        "Audit trails for policy decisions and admin changes",
        "SIEM/SOC delivery of security events",
        "Sensitive content excluded from system logs",
      ],
    },
    {
      icon: Timer,
      title: "Vulnerability Management",
      items: [
        "Critical patches shipped within 48 hours",
        "Continuous vulnerability scanning of cloud workloads and container images",
        "Coordinated disclosure welcomed",
      ],
    },
    {
      icon: Mail,
      title: "Report a Concern",
      items: [
        "Raise a concern (conduct, ethics, fraud or security): support@groovysec.com",
        "Security vulnerability reports: security@groovysec.com",
        "Acknowledgement target: 2 business days",
        "Good-faith research will never be penalized",
        "Encrypted channels available on request",
      ],
    },
  ];

  return (
    <PageTransition>
      <AuroraBackground variant="bluegreen" className="min-h-screen">
        <Navigation />

        {/* Hero */}
        <section className="pt-32 pb-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <HeroTextReveal>
              <HeroLine>
                <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold mb-6 leading-tight tracking-tight text-[#0F1B2D]">
                  Trust & Security
                </h1>
              </HeroLine>
              <HeroLine>
                <p className="text-lg text-[#51617A] max-w-2xl mx-auto leading-relaxed">
                  We're a security company, so we hold our own products to the
                  standard we'd demand from any vendor. Here's how Groovy
                  Security protects your data across Whiteout AI and Secure AI
                  Skills.
                </p>
              </HeroLine>
            </HeroTextReveal>

            <ScrollReveal delay={0.4}>
              <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 mt-8 text-sm text-[#6E7B8C]">
                {[
                  "SOC 2 in progress",
                  "Encryption in transit & at rest",
                  "48-hour critical patch commitment",
                ].map((item) => (
                  <span key={item} className="flex items-center">
                    <CheckCircle className="w-3.5 h-3.5 text-[#2E7D32] mr-1.5" />
                    {item}
                  </span>
                ))}
              </div>
            </ScrollReveal>
          </div>
        </section>

        {/* Pillars */}
        <section className="pb-24">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <StaggerChildren className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {pillars.map((pillar) => {
                const Icon = pillar.icon;
                return (
                  <StaggerItem key={pillar.title}>
                    <div className="h-full p-8 bg-white rounded-xl border border-[#0F1B2D]/10 shadow-[0_1px_2px_rgba(15,27,45,0.05),0_12px_32px_rgba(15,27,45,0.07)] hover:border-[#0F1B2D]/20 hover:shadow-[0_2px_4px_rgba(15,27,45,0.06),0_16px_40px_rgba(15,27,45,0.10)] transition-all duration-300">
                      <div className="w-10 h-10 bg-[#1A5FB4]/10 border border-[#1A5FB4]/25 rounded-lg flex items-center justify-center mb-4">
                        <Icon className="w-5 h-5 text-[#1A5FB4]" />
                      </div>
                      <h3 className="text-lg font-bold text-[#0F1B2D] mb-4">{pillar.title}</h3>
                      <ul className="space-y-2.5">
                        {pillar.items.map((item) => (
                          <li key={item} className="flex items-start text-sm text-[#51617A]">
                            <CheckCircle className="w-4 h-4 text-[#2E7D32] mr-2.5 flex-shrink-0 mt-0.5" />
                            {item}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </StaggerItem>
                );
              })}
            </StaggerChildren>
          </div>
        </section>

        {/* CTA */}
        <section className="pb-24">
          <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <ScrollReveal>
              <h2 className="text-3xl lg:text-4xl font-bold text-[#0F1B2D] mb-6 tracking-tight">
                Questions for Our Security Team?
              </h2>
              <p className="text-lg text-[#51617A] mb-10 max-w-xl mx-auto">
                Security questionnaires, architecture reviews, or compliance
                mapping requests, we're happy to walk through any of it.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Link href="/demo">
                  <GradientButton variant="blue">
                    Schedule a Consultation
                    <ArrowRight className="w-4 h-4 ml-2" />
                  </GradientButton>
                </Link>
                <Link href="/whiteout-ai/security-whitepaper">
                  <GradientButton variant="white">
                    <BookOpen className="w-4 h-4 mr-2" />
                    Product Whitepaper
                  </GradientButton>
                </Link>
              </div>
            </ScrollReveal>
          </div>
        </section>

        <Footer />
      </AuroraBackground>
    </PageTransition>
  );
}
