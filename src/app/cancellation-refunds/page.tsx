import type { Metadata } from "next";
import { LegalPage, type LegalSection } from "@/features/legal/legal-page";

export const metadata: Metadata = {
  title: "Cancellation and Refund Policy",
  description: "How Grolyx subscriptions are cancelled and unused paid time is refunded.",
};

const sections: LegalSection[] = [
  {
    title: "Cancel a subscription",
    paragraphs: [
      "You can cancel from the billing area of your Grolyx account. Cancellation takes effect immediately, stops future renewals, and ends access to paid features. The account moves to the applicable free plan, subject to that plan's limits.",
    ],
  },
  {
    title: "Automatic refund for unused time",
    paragraphs: [
      "When a paid subscription is cancelled, Grolyx automatically calculates and initiates a prorated refund for the unused portion of the current paid billing period through Razorpay to the original payment method. Bank and payment-provider processing times may apply. If you do not see the refund, contact info.grolyx@gmail.com from the account email address. Do not send full card details or authentication codes.",
      "This policy does not limit refund or consumer rights that applicable law makes mandatory.",
    ],
  },
  {
    title: "Plan prices",
    bullets: [
      "Grolyx Free: up to 1 active business.",
      "Grolyx Growth: ₹999 per month for up to 3 active businesses.",
      "Grolyx Portfolio: ₹1,499 per month for up to 5 active businesses.",
    ],
  },
  {
    title: "Questions",
    paragraphs: ["Grolyx is operated by Abhiman Tatyabhau Ransing. Operator address: Shikrapur, Taluka Shirur, District Pune, Maharashtra, India. For cancellation or refund help, contact info.grolyx@gmail.com."],
  },
];

export default function CancellationRefundsPage() {
  return <LegalPage title="Cancellation and Refund Policy" description="How Grolyx subscription cancellation and automatic refunds for unused paid time work." lastUpdated="21 December 2026" sections={sections} />;
}
