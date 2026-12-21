import type { Metadata } from "next";
import { LegalPage, type LegalSection } from "@/features/legal/legal-page";

export const metadata: Metadata = {
  title: "Terms and Conditions",
  description: "Terms for using Grolyx business workspaces, reporting, and subscriptions.",
};

const sections: LegalSection[] = [
  {
    title: "Agreement and scope",
    paragraphs: [
      "These Terms and Conditions (Terms) apply to the Grolyx website and web application at www.grolyx.com (the Service). Grolyx provides business workspaces, daily key performance indicator reporting, and dashboards for business owners and invited business heads. By creating an account, accepting an invitation, or using the Service, you agree to these Terms. If you use Grolyx for a business, you confirm that you are authorized to act for that business.",
    ],
  },
  {
    title: "Accounts and access",
    paragraphs: [
      "Provide accurate account information, keep your sign-in details confidential, and tell us promptly if you believe your account has been accessed without permission. Do not share your account or use another person's account without authorization.",
      "An owner can create and manage business workspaces, configure metrics, invite a business head, and manage that head's access. A business head can view assigned workspaces and submit reports for them. Owners are responsible for choosing who receives invitations and removing access when it is no longer appropriate. Invitation links are intended for the invited person and expire after 48 hours.",
    ],
  },
  {
    title: "Plans, prices, and recurring billing",
    paragraphs: ["Current plans and active business limits are:"],
    bullets: [
      "Grolyx Free: up to 1 active business.",
      "Grolyx Growth: ₹999 per month for up to 3 active businesses.",
      "Grolyx Portfolio: ₹1,499 per month for up to 5 active businesses.",
    ],
  },
  {
    title: "Payments, cancellation, and refunds",
    paragraphs: [
      "Paid plans renew monthly until cancelled. You must authorize recurring charges in Razorpay Checkout. Razorpay processes checkout and recurring payments under its own terms. Grolyx stores the selected plan and subscription identifiers and status, but does not store full payment-card credentials. Paid access starts after Razorpay confirms the subscription.",
      "You can cancel from the billing page. Cancellation takes effect immediately and stops future renewals. Grolyx automatically calculates and initiates a prorated refund for the unused portion of the current paid billing period through Razorpay to the original payment method. Your paid access ends when cancellation is confirmed. Bank and payment-provider processing times may apply. Any refund or consumer rights that cannot be limited by law remain available.",
    ],
  },
  {
    title: "Workspace information and your responsibilities",
    paragraphs: [
      "You retain your rights in business names, metrics, reports, notes, and other information submitted to a workspace (Workspace Data). You permit Grolyx to host, process, display, back up, and transmit Workspace Data as reasonably needed to provide, maintain, protect, and support the Service and meet legal obligations.",
      "You are responsible for having authority to submit Workspace Data and invite users, providing notices or obtaining permissions required from people whose information you enter, and keeping submitted information appropriate and accurate. Do not enter payment-card credentials, health records, or other highly sensitive personal information in KPI fields or notes. Owners are responsible for ensuring that business heads are authorized to see assigned workspace information.",
    ],
  },
  {
    title: "Acceptable use",
    paragraphs: [
      "Use the Service only for lawful business purposes. Do not bypass access controls, access a workspace without permission, interfere with the Service or its security, introduce malicious code, misuse invitations, copy the Service at scale, or use Grolyx to violate another person's rights or applicable law. We may restrict access when reasonably needed to protect users, the Service, or others, or to address a material breach of these Terms.",
    ],
  },
  {
    title: "Grolyx intellectual property",
    paragraphs: [
      "Grolyx and its licensors retain rights in the Service, software, interface, brand, and materials supplied by Grolyx. While your account is active and subject to your plan limits, Grolyx gives you a limited, non-exclusive, non-transferable right to use the Service for your internal business purposes. Do not copy, resell, reverse engineer, or create a competing service from the Service, except where applicable law gives you a right that cannot be waived.",
    ],
  },
  {
    title: "Privacy and service providers",
    paragraphs: [
      "The Grolyx Privacy Policy explains how account, workspace, invitation, billing, and analytics information is handled. The Service currently uses Vercel for hosting and web analytics, MongoDB Atlas for its database, Resend to send business-head invitation emails, and Razorpay for checkout and subscriptions. These providers may process information under their own terms and privacy materials.",
    ],
  },
  {
    title: "Availability and ending use",
    paragraphs: [
      "We may update or temporarily suspend parts of the Service for maintenance, security, legal reasons, or product changes. We do not promise uninterrupted availability or error-free reports. Grolyx is an operational reporting tool, not accounting, financial, legal, safety, or management advice. Reports depend on information entered by users and may be incomplete or inaccurate.",
      "You can stop using Grolyx and request account closure by contacting us. We may suspend or end access for a material breach, security or legal risk, or where required by law. On closure, workspace access may end; data handling is described in the Privacy Policy. Accrued payment obligations and terms that by their nature should continue will survive.",
    ],
  },
  {
    title: "Disclaimers and liability",
    paragraphs: [
      "To the extent permitted by applicable law, the Service is provided as available without a promise of continuous operation or error-free results. Nothing in these Terms excludes a consumer right, remedy, or liability that applicable law does not permit a service provider to exclude or limit.",
    ],
  },
  {
    title: "Changes to these Terms",
    paragraphs: [
      "We may revise these Terms when the Service or legal requirements change. We will post the revised text and update the date on this page. If a change materially affects users, we will provide additional notice where reasonably practicable. Continued use after a revised version takes effect means acceptance to the extent permitted by law.",
    ],
  },
  {
    title: "Governing law and contact",
    paragraphs: [
      "These Terms are intended to be governed by the laws of India, subject to mandatory rights and protections under applicable law. Disputes are subject to courts having jurisdiction in India, without limiting any mandatory consumer forum rights.",
      "Grolyx is operated by Abhiman Tatyabhau Ransing. Operator address: Shikrapur, Taluka Shirur, District Pune, Maharashtra, India. For account, billing, terms, or service questions, contact info.grolyx@gmail.com.",
    ],
  },
];

export default function TermsPage() {
  return <LegalPage title="Terms and Conditions" description="Terms for creating an account and using Grolyx business workspaces and subscriptions." lastUpdated="21 December 2026" sections={sections} />;
}
