"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Store, ShoppingCart, CreditCard, ChevronRight, Home } from "lucide-react";
import { useTranslation } from "../lib/useTranslation";

export default function ShopBreadcrumb() {
  const { t, isLoading } = useTranslation();
  const pathname = usePathname();

  const breadcrumbItems = [
    {
      name: t("nav.home"),
      href: "/",
      icon: Home,
      active: pathname === "/"
    },
    {
      name: t("nav.shop"),
      href: "/shop",
      icon: Store,
      active: pathname === "/shop"
    },
    {
      name: t("nav.cart"),
      href: "/cart",
      icon: ShoppingCart,
      active: pathname === "/cart"
    },
    {
      name: t("shopPage.checkoutNav"),
      href: "/checkout",
      icon: CreditCard,
      active: pathname === "/checkout"
    }
  ];

  // Determine which items to show based on current page
  let visibleItems = [];
  if (pathname === "/shop") {
    visibleItems = [breadcrumbItems[0], breadcrumbItems[1]];
  } else if (pathname === "/cart") {
    visibleItems = [breadcrumbItems[0], breadcrumbItems[1], breadcrumbItems[2]];
  } else if (pathname === "/checkout") {
    visibleItems = [breadcrumbItems[0], breadcrumbItems[1], breadcrumbItems[2], breadcrumbItems[3]];
  } else {
    return null;
  }

  if (isLoading) return null;

  return (
    <nav className="mb-4 sm:mb-6" aria-label={visibleItems.map(item => item.name).join(" / ")}>
      <div className="flex items-center gap-1.5 flex-wrap px-1 py-2">
        {visibleItems.map((item, index) => (
          <div key={item.name} className="flex items-center gap-1.5">
            {index > 0 && (
              <ChevronRight aria-hidden="true" className="h-3.5 w-3.5 shrink-0 text-gray-400" />
            )}
            {item.active ? (
              <div aria-current="page" className="flex items-center gap-1 px-1.5 py-1.5 text-gray-950 text-sm font-semibold sm:px-3">
                <item.icon aria-hidden="true" className="hidden h-3.5 w-3.5 shrink-0 sm:block" />
                <span>{item.name}</span>
              </div>
            ) : (
              <Link
                href={item.href}
                className="flex min-h-11 items-center gap-1 px-1.5 text-sm font-medium text-gray-600 underline-offset-4 hover:text-gray-900 hover:underline sm:px-3"
              >
                <item.icon aria-hidden="true" className="hidden h-3.5 w-3.5 shrink-0 sm:block" />
                <span>{item.name}</span>
              </Link>
            )}
          </div>
        ))}
      </div>
    </nav>
  );
}
