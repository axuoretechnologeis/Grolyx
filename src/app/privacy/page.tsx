import type { Metadata } from "next";
import { LegalPage, type LegalSection } from "@/features/legal/legal-page";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "How Grolyx handles account, workspace, billing, and analytics information.",
};

const sections: LegalSection[] = [
  {
    title: "Information covered by this policy",
    paragraphs: [
      "This Privacy Policy explains how Grolyx handles information when you visit www.grolyx.com or use its business workspaces and dashboards. It covers account owners, invited business heads, and people who contact us.",
      "Depending on how you use Grolyx, information may include your name and email address, sign-in credentials in protected form, account role, business name and profile details, workspace metrics, reports and notes, invitation and access records, subscription plan and payment status, and messages sent to support. Do not put payment-card details or highly sensitive personal information in workspace fields.",
    ],
  },
  {
    title: "How information is used",
    bullets: [
      "Create and secure accounts, authenticate users, and provide role-based workspace access.",
      "Store and display business profiles, configured metrics, and submitted reports.",
      "Send business-head invitations and service messages, and respond to support requests.",
      "Create and manage subscriptions, confirm payment status, and handle billing questions.",
      "Maintain, troubleshoot, protect, and improve the Service and meet applicable legal obligations.",
    ],
  },
  {
    title: "Service providers and sharing",
    paragraphs: [
      "Grolyx uses service providers to operate the Service: Vercel for hosting and web analytics, MongoDB Atlas for database hosting, Resend for invitation email delivery, and Razorpay for checkout and subscription payments. They process information as needed to provide their services and under their own terms and privacy materials.",
      "Workspace owners control who they invite and what business information they enter. Grolyx may disclose information when required by law, to protect users or the Service, or to address security or fraud. Grolyx does not sell personal information for money.",
    ],
  },
  {
    title: "Analytics and cookies",
    paragraphs: [
      "Grolyx uses Vercel Web Analytics to understand visits and improve the public website. Vercel describes this product as cookie-free; analytics may include page views, referrer, approximate location, browser, operating system, and device information. Vercel's analytics documentation says its visitor hash is discarded after 24 hours. The app may also use essential browser storage needed for sign-in and security.",
    ],
  },
  {
    title: "Security and retention",
    paragraphs: [
      "Grolyx uses access controls and service-provider safeguards intended to protect information. No online service can guarantee absolute security. Keep your password private and contact us promptly if you suspect unauthorized account access.",
      "Information is kept while needed to provide the Service, administer an account or subscription, resolve disputes, maintain security, and meet legal obligations. When information is no longer needed, it may be deleted or de-identified where reasonably practicable. Backups and records held by providers may take additional time to expire under their retention processes.",
    ],
  },
  {
    title: "Your choices and requests",
    paragraphs: [
      "You can update some account and workspace information in Grolyx and can ask us to correct or delete information, close an account, or answer a privacy question by emailing info.grolyx@gmail.com. We may need to verify the request and may retain information where required or permitted by law. Owners should contact their workspace owner about business data managed within that workspace.",
      "Grolyx intends to handle personal information in line with applicable Indian privacy law, including provisions of the Digital Personal Data Protection Act, 2023, as and when they apply. Rights and procedures may depend on the law in force and the person's circumstances.",
    ],
  },
  {
    title: "Children and policy changes",
    paragraphs: [
      "Grolyx is a business service and is not designed for children. We may update this policy as the Service or legal requirements change. The updated version and its date will be posted on this page.",
    ],
  },
  {
    title: "Contact",
    paragraphs: [
      "Grolyx is operated by Abhiman Tatyabhau Ransing. Operator address: Shikrapur, Taluka Shirur, District Pune, Maharashtra, India. For privacy requests or questions, email info.grolyx@gmail.com.",
    ],
  },
];

export default function PrivacyPage() {
  return <LegalPage title="Privacy Policy" description="How Grolyx collects, uses, stores, and shares information when you use the website and business workspaces." lastUpdated="21 December 2026" sections={sections} />;
}
