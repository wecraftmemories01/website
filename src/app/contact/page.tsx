import ContactPage from "@/components/ContactPage";

import { publicUrl } from "@/lib/seo";
export const metadata = {
    alternates: { canonical: publicUrl("/contact") },
    title: "Contact Us | WeCraftMemories Handmade Gifts & Support",
    description: "Contact WeCraftMemories for questions about handmade crochet gifts, orders, or support. We’re happy to help with inquiries about our handcrafted products.",
};

export default function Page() {
    return <ContactPage />;
}