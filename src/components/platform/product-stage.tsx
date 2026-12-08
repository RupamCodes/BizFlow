'use client';

import * as React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowUpRight, Check, QrCode, Sparkles, UtensilsCrossed } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { cn } from '@/lib/cn';
import { formatInrFromPaise } from '@/lib/currency';
import { AnimatedNumber } from '@/components/motion/kinetic-primitives';

export interface ProductStageProps {
  qrSvgPathData: string;
  qrModuleCount: number;
  qrDestinationUrl: string;
}

type StageTabKey = 'menu' | 'journal' | 'qr';

interface DemoPreviewDish {
  id: string;
  name: string;
  category: string;
  pricePaise: number;
  dietary: string;
  initialAvailable: boolean;
}

const STAGE_PREVIEW_DISHES: readonly DemoPreviewDish[] = [
  {
    id: 'preview-dosa',
    name: 'Mylari Butter & Coconut Set Dosa',
    category: 'Fermented & Griddle',
    pricePaise: 32000,
    dietary: 'Veg · GF',
    initialAvailable: true,
  },
  {
    id: 'preview-fish',
    name: 'Kundapura Curry-Leaf Catch',
    category: 'Coastal Hearth & Mains',
    pricePaise: 68000,
    dietary: 'Non-Veg · GF',
    initialAvailable: true,
  },
  {
    id: 'preview-kaapi',
    name: 'Chikmagalur Single-Estate Filter Kaapi',
    category: 'Specialty Coffee & Chai',
    pricePaise: 21000,
    dietary: 'Veg · Signature',
    initialAvailable: true,
  },
];

const STAGE_TABS: ReadonlyArray<{
  key: StageTabKey;
  index: string;
  label: string;
  subtitle: string;
}> = [
  {
    key: 'menu',
    index: '01',
    label: 'Catalog Workbench',
    subtitle: 'Live availability & INR pricing',
  },
  {
    key: 'journal',
    index: '02',
    label: 'Dining Journal',
    subtitle: 'Editorial restaurant website',
  },
  {
    key: 'qr',
    index: '03',
    label: 'QR Signage Studio',
    subtitle: 'Local SVG/PNG table export',
  },
];

const QR_PRESET_TAGS = [
  'Table 04 · Courtyard',
  'Host Desk · Entrance',
  'Takeaway Card',
] as const;

export function ProductStage({
  qrSvgPathData,
  qrModuleCount,
  qrDestinationUrl,
}: ProductStageProps) {
  const reduced = useReducedMotion();
  const [activeTab, setActiveTab] = React.useState<StageTabKey>('menu');
  const [availabilityMap, setAvailabilityMap] = React.useState<Record<string, boolean>>({
    'preview-dosa': true,
    'preview-fish': true,
    'preview-kaapi': true,
  });
  const [selectedTag, setSelectedTag] = React.useState<string>(QR_PRESET_TAGS[0]);

  const availableCount = Object.values(availabilityMap).filter(Boolean).length;

  const toggleDish = (id: string) => {
    setAvailabilityMap((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <section
      aria-label="Interactive BizFlow product capabilities"
      className="overflow-hidden rounded-[var(--radius-lg)] border border-[var(--border-strong)] bg-[#141715] text-[#F4F1EA] shadow-[var(--shadow-overlay)]"
    >
      {/* Architectural Tab Bar */}
      <div className="flex flex-col justify-between gap-4 border-b border-white/12 px-5 py-4 sm:px-7 lg:flex-row lg:items-center">
        <div className="flex items-center gap-3">
          <span
            className="inline-block size-2 rounded-full bg-[#72C496]"
            aria-hidden="true"
          />
          <span className="font-[family-name:var(--font-mono)] text-[11px] tracking-[0.14em] text-[#F4F1EA]/70 uppercase">
            Live Interactive Stage · Saffron &amp; Salt Demo
          </span>
        </div>

        <div
          role="tablist"
          aria-label="Workspace modules"
          className="grid grid-cols-1 gap-1.5 sm:grid-cols-3"
        >
          {STAGE_TABS.map((tab) => {
            const active = activeTab === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveTab(tab.key)}
                className={cn(
                  'relative cursor-pointer rounded-[var(--radius-md)] px-3.5 py-2 text-left transition-colors',
                  active
                    ? 'text-[#141715]'
                    : 'text-[#F4F1EA]/75 hover:bg-white/6 hover:text-[#F4F1EA]'
                )}
              >
                {active ? (
                  <motion.span
                    layoutId="platform-stage-tab"
                    transition={{
                      duration: reduced ? 0 : 0.24,
                      ease: [0.16, 1, 0.3, 1],
                    }}
                    className="absolute inset-0 rounded-[var(--radius-md)] bg-[#F4F1EA]"
                  />
                ) : null}
                <span className="relative z-10 flex items-center gap-2 text-xs font-semibold">
                  <span
                    className={cn(
                      'font-[family-name:var(--font-mono)] text-[10px]',
                      active ? 'text-[#C84B28]' : 'text-[#72C496]'
                    )}
                  >
                    {tab.index}
                  </span>
                  <span>{tab.label}</span>
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Interactive Stage Canvas */}
      <div className="min-h-[420px] p-5 sm:p-8 lg:p-10">
        <AnimatePresence mode="wait">
          {activeTab === 'menu' ? (
            <motion.div
              key="menu"
              role="tabpanel"
              initial={reduced ? false : { opacity: 0, clipPath: 'inset(0 0 8% 0)' }}
              animate={{ opacity: 1, clipPath: 'inset(0 0 0% 0)' }}
              exit={reduced ? undefined : { opacity: 0 }}
              transition={{ duration: 0.26, ease: [0.16, 1, 0.3, 1] }}
              className="grid gap-8 lg:grid-cols-12 lg:items-center"
            >
              <div className="space-y-5 lg:col-span-5">
                <div className="inline-flex items-center gap-2 rounded-[var(--radius-sm)] border border-white/15 bg-white/5 px-2.5 py-1 font-[family-name:var(--font-mono)] text-[11px] text-[#72C496]">
                  <UtensilsCrossed className="size-3" aria-hidden="true" />
                  <span>Menu Manager Simulation</span>
                </div>
                <h2 className="font-[family-name:var(--font-display)] text-3xl leading-[1.06] font-semibold tracking-[-0.03em] sm:text-4xl">
                  Toggle service availability in real time.
                </h2>
                <p className="text-sm leading-relaxed text-[#F4F1EA]/75">
                  Try toggling any plate on the right. Inside the full dashboard, edits
                  recalculate kitchen readiness across Overview and Menu Manager in
                  browser memory with ₹ paise precision.
                </p>
                <div className="flex items-center gap-6 border-t border-white/12 pt-4">
                  <div>
                    <p className="font-[family-name:var(--font-mono)] text-[10px] tracking-[0.12em] text-[#F4F1EA]/55 uppercase">
                      Sample Ready
                    </p>
                    <p className="mt-1 font-[family-name:var(--font-display)] text-2xl font-semibold">
                      <AnimatedNumber value={availableCount} /> / 3
                    </p>
                  </div>
                  <Link
                    href="/dashboard/menu"
                    className="ml-auto inline-flex items-center gap-1.5 rounded-[var(--radius-md)] bg-[#C84B28] px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#b24020]"
                  >
                    <span>Open Menu Manager</span>
                    <ArrowUpRight className="size-3.5" aria-hidden="true" />
                  </Link>
                </div>
              </div>

              <div className="space-y-3 lg:col-span-7">
                {STAGE_PREVIEW_DISHES.map((dish, idx) => {
                  const isAvailable = availabilityMap[dish.id] ?? true;
                  return (
                    <div
                      key={dish.id}
                      className={cn(
                        'flex flex-wrap items-center justify-between gap-4 rounded-[var(--radius-md)] border px-4 py-3.5 transition-colors sm:px-5',
                        isAvailable
                          ? 'border-white/14 bg-[#1C211E]'
                          : 'border-white/8 bg-[#181B19] opacity-65'
                      )}
                    >
                      <div className="min-w-0 flex-1 space-y-1">
                        <div className="flex items-center gap-2 font-[family-name:var(--font-mono)] text-[10px] tracking-wider text-[#F4F1EA]/55 uppercase">
                          <span className="text-[#EC7E5A]">0{idx + 1}</span>
                          <span>{dish.category}</span>
                          <span>·</span>
                          <span>{dish.dietary}</span>
                        </div>
                        <p className="truncate font-[family-name:var(--font-sans)] text-sm font-semibold text-[#F4F1EA]">
                          {dish.name}
                        </p>
                      </div>

                      <div className="flex items-center gap-4">
                        <span className="font-[family-name:var(--font-mono)] text-sm font-medium text-[#F4F1EA] tabular-nums">
                          {formatInrFromPaise(dish.pricePaise)}
                        </span>
                        <button
                          type="button"
                          role="switch"
                          aria-checked={isAvailable}
                          aria-label={`Toggle ${dish.name} availability`}
                          onClick={() => toggleDish(dish.id)}
                          className={cn(
                            'inline-flex h-7 cursor-pointer items-center gap-2 rounded-[var(--radius-sm)] border px-2.5 font-[family-name:var(--font-mono)] text-[11px] font-medium transition-colors',
                            isAvailable
                              ? 'border-[#72C496]/40 bg-[#72C496]/15 text-[#8ED5AD]'
                              : 'border-white/15 bg-white/5 text-[#F4F1EA]/65'
                          )}
                        >
                          <span
                            aria-hidden="true"
                            className={cn(
                              'size-1.5 rounded-full',
                              isAvailable ? 'bg-[#72C496]' : 'bg-[#EC7E5A]'
                            )}
                          />
                          <span>{isAvailable ? 'Available' : '86’d'}</span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </motion.div>
          ) : null}

          {activeTab === 'journal' ? (
            <motion.div
              key="journal"
              role="tabpanel"
              initial={reduced ? false : { opacity: 0, clipPath: 'inset(0 0 8% 0)' }}
              animate={{ opacity: 1, clipPath: 'inset(0 0 0% 0)' }}
              exit={reduced ? undefined : { opacity: 0 }}
              transition={{ duration: 0.26, ease: [0.16, 1, 0.3, 1] }}
              className="grid gap-8 lg:grid-cols-12 lg:items-center"
            >
              <div className="space-y-5 lg:col-span-5">
                <div className="inline-flex items-center gap-2 rounded-[var(--radius-sm)] border border-white/15 bg-white/5 px-2.5 py-1 font-[family-name:var(--font-mono)] text-[11px] text-[#EC7E5A]">
                  <Sparkles className="size-3" aria-hidden="true" />
                  <span>Tenant Storefront · /s/saffron-and-salt</span>
                </div>
                <h2 className="font-[family-name:var(--font-serif-accent)] text-4xl leading-[0.98] font-normal sm:text-5xl">
                  A contemporary Indian{' '}
                  <em className="text-[#EC7E5A] italic">dining journal</em>.
                </h2>
                <p className="text-sm leading-relaxed text-[#F4F1EA]/75">
                  Every business gets a dedicated editorial website—isolated by slug,
                  searchable across 28 dishes, paired with an accessible lightbox gallery
                  and Asia/Kolkata table request rules.
                </p>
                <div className="flex flex-wrap gap-2.5 pt-1">
                  <Link
                    href="/s/saffron-and-salt"
                    className="inline-flex items-center gap-1.5 rounded-[var(--radius-md)] bg-[#F4F1EA] px-4 py-2.5 text-xs font-semibold text-[#141715] transition-colors hover:bg-white"
                  >
                    <span>Visit Saffron &amp; Salt</span>
                    <ArrowUpRight className="size-3.5" aria-hidden="true" />
                  </Link>
                  <Link
                    href="/s/saffron-and-salt/menu"
                    className="inline-flex items-center gap-1.5 rounded-[var(--radius-md)] border border-white/20 px-4 py-2.5 text-xs font-medium text-[#F4F1EA] transition-colors hover:bg-white/8"
                  >
                    <span>Digital Menu</span>
                  </Link>
                </div>
              </div>

              <div className="grid grid-cols-12 gap-3 lg:col-span-7">
                <div className="relative col-span-7 aspect-[4/3] overflow-hidden rounded-[var(--radius-md)] border border-white/14">
                  <Image
                    src="/images/tenants/saffron-and-salt/hero-dining-room.jpg"
                    alt="Sunlit Saffron and Salt main dining room"
                    fill
                    sizes="(max-width: 1024px) 100vw, 420px"
                    className="object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent p-4 flex flex-col justify-end">
                    <span className="font-[family-name:var(--font-mono)] text-[10px] tracking-widest text-[#F4F1EA]/75 uppercase">
                      01 · Dining Room
                    </span>
                    <span className="font-[family-name:var(--font-serif-accent)] text-2xl text-white">
                      Saffron &amp; Salt
                    </span>
                  </div>
                </div>
                <div className="relative col-span-5 aspect-[4/3] overflow-hidden rounded-[var(--radius-md)] border border-white/14 sm:aspect-auto">
                  <Image
                    src="/images/tenants/saffron-and-salt/dish-coastal-fish.jpg"
                    alt="Kundapura curry-leaf coastal fish dish"
                    fill
                    sizes="(max-width: 1024px) 100vw, 300px"
                    className="object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent p-4 flex flex-col justify-end">
                    <span className="font-[family-name:var(--font-mono)] text-[10px] text-[#EC7E5A]">
                      ₹680 · Coastal Hearth
                    </span>
                  </div>
                </div>
              </div>
            </motion.div>
          ) : null}

          {activeTab === 'qr' ? (
            <motion.div
              key="qr"
              role="tabpanel"
              initial={reduced ? false : { opacity: 0, clipPath: 'inset(0 0 8% 0)' }}
              animate={{ opacity: 1, clipPath: 'inset(0 0 0% 0)' }}
              exit={reduced ? undefined : { opacity: 0 }}
              transition={{ duration: 0.26, ease: [0.16, 1, 0.3, 1] }}
              className="grid gap-8 lg:grid-cols-12 lg:items-center"
            >
              <div className="space-y-5 lg:col-span-6">
                <div className="inline-flex items-center gap-2 rounded-[var(--radius-sm)] border border-white/15 bg-white/5 px-2.5 py-1 font-[family-name:var(--font-mono)] text-[11px] text-[#72C496]">
                  <QrCode className="size-3" aria-hidden="true" />
                  <span>
                    Deterministic ECC-H Matrix · {qrModuleCount}×{qrModuleCount}
                  </span>
                </div>
                <h2 className="font-[family-name:var(--font-display)] text-3xl leading-[1.06] font-semibold tracking-[-0.03em] sm:text-4xl">
                  From digital ledger to crisp table signage.
                </h2>
                <p className="text-sm leading-relaxed text-[#F4F1EA]/75">
                  Generate SVG and PNG artwork directly in the browser with zero external
                  services. Select a placement tag below to preview live signage framing.
                </p>

                <div className="flex flex-wrap gap-2">
                  {QR_PRESET_TAGS.map((tag) => (
                    <button
                      key={tag}
                      type="button"
                      onClick={() => setSelectedTag(tag)}
                      className={cn(
                        'inline-flex cursor-pointer items-center gap-1.5 rounded-[var(--radius-sm)] border px-3 py-1.5 font-[family-name:var(--font-mono)] text-[11px] transition-colors',
                        selectedTag === tag
                          ? 'border-[#72C496] bg-[#72C496]/18 text-[#F4F1EA]'
                          : 'border-white/15 text-[#F4F1EA]/70 hover:border-white/30'
                      )}
                    >
                      {selectedTag === tag ? (
                        <Check className="size-3 text-[#72C496]" aria-hidden="true" />
                      ) : null}
                      <span>{tag}</span>
                    </button>
                  ))}
                </div>

                <Link
                  href="/dashboard/menu/qr"
                  className="inline-flex items-center gap-1.5 rounded-[var(--radius-md)] bg-[#72C496] px-4 py-2.5 text-xs font-semibold text-[#0B1610] transition-colors hover:bg-[#8ED5AD]"
                >
                  <span>Open Full QR Studio</span>
                  <ArrowUpRight className="size-3.5" aria-hidden="true" />
                </Link>
              </div>

              <div className="flex justify-center lg:col-span-6">
                <div className="w-full max-w-xs rounded-[var(--radius-md)] border border-[#DED6C7] bg-[#F7F3EB] p-6 text-center text-[#171917] shadow-xl">
                  <p className="font-[family-name:var(--font-mono)] text-[10px] font-medium tracking-[0.14em] text-[#B84222] uppercase">
                    {selectedTag}
                  </p>
                  <p className="mt-1 font-[family-name:var(--font-serif-accent)] text-2xl font-medium">
                    Saffron &amp; Salt
                  </p>
                  <div className="mx-auto mt-4 w-fit rounded-[var(--radius-sm)] border border-black/10 bg-white p-3">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      viewBox={`0 0 ${qrModuleCount} ${qrModuleCount}`}
                      shapeRendering="crispEdges"
                      role="img"
                      aria-label={`Preview QR matrix targeting ${qrDestinationUrl}`}
                      className="size-36"
                    >
                      <rect width={qrModuleCount} height={qrModuleCount} fill="#FFFFFF" />
                      <path d={qrSvgPathData} fill="#09090B" />
                    </svg>
                  </div>
                  <p className="mt-3 truncate font-[family-name:var(--font-mono)] text-[10px] text-[#4A4E49]">
                    {qrDestinationUrl}
                  </p>
                </div>
              </div>
            </motion.div>
          ) : null}
        </AnimatePresence>
      </div>
    </section>
  );
}
