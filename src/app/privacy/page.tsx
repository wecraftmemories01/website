import PrivacyAndPolicy from "@/components/PrivacyAndPolicy";

import { publicUrl } from "@/lib/seo";
export const metadata = {
    alternates: { canonical: publicUrl("/privacy") },
    title: "Privacy Policy | WeCraftMemories",
    description:
        "Read the WeCraftMemories Privacy Policy to learn how we collect, use, and protect your personal information when you shop handmade crochet gifts and handcrafted decor on our website.",
};

export default function Page() {
    return <PrivacyAndPolicy />;
}