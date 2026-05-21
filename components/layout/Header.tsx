"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSession, signOut } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { useCart } from "@/context/cart-context";
import { useCartUi } from "@/context/cart-ui-context";
import { WishlistCount } from "@/components/layout/WishlistCount";
import { LiveSearchResults } from "@/components/layout/LiveSearchResults";
import { SecondaryOfferBar, TopOfferBar } from "@/components/layout/OfferBars";
import { vxNavLinkActiveClass, vxNavLinkClass, vxNavLinkInactiveClass } from "@/lib/storefront-classes";
import { clearRecentViewedStorage } from "@/lib/viluxora-shop-memory";
import { SiteBrandLogo } from "@/components/layout/SiteBrandLogo";
import { dispatchWishlistChanged, WISHLIST_ITEM_ADDED_EVENT } from "@/lib/wishlist-events";
import { MobileNavSheet } from "@/components/layout/MobileNavSheet";

const nav = [
  { href: "/", label: "Home" },
  { href: "/shop", label: "Shop All" },
  { href: "/collections", label: "Collections" },
  { href: "/track-order", label: "Track Order" },
  { href: "/about", label: "About us" },
];

function linkActive(pathname: string, href: string) {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

function IconSearch({ className }: { className?: string }) {
  return (
    <svg className={className} width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden>
      <circle cx="11" cy="11" r="7" stroke="currentColor" strokeWidth="2" />
      <path d="m21 21-4.35-4.35" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

function IconX({ className }: { className?: string }) {
  return (
    <svg className={className} width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path d="M18 6L6 18M6 6l12 12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

function IconUser({ className }: { className?: string }) {
  return (
    <svg className={className} width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden>
      <circle cx="12" cy="8" r="3.5" stroke="currentColor" strokeWidth="2" />
      <path
        d="M5 20c0-4 3.5-6 7-6s7 2 7 6"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}

function IconHeart({ className }: { className?: string }) {
  return (
    <svg className={className} width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"
      />
    </svg>
  );
}

function IconBag({ className }: { className?: string }) {
  return (
    <svg className={className} width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="M6 8h12l-1.2 12H7.2L6 8Z"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path d="M9 8V6a3 3 0 0 1 6 0v2" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

function IconMenu({ className }: { className?: string }) {
  return (
    <svg className={className} width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path d="M4 7h16M4 12h16M4 17h16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

function HeaderSearchButton({ open, onToggle }: { open: boolean; onToggle: () => void }) {
  return (
    <button
      type="button"
      onClick={onToggle}
      className="vx-header-icon-btn text-[var(--vx-accent)]"
      aria-expanded={open}
      aria-haspopup="dialog"
      aria-label="Search products"
      title="Search"
    >
      <IconSearch />
    </button>
  );
}

function NavDesktop({ pathname, className = "" }: { pathname: string; className?: string }) {
  return (
    <nav
      className={`hidden min-w-0 overflow-x-auto lg:block lg:justify-self-center [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden ${className}`}
      aria-label="Main"
    >
      <ul className="flex min-w-max items-center justify-center gap-x-3 xl:gap-x-4">
        {nav.map((l) => {
          const active = linkActive(pathname, l.href);
          return (
            <li key={l.href}>
              <Link
                href={l.href}
                className={`${vxNavLinkClass} ${active ? vxNavLinkActiveClass : vxNavLinkInactiveClass}`}
              >
                {l.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

export function Header() {
  const pathname = usePathname();
  const { data: session } = useSession();
  const { count, clear: clearCart } = useCart();
  const { toggle: toggleCart } = useCartUi();
  const router = useRouter();
  const reduce = useReducedMotion();

  const [navScrolled, setNavScrolled] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQ, setSearchQ] = useState("");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [cartPulse, setCartPulse] = useState(false);
  const [wishPulse, setWishPulse] = useState(false);
  const searchWrapRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  const closeSearch = useCallback(() => setSearchOpen(false), []);
  const resetSearch = useCallback(() => {
    setSearchOpen(false);
    setSearchQ("");
  }, []);

  const handleSignOut = useCallback(async () => {
    clearCart();
    clearRecentViewedStorage();
    window.dispatchEvent(new Event("viluxora-cart-changed"));
    try {
      await fetch("/api/wishlist?all=1", { method: "DELETE" });
    } catch {
      /* offline — session still clears */
    }
    dispatchWishlistChanged({ count: 0 });
    await signOut({ callbackUrl: "/" });
  }, [clearCart]);

  useEffect(() => {
    const onAdded = () => {
      setCartPulse(true);
      window.setTimeout(() => setCartPulse(false), 650);
    };
    window.addEventListener("viluxora-cart-item-added", onAdded);
    return () => window.removeEventListener("viluxora-cart-item-added", onAdded);
  }, []);

  useEffect(() => {
    const onWishAdded = () => {
      setWishPulse(true);
      window.setTimeout(() => setWishPulse(false), 650);
    };
    window.addEventListener(WISHLIST_ITEM_ADDED_EVENT, onWishAdded);
    return () => window.removeEventListener(WISHLIST_ITEM_ADDED_EVENT, onWishAdded);
  }, []);

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!searchOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeSearch();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [searchOpen, closeSearch]);

  useEffect(() => {
    if (!searchOpen) return;
    const onDown = (e: MouseEvent) => {
      if (searchWrapRef.current && !searchWrapRef.current.contains(e.target as Node)) closeSearch();
    };
    const t = window.setTimeout(() => document.addEventListener("mousedown", onDown), 0);
    return () => {
      window.clearTimeout(t);
      document.removeEventListener("mousedown", onDown);
    };
  }, [searchOpen, closeSearch]);

  useEffect(() => {
    if (!searchOpen) return;
    const t = window.setTimeout(() => searchInputRef.current?.focus(), 50);
    return () => window.clearTimeout(t);
  }, [searchOpen]);

  useEffect(() => {
    const onScroll = () => setNavScrolled(window.scrollY > 16);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  function onSearchSubmit(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = searchQ.trim();
    resetSearch();
    router.push(trimmed ? `/shop?q=${encodeURIComponent(trimmed)}` : "/shop");
  }

  const searchTrimmed = searchQ.trim();
  const liveSearchActive = searchOpen && searchTrimmed.length > 0;

  const iconCluster = (
    <>
      <HeaderSearchButton open={searchOpen} onToggle={() => setSearchOpen((v) => !v)} />

      {session?.user ? (
        <Link href="/profile" className="vx-header-icon-btn max-sm:h-9 max-sm:w-9 max-sm:min-h-[2.25rem] max-sm:min-w-[2.25rem]" aria-label="Account" title="Account">
          <IconUser />
        </Link>
      ) : (
        <Link href="/login" className="vx-header-icon-btn max-sm:h-9 max-sm:w-9 max-sm:min-h-[2.25rem] max-sm:min-w-[2.25rem]" aria-label="Log in" title="Log in">
          <IconUser />
        </Link>
      )}

      <motion.span
        className="inline-flex"
        animate={wishPulse && !reduce ? { scale: [1, 1.14, 1] } : { scale: 1 }}
        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      >
        <Link
          href={session?.user ? "/wishlist" : "/login?callbackUrl=/wishlist"}
          className="vx-header-icon-btn max-sm:h-9 max-sm:w-9 max-sm:min-h-[2.25rem] max-sm:min-w-[2.25rem]"
          aria-label="Wishlist"
          title="Wishlist"
        >
          <IconHeart />
          <WishlistCount />
        </Link>
      </motion.span>

      <motion.button
        type="button"
        onClick={() => {
          if (!session?.user) {
            router.push("/login?callbackUrl=/cart");
            return;
          }
          toggleCart();
        }}
        className="vx-header-icon-btn max-sm:h-9 max-sm:w-9 max-sm:min-h-[2.25rem] max-sm:min-w-[2.25rem]"
        aria-label="Shopping bag"
        title="Bag"
        animate={cartPulse && !reduce ? { scale: [1, 1.12, 1] } : { scale: 1 }}
        transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
      >
        <IconBag />
        {count > 0 ? <span className="vx-header-badge">{count > 99 ? "99+" : count}</span> : null}
      </motion.button>
    </>
  );

  const authCluster =
    session?.user ? (
      <>
        {session.user.role === "admin" ? (
          <Link
            href="/admin"
            className="inline-flex shrink-0 rounded-full border border-[#FFD6E8] bg-[#FFF3F8] px-2 py-1.5 text-[10px] font-semibold uppercase tracking-wider text-[#FF3E6C] shadow-[0_6px_20px_rgba(255,79,160,0.12)] transition hover:border-[#FF3E6C]/40 hover:bg-white sm:px-2.5 sm:py-2 sm:text-[11px]"
          >
            Admin
          </Link>
        ) : null}
        <button
          type="button"
          onClick={() => void handleSignOut()}
          className="vx-soft-header-btn shrink-0 whitespace-nowrap rounded-full px-3 py-1.5 text-[10px] font-semibold uppercase tracking-wider sm:px-4 sm:py-2 sm:text-[11px]"
        >
          Sign out
        </button>
      </>
    ) : (
      <>
        <Link
          href="/login"
          className="vx-soft-header-btn hidden shrink-0 whitespace-nowrap rounded-full px-3 py-1.5 text-[10px] font-semibold uppercase tracking-wider sm:inline-flex sm:px-4 sm:py-2 sm:text-[11px]"
        >
          Login
        </Link>
        <Link
          href="/register"
          className="vx-soft-header-btn inline-flex shrink-0 whitespace-nowrap rounded-full px-3 py-1.5 text-[10px] font-semibold uppercase tracking-wider sm:px-4 sm:py-2 sm:text-[11px]"
        >
          Join
        </Link>
      </>
    );

  return (
    <header
      className={`sticky top-0 z-50 transition-[box-shadow,backdrop-filter,background-color] duration-500 ease-out ${
        navScrolled
          ? "bg-white/95 shadow-[0_10px_40px_rgba(0,0,0,0.07)] backdrop-blur-md"
          : "bg-white/55 backdrop-blur-xl"
      }`}
    >
      <TopOfferBar />
      <motion.div
        className={`vx-nav-glass transition-shadow duration-300 ease-out ${navScrolled ? "vx-nav-glass-solid" : ""}`}
        initial={false}
        animate={{ paddingTop: navScrolled ? 10 : 12, paddingBottom: navScrolled ? 10 : 12 }}
        transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
      >
        <div className="mx-auto max-w-7xl pl-[max(0.75rem,env(safe-area-inset-left))] pr-[max(0.75rem,env(safe-area-inset-right))] sm:px-6 lg:px-8">
          <div className="flex flex-col gap-2.5" ref={searchWrapRef}>
          {!searchOpen ? (
            <>
              <div className="flex w-full min-w-0 items-center gap-2 lg:hidden">
                <Link
                  href="/"
                  className="group flex min-w-0 max-w-[min(46vw,10.5rem)] shrink items-center self-center sm:max-w-[min(52vw,12rem)]"
                  aria-label="Vi.Luxora home"
                >
                  <SiteBrandLogo variant="header" />
                </Link>
                <div className="flex min-w-0 flex-1 items-center justify-end gap-0.5 sm:gap-1.5">
                  {iconCluster}
                  {authCluster}
                </div>
              </div>

              <div className="hidden min-h-0 w-full min-w-0 grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-x-6 lg:grid">
                <Link
                  href="/"
                  className="group flex min-w-0 max-w-none shrink-0 items-center justify-self-start"
                  aria-label="Vi.Luxora home"
                >
                  <SiteBrandLogo variant="header" />
                </Link>
                <NavDesktop pathname={pathname} className="min-w-0 justify-self-center" />
                <div className="flex min-w-0 flex-wrap items-center justify-end justify-self-end gap-1 sm:gap-1.5">
                  <div className="flex shrink-0 items-center gap-1 sm:gap-2">{iconCluster}</div>
                  {authCluster}
                </div>
              </div>
            </>
          ) : (
            <div className="grid min-h-0 w-full min-w-0 grid-cols-[minmax(0,1fr)_auto] gap-x-2 gap-y-2 lg:grid-cols-[auto_minmax(0,1fr)_auto] lg:items-center lg:gap-x-6">
              <Link
                href="/"
                className="group col-start-1 row-start-1 flex min-w-0 max-w-[min(46vw,10.5rem)] shrink items-center self-center sm:max-w-[min(52vw,12rem)] lg:max-w-none lg:justify-self-start"
                aria-label="Vi.Luxora home"
              >
                <SiteBrandLogo variant="header" />
              </Link>

              <div className="col-start-2 row-start-1 flex min-w-0 flex-1 items-center justify-end gap-0.5 sm:gap-1.5 lg:hidden">
                {iconCluster}
                {authCluster}
              </div>

              <div className="col-span-2 row-start-2 min-w-0 px-0 sm:px-1 lg:col-span-1 lg:col-start-2 lg:row-start-1 lg:min-w-0 lg:px-1">
                <form
                  onSubmit={onSearchSubmit}
                  className={[
                    "vx-search-field mx-auto flex w-full max-w-3xl items-center gap-1 rounded-2xl border border-[#F0F0F0] bg-white px-4 py-2.5 shadow-[0_10px_30px_rgba(0,0,0,0.05)]",
                    "transition-[transform,opacity] duration-200 ease-out",
                    searchOpen ? "translate-y-0 opacity-100" : "-translate-y-1 opacity-0",
                  ].join(" ")}
                >
                  <input
                    ref={searchInputRef}
                    value={searchQ}
                    onChange={(e) => setSearchQ(e.target.value)}
                    placeholder="Search products"
                    className="min-w-0 flex-1 bg-transparent py-2 text-sm text-[#111111] placeholder:text-[#666666]/55 focus:outline-none"
                  />
                  {searchTrimmed ? (
                    <button
                      type="button"
                      onClick={() => setSearchQ("")}
                      className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-[#666666] transition hover:bg-[#FFF3F8]"
                      aria-label="Clear search"
                      title="Clear"
                    >
                      <IconX />
                    </button>
                  ) : null}
                  <button
                    type="submit"
                    className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-[#666666] transition hover:bg-[#FFF3F8]"
                    aria-label="Search"
                    title="Search"
                  >
                    <IconSearch />
                  </button>
                </form>
              </div>

              <div className="hidden min-w-0 flex-wrap items-center justify-end gap-1 border-t border-[#F0F0F0]/70 pt-2 sm:gap-1.5 lg:col-span-1 lg:col-start-3 lg:row-start-1 lg:flex lg:max-w-none lg:flex-nowrap lg:border-t-0 lg:pt-0">
                <div className="flex shrink-0 items-center gap-1 sm:gap-2">{iconCluster}</div>
                {authCluster}
              </div>
            </div>
          )}

          <div className={searchOpen ? "block" : "hidden"}>
            <LiveSearchResults
              q={searchQ}
              active={liveSearchActive}
              onPickSuggestion={(text) => setSearchQ(text)}
              onClose={resetSearch}
            />
          </div>

          <div className="flex items-center justify-between gap-3 border-t border-[#F0F0F0]/80 pt-2.5 lg:hidden">
            <button
              type="button"
              className="inline-flex items-center gap-2 rounded-full border border-[#F0F0F0] bg-white/90 px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#111111] shadow-sm transition hover:border-[#FFD6E8] hover:bg-[#FFF3F8] hover:text-[#FF3E6C]"
              aria-expanded={mobileMenuOpen}
              aria-haspopup="dialog"
              onClick={() => setMobileMenuOpen(true)}
            >
              <IconMenu />
              Menu
            </button>
            <Link
              href="/shop"
              className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#666666] transition hover:text-[#FF3E6C]"
            >
              Quick shop
            </Link>
          </div>

          </div>
        </div>
      </motion.div>
      <MobileNavSheet
        open={mobileMenuOpen}
        onClose={() => setMobileMenuOpen(false)}
        pathname={pathname}
      />
      <SecondaryOfferBar />
    </header>
  );
}
