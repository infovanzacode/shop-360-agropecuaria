import { Storefront } from "@/components/storefront";
import { getProducts, getSetting } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function Home() {
  const products = (await getProducts()).filter((p) => p.available);
  const wa = (await getSetting("wa_number")) || "5493515929043";
  return <Storefront products={products} wa={wa} />;
}
