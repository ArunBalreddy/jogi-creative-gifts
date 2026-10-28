import CartDrawer from "@/components/cart/CartDrawer";
import CartProvider from "@/components/cart/CartProvider";
import FloatingWhatsApp from "@/components/FloatingWhatsApp";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import { site } from "@/content/site";
import { getCatalog } from "@/lib/catalog";

export default async function ShopLayout({ children }: LayoutProps<"/">) {
  const { settings, categories } = await getCatalog();
  return (
    <CartProvider whatsapp={settings.whatsapp} siteUrl={site.url}>
      <Header announcement={settings.announcement} />
      <main className="flex-1">{children}</main>
      <Footer categories={categories} whatsapp={settings.whatsapp} />
      <FloatingWhatsApp />
      <CartDrawer />
    </CartProvider>
  );
}
