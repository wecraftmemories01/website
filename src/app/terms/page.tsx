import TermsAndConditions from "@/components/TermsAndConditions";

import { publicUrl } from "@/lib/seo";
export const metadata = {
    alternates: { canonical: publicUrl("/terms") },
    title: "Terms & Conditions | WeCraftMemories",
    description:
        "Read the Terms and Conditions for using WeCraftMemories. Learn about our policies for orders, payments, shipping, and use of our handmade crochet gift store.",
};

export default function Page() {
    return <TermsAndConditions />;
}