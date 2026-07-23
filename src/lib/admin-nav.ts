export const adminNav = [
  {
    id: "overview",
    label: "Overview",
    items: [
      { href: "/admin", label: "Dashboard", icon: "LayoutDashboard" },
      { href: "/admin/analytics", label: "Analytics", icon: "BarChart3" },
    ],
  },
  {
    id: "catalog",
    label: "Catalog",
    items: [
      { href: "/admin/products", label: "All products", icon: "Package" },
      { href: "/admin/products/new", label: "Add product", icon: "PlusSquare" },
      { href: "/admin/categories", label: "Categories", icon: "Tags" },
    ],
  },
  {
    id: "sales",
    label: "Sales",
    items: [
      { href: "/admin/orders", label: "Orders", icon: "ShoppingBag" },
      { href: "/admin/customers", label: "Customers", icon: "Users" },
    ],
  },
  {
    id: "comms",
    label: "Communications",
    items: [
      { href: "/admin/messages", label: "Inbox", icon: "Mail" },
    ],
  },
  {
    id: "system",
    label: "System",
    items: [
      { href: "/admin/settings", label: "Settings", icon: "Settings" },
      { href: "/", label: "View storefront", icon: "Store", external: true },
    ],
  },
] as const;
