import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { CheckCircle2, Package, Truck, Home as HomeIcon, Phone as PhoneIcon, MessageSquare, Navigation } from "lucide-react";
import { Phone, NavBar, Page, Section, Row } from "@/ios/ui";

export const Route = createFileRoute("/tracking")({ component: TrackingPage });

const STEPS = [
  { label: "Order confirmed", time: "6:42 PM", icon: CheckCircle2, done: true },
  { label: "Preparing in the kitchen", time: "6:45 PM", icon: Package, done: true },
  { label: "Out for delivery", time: "6:58 PM", icon: Truck, done: true, active: true },
  { label: "Arriving at your door", time: "~7:12 PM", icon: HomeIcon, done: false },
];

function TrackingPage() {
  // Animate the car along the route
  const [t, setT] = useState(0.35);
  useEffect(() => {
    let raf = 0;
    let dir = 1;
    const tick = () => {
      setT((prev) => {
        let next = prev + dir * 0.0015;
        if (next > 0.95) { next = 0.95; dir = -1; }
        if (next < 0.05) { next = 0.05; dir = 1; }
        return next;
      });
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  // Cubic bezier from start (start) → destination
  const P0 = { x: 40, y: 320 };
  const P1 = { x: 180, y: 120 };
  const P2 = { x: 220, y: 320 };
  const P3 = { x: 380, y: 80 };
  const bezier = (u: number) => {
    const x =
      (1 - u) ** 3 * P0.x + 3 * (1 - u) ** 2 * u * P1.x + 3 * (1 - u) * u * u * P2.x + u ** 3 * P3.x;
    const y =
      (1 - u) ** 3 * P0.y + 3 * (1 - u) ** 2 * u * P1.y + 3 * (1 - u) * u * u * P2.y + u ** 3 * P3.y;
    const dx =
      3 * (1 - u) ** 2 * (P1.x - P0.x) + 6 * (1 - u) * u * (P2.x - P1.x) + 3 * u * u * (P3.x - P2.x);
    const dy =
      3 * (1 - u) ** 2 * (P1.y - P0.y) + 6 * (1 - u) * u * (P2.y - P1.y) + 3 * u * u * (P3.y - P2.y);
    return { x, y, angle: (Math.atan2(dy, dx) * 180) / Math.PI };
  };
  const car = bezier(t);

  return (
    <Phone>
      <NavBar title="Order #A-2831" showBack />
      <Page hasTabBar={false}>
        {/* Uber Eats-style map */}
        <div className="mx-4 mt-3 rounded-[20px] overflow-hidden bg-[#E8EEF3] relative h-64 shadow-[0_4px_16px_rgba(0,0,0,0.08)]">
          {/* Base map tile look */}
          <div
            className="absolute inset-0"
            style={{
              background:
                "linear-gradient(180deg, #EAF1F5 0%, #DDE7EE 100%)",
            }}
          />
          {/* Streets */}
          <svg className="absolute inset-0 w-full h-full" viewBox="0 0 400 340" preserveAspectRatio="xMidYMid slice">
            {/* Parks / blocks */}
            <rect x="0" y="0" width="120" height="90" fill="#D9E8D3" />
            <rect x="280" y="180" width="120" height="90" fill="#D9E8D3" />
            <rect x="150" y="240" width="90" height="100" fill="#E4EAD8" />
            {/* Water */}
            <path d="M 0 300 Q 80 280 160 310 T 400 320 L 400 340 L 0 340 Z" fill="#C7DDEA" />
            {/* Roads — wide */}
            <g stroke="#FFFFFF" strokeLinecap="round" fill="none">
              <path d="M -10 100 L 410 90" strokeWidth="14" />
              <path d="M -10 200 L 410 210" strokeWidth="14" />
              <path d="M 90 -10 L 100 350" strokeWidth="14" />
              <path d="M 260 -10 L 270 350" strokeWidth="14" />
              <path d="M 200 -10 Q 220 160 340 340" strokeWidth="10" />
            </g>
            {/* Road center lines */}
            <g stroke="#EEF2F5" strokeLinecap="round" fill="none" strokeDasharray="4 6">
              <path d="M -10 100 L 410 90" strokeWidth="1" />
              <path d="M -10 200 L 410 210" strokeWidth="1" />
              <path d="M 90 -10 L 100 350" strokeWidth="1" />
              <path d="M 260 -10 L 270 350" strokeWidth="1" />
            </g>

            {/* Route path — halo + solid */}
            <path
              d={`M ${P0.x} ${P0.y} C ${P1.x} ${P1.y}, ${P2.x} ${P2.y}, ${P3.x} ${P3.y}`}
              stroke="#000"
              strokeOpacity="0.12"
              strokeWidth="8"
              strokeLinecap="round"
              fill="none"
            />
            <path
              d={`M ${P0.x} ${P0.y} C ${P1.x} ${P1.y}, ${P2.x} ${P2.y}, ${P3.x} ${P3.y}`}
              stroke="var(--ios-accent)"
              strokeWidth="4.5"
              strokeLinecap="round"
              fill="none"
            />

            {/* Destination pin */}
            <g transform={`translate(${P3.x} ${P3.y})`}>
              <circle r="10" fill="white" />
              <circle r="7" fill="var(--ios-accent)" />
            </g>
            {/* Origin (restaurant) */}
            <g transform={`translate(${P0.x} ${P0.y})`}>
              <circle r="10" fill="white" />
              <circle r="6" fill="#111" />
            </g>
          </svg>

          {/* Animated car */}
          <div
            className="absolute"
            style={{
              left: `${(car.x / 400) * 100}%`,
              top: `${(car.y / 340) * 100}%`,
              transform: `translate(-50%, -50%)`,
            }}
          >
            <div className="relative">
              {/* pulse */}
              <span className="absolute inset-0 -m-2 rounded-full bg-[var(--ios-accent)]/25 animate-ping" />
              <div
                className="relative w-9 h-9 rounded-full bg-white shadow-[0_4px_12px_rgba(0,0,0,0.25)] flex items-center justify-center"
                style={{ transform: `rotate(${car.angle}deg)` }}
              >
                <Navigation className="w-4 h-4 text-[var(--ios-accent)] fill-[var(--ios-accent)]" strokeWidth={0} />
              </div>
            </div>
          </div>

          {/* Attribution-ish label */}
          <div className="absolute bottom-2 right-2 text-[10px] text-[var(--ios-label-secondary)] bg-white/70 backdrop-blur px-1.5 py-0.5 rounded">
            Live tracking
          </div>
        </div>

        {/* ETA card */}
        <div className="px-4 pt-4">
          <div className="rounded-[16px] bg-[var(--ios-surface)] p-4 flex items-center gap-4">
            <div className="min-w-0">
              <div className="text-[13px] font-medium uppercase tracking-wide text-[var(--ios-label-secondary)]">Arriving in</div>
              <div className="text-[34px] font-bold tracking-[-0.5px] leading-none mt-1">12 min</div>
              <div className="text-[13px] text-[var(--ios-label-secondary)] mt-1">Estimated 7:12 PM</div>
            </div>
            <div className="ml-auto flex items-center gap-2">
              <button className="w-11 h-11 rounded-full bg-[var(--ios-fill)] flex items-center justify-center ios-press-scale" aria-label="Call">
                <PhoneIcon className="w-5 h-5 text-[var(--ios-accent)]" />
              </button>
              <button className="w-11 h-11 rounded-full bg-[var(--ios-fill)] flex items-center justify-center ios-press-scale" aria-label="Message">
                <MessageSquare className="w-5 h-5 text-[var(--ios-accent)]" />
              </button>
            </div>
          </div>
        </div>

        {/* Timeline */}
        <div className="px-4 pt-6">
          <div className="text-[13px] font-normal uppercase tracking-[0.4px] text-[var(--ios-label-secondary)] pl-4 pb-2">Timeline</div>
          <div className="rounded-[16px] bg-[var(--ios-surface)] p-4">
            {STEPS.map((s, i) => (
              <div key={s.label} className="flex gap-3">
                <div className="flex flex-col items-center">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center ${s.done ? "bg-[var(--ios-accent)] text-white" : "bg-[var(--ios-fill)] text-[var(--ios-label-tertiary)]"}`}>
                    <s.icon className="w-4 h-4" strokeWidth={2.5} />
                  </div>
                  {i < STEPS.length - 1 && <div className={`w-0.5 flex-1 my-1 ${s.done ? "bg-[var(--ios-accent)]" : "bg-[var(--ios-fill)]"}`} />}
                </div>
                <div className="flex-1 pb-4">
                  <div className={`text-[17px] font-semibold ${s.done ? "text-[var(--ios-label)]" : "text-[var(--ios-label-secondary)]"}`}>{s.label}</div>
                  <div className="text-[13px] text-[var(--ios-label-secondary)]">{s.time}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <Section header="Courier" className="pt-6">
          <Row
            leading={
              <img src="https://i.pravatar.cc/80?img=32" className="w-10 h-10 rounded-full object-cover" alt="Marco" />
            }
            title="Marco · Vespa"
            subtitle="License NY-4831"
            chevron
            onClick={() => {}}
          />
        </Section>
      </Page>
    </Phone>
  );
}
