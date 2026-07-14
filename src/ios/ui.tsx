import { Link, useRouter } from "@tanstack/react-router";
import {
  ChevronLeft,
  ChevronRight,
  Home,
  Search as SearchIcon,
  ClipboardList,
  Heart,
  User,
  BookOpen,
  type LucideIcon,
} from "lucide-react";
import { type ReactNode, type ButtonHTMLAttributes, type InputHTMLAttributes, forwardRef } from "react";

/* ============================================================
   iOS Phone Frame — constrains preview to iPhone width
============================================================ */
export function Phone({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen w-full bg-[var(--ios-bg)] flex justify-center">
      <div className="relative w-full max-w-[430px] min-h-screen bg-[var(--ios-bg)] overflow-hidden flex flex-col">
        {children}
      </div>
    </div>
  );
}

/* ============================================================
   Navigation Bars
============================================================ */
export function NavBar({
  title,
  leading,
  trailing,
  showBack,
  backTo,
  large,
}: {
  title?: string;
  leading?: ReactNode;
  trailing?: ReactNode;
  showBack?: boolean;
  backTo?: string;
  large?: boolean;
}) {
  const router = useRouter();
  const back = (
    <button
      onClick={() => (backTo ? router.navigate({ to: backTo }) : router.history.back())}
      className="ios-press flex items-center gap-0.5 -ml-1.5 text-[var(--ios-accent)] font-normal text-[17px]"
      aria-label="Back"
    >
      <ChevronLeft className="w-6 h-6 -mr-1" strokeWidth={2.5} />
      <span>Back</span>
    </button>
  );

  return (
    <div className="sticky top-0 z-40 liquid-glass !rounded-none !border-0 !shadow-none">
      <div className="relative flex items-center justify-between px-4 h-11">
        <div className="flex-1 flex items-center">{leading ?? (showBack ? back : null)}</div>
        {!large && title && (
          <h1 className="absolute left-1/2 -translate-x-1/2 text-[17px] font-semibold text-[var(--ios-label)] truncate max-w-[60%]">
            {title}
          </h1>
        )}
        <div className="flex-1 flex items-center justify-end gap-3">{trailing}</div>
      </div>
      <div className="h-px bg-[var(--ios-separator)] opacity-70" />
    </div>
  );
}


export function LargeTitle({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <div className="px-4 pt-2 pb-3">
      <h1 className="text-[34px] leading-[41px] font-bold tracking-[-0.4px] text-[var(--ios-label)]">{title}</h1>
      {subtitle && <p className="mt-0.5 text-[15px] text-[var(--ios-label-secondary)]">{subtitle}</p>}
    </div>
  );
}

/* ============================================================
   Tab Bar
============================================================ */
type Tab = { to: string; label: string; icon: LucideIcon };
const TABS: Tab[] = [
  { to: "/", label: "Home", icon: Home },
  { to: "/menu", label: "Menu", icon: BookOpen },
  { to: "/orders", label: "Orders", icon: ClipboardList },
  { to: "/favorites", label: "Favorites", icon: Heart },
  { to: "/profile", label: "Profile", icon: User },
];

/**
 * iOS 26 Liquid Glass tab bar:
 *  - Floating, inset pill (not full-width)
 *  - Search lives as a separate circular Liquid Glass "island" to the right
 *  - Selected tab shown in the brand accent
 */
export function TabBar() {
  return (
    <div
      className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[430px] z-40 px-[21px] pointer-events-none"
      style={{ paddingBottom: "max(env(safe-area-inset-bottom), 12px)" }}
    >
      <div className="flex items-center gap-2 pointer-events-auto">
        <nav
          className="flex-1 flex items-stretch justify-around h-[58px] rounded-full liquid-glass"
          aria-label="Primary"
        >
          {TABS.map(({ to, label, icon: Icon }) => (
            <Link
              key={to}
              to={to}
              activeOptions={{ exact: true }}
              className="flex-1 flex flex-col items-center justify-center gap-[2px] ios-press text-[var(--ios-label-secondary)]"
              activeProps={{ className: "flex-1 flex flex-col items-center justify-center gap-[2px] ios-press text-[var(--ios-accent)]" }}
            >
              <Icon className="w-[24px] h-[24px]" strokeWidth={2} />
              <span className="text-[11px] font-medium tracking-[0.05px]">{label}</span>
            </Link>
          ))}
        </nav>
        <Link
          to="/search"
          aria-label="Search"
          className="w-[58px] h-[58px] rounded-full liquid-glass flex items-center justify-center ios-press-scale text-[var(--ios-label)]"
          activeProps={{ className: "w-[58px] h-[58px] rounded-full liquid-glass flex items-center justify-center ios-press-scale text-[var(--ios-accent)]" }}
        >
          <SearchIcon className="w-[22px] h-[22px]" strokeWidth={2.2} />
        </Link>
      </div>
    </div>
  );
}

/* ============================================================
   Scrollable page container (leaves room for tab bar)
============================================================ */
export function Page({ children, hasTabBar = true }: { children: ReactNode; hasTabBar?: boolean }) {
  return (
    <div className={`flex-1 overflow-y-auto ${hasTabBar ? "pb-[104px]" : "pb-4"}`}>
      {children}
    </div>
  );
}

/* ============================================================
   Grouped list (inset)
============================================================ */
export function Section({
  header,
  footer,
  children,
  className = "",
}: {
  header?: ReactNode;
  footer?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section className={`px-4 mb-6 ${className}`}>
      {header && (
        <div className="px-4 pb-1.5 text-[13px] font-normal uppercase tracking-[0.4px] text-[var(--ios-label-secondary)]">
          {header}
        </div>
      )}
      <div className="rounded-[12px] bg-[var(--ios-surface)] overflow-hidden shadow-[0_0.5px_0_var(--ios-separator)]">
        {children}
      </div>
      {footer && (
        <div className="px-4 pt-1.5 text-[13px] text-[var(--ios-label-secondary)] leading-snug">{footer}</div>
      )}
    </section>
  );
}

export function Row({
  leading,
  title,
  subtitle,
  trailing,
  chevron,
  to,
  onClick,
  destructive,
  centered,
}: {
  leading?: ReactNode;
  title: ReactNode;
  subtitle?: ReactNode;
  trailing?: ReactNode;
  chevron?: boolean;
  to?: string;
  onClick?: () => void;
  destructive?: boolean;
  centered?: boolean;
}) {
  const inner = (
    <div className="flex items-center gap-3 pl-4 min-h-[44px]">
      {leading && <div className="flex-shrink-0 flex items-center">{leading}</div>}
      <div className={`flex-1 flex items-center justify-between gap-3 pr-4 py-2.5 ios-hairline last:shadow-none`}>
        <div className={`min-w-0 ${centered ? "text-center w-full" : ""}`}>
          <div className={`text-[17px] leading-[22px] ${destructive ? "text-[var(--ios-accent)]" : "text-[var(--ios-label)]"} ${centered ? "font-normal" : ""} truncate`}>{title}</div>
          {subtitle && <div className="text-[13px] text-[var(--ios-label-secondary)] mt-0.5 truncate">{subtitle}</div>}
        </div>
        {(trailing || chevron) && (
          <div className="flex items-center gap-1.5 flex-shrink-0 text-[var(--ios-label-secondary)] text-[17px]">
            {trailing}
            {chevron && <ChevronRight className="w-[18px] h-[18px] text-[var(--ios-label-tertiary)]" strokeWidth={2.5} />}
          </div>
        )}
      </div>
    </div>
  );
  const cls = "block w-full text-left ios-row-press";
  if (to) return <Link to={to} className={cls}>{inner}</Link>;
  if (onClick) {
    return (
      <div
        role="button"
        tabIndex={0}
        onClick={onClick}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            onClick();
          }
        }}
        className={cls + " cursor-pointer"}
      >
        {inner}
      </div>
    );
  }
  return <div className={cls}>{inner}</div>;
}

/* Row icon tile (SF Symbols-like colored square) */
export function RowIcon({ icon: Icon, tint = "#8E8E93" }: { icon: LucideIcon; tint?: string }) {
  return (
    <div
      className="w-[29px] h-[29px] rounded-[7px] flex items-center justify-center text-white"
      style={{ backgroundColor: tint }}
    >
      <Icon className="w-[18px] h-[18px]" strokeWidth={2.4} />
    </div>
  );
}

/* ============================================================
   Buttons
============================================================ */
export const PrimaryButton = forwardRef<HTMLButtonElement, ButtonHTMLAttributes<HTMLButtonElement>>(
  function PrimaryButton({ className = "", children, ...props }, ref) {
    return (
      <button
        ref={ref}
        {...props}
        className={`w-full h-[50px] rounded-[14px] bg-[var(--ios-accent)] text-white text-[17px] font-semibold ios-press-scale ${className}`}
      >
        {children}
      </button>
    );
  },
);

export function SecondaryButton({ className = "", children, ...props }: ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      {...props}
      className={`w-full h-[50px] rounded-[14px] bg-[var(--ios-fill)] text-[var(--ios-accent)] text-[17px] font-semibold ios-press-scale ${className}`}
    >
      {children}
    </button>
  );
}

/* ============================================================
   Segmented control
============================================================ */
export function Segmented<T extends string>({
  value,
  onChange,
  options,
}: {
  value: T;
  onChange: (v: T) => void;
  options: { value: T; label: string }[];
}) {
  return (
    <div className="relative inline-flex w-full p-[2px] rounded-[9px] bg-[var(--ios-fill)]">
      {options.map((o) => {
        const active = o.value === value;
        return (
          <button
            key={o.value}
            onClick={() => onChange(o.value)}
            className={`flex-1 h-[30px] px-3 rounded-[7px] text-[13px] font-semibold transition-all ${
              active
                ? "bg-[var(--ios-surface)] text-[var(--ios-label)] shadow-[0_3px_8px_rgba(0,0,0,0.12),0_3px_1px_rgba(0,0,0,0.04)]"
                : "text-[var(--ios-label)]"
            }`}
          >
            {o.label}
          </button>
        );
      })}
    </div>
  );
}

/* ============================================================
   Search field (iOS style)
============================================================ */
export const SearchField = forwardRef<HTMLInputElement, InputHTMLAttributes<HTMLInputElement>>(
  function SearchField({ className = "", ...props }, ref) {
    return (
      <div className={`flex items-center gap-2 h-[36px] px-2 rounded-[10px] bg-[var(--ios-fill)] ${className}`}>
        <SearchIcon className="w-[15px] h-[15px] text-[var(--ios-label-secondary)]" strokeWidth={2.5} />
        <input
          ref={ref}
          {...props}
          className="flex-1 bg-transparent outline-none text-[17px] text-[var(--ios-label)] placeholder:text-[var(--ios-label-secondary)]"
        />
      </div>
    );
  },
);

/* ============================================================
   Card (for content-rich lists like pizzas / orders)
============================================================ */
export function Card({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <div className={`rounded-[16px] bg-[var(--ios-surface)] overflow-hidden ${className}`}>
      {children}
    </div>
  );
}
