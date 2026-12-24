import Image from "next/image";
import { getPortfolio, type Race, type RaceSplits } from "@/content/portfolio";
import { SectionShell } from "@/components/sections/SectionShell";

const SPLITS: { key: keyof RaceSplits; label: string }[] = [
  { key: "swim", label: "Swim" },
  { key: "bike", label: "Bike" },
  { key: "run", label: "Run" },
];

/** "H:MM:SS" / "MM:SS" → seconds. */
function toSeconds(time: string) {
  return time.split(":").reduce((total, part) => total * 60 + Number(part), 0);
}

/** Fastest timed race per sport + distance, in the order the races are given. */
function personalBests(races: Race[]) {
  const bests = new Map<string, Race & { time: string }>();
  for (const race of races) {
    const { time } = race;
    if (!time) continue;
    const key = `${race.sport}:${race.distance}`;
    const best = bests.get(key);
    if (!best || toSeconds(time) < toSeconds(best.time)) bests.set(key, { ...race, time });
  }
  return [...bests.values()];
}

function RaceDate({ date }: { date: string }) {
  return (
    <time dateTime={date} className="font-pixel text-fami-gold type-label">
      {date.replaceAll("-", ".")}
    </time>
  );
}

function RaceCard({ race, featured, index }: { race: Race; featured: boolean; index: number }) {
  return (
    <li
      data-reveal
      className={`card card-hover group flex min-w-0 flex-col overflow-hidden ${featured ? "sm:col-span-2" : ""}`}
      style={{ ["--reveal-delay" as never]: `${index * 90}ms` }}
    >
      <div
        className={`relative aspect-[16/9] overflow-hidden ${featured ? "lg:aspect-auto lg:min-h-[18rem] lg:flex-1" : ""}`}
      >
        <Image
          src={race.image.src}
          alt={race.image.alt}
          fill
          sizes={
            featured
              ? "(min-width: 1024px) 66vw, 100vw"
              : "(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
          }
          className="object-cover transition-transform duration-700 group-hover:scale-105 motion-reduce:transition-none motion-reduce:group-hover:scale-100"
          style={
            race.image.objectPosition ? { objectPosition: race.image.objectPosition } : undefined
          }
        />
      </div>
      <article className={`flex flex-col p-5 sm:p-6 ${featured ? "" : "flex-1"}`}>
        <div className="flex flex-wrap items-center gap-2">
          <span className="chip uppercase">{race.sport}</span>
          <RaceDate date={race.date} />
        </div>
        <h3 className="type-title mt-3">{race.title}</h3>
        <p className="mt-3 flex flex-wrap items-baseline gap-x-4 gap-y-1">
          <span className="font-pixel text-fami-gold type-stat">{race.time ?? "NO TIME"}</span>
          <span className="type-label text-fami-ivory/70">{race.distance}</span>
        </p>
        {race.splits ? (
          <dl className="border-fami-gold/20 mt-4 grid grid-cols-3 gap-2 border-t pt-4">
            {SPLITS.map(({ key, label }) => (
              <div key={key} className="min-w-0">
                <dt className="type-label text-fami-ivory/60 uppercase">{label}</dt>
                <dd className="type-label m-0">{race.splits?.[key]}</dd>
              </div>
            ))}
          </dl>
        ) : null}
        <p className="font-body type-body text-fami-ivory/75 mt-3">{race.summary}</p>
        {race.link ? (
          <div className="mt-auto pt-4">
            <a
              href={race.link.href}
              target="_blank"
              rel="noreferrer"
              aria-label={`${race.title}の${race.link.label}`}
              className="border-fami-gold/50 text-fami-ivory hover:border-fami-gold hover:bg-fami-gold/15 hover:text-fami-gold type-label inline-block rounded-md border bg-black/40 px-3 py-1.5 no-underline transition-colors"
            >
              {race.link.label} ↗
            </a>
          </div>
        ) : null}
      </article>
    </li>
  );
}

export async function RacesSection() {
  const { races } = await getPortfolio();
  const items = races.items.toSorted((a, b) => b.date.localeCompare(a.date));
  const bests = personalBests(items);

  return (
    <SectionShell
      id={races.id}
      heading={races.heading}
      icon="/assets/pixel/icons/races.svg"
      lead="トライアスロンとマラソンの出場記録です。最終目標はIronmanの完走です。"
    >
      <h3 data-reveal className="type-title text-fami-gold mb-4">
        PERSONAL BEST
      </h3>
      <ul className="mb-12 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {bests.map((race, i) => (
          <li
            key={`${race.sport}:${race.distance}`}
            data-reveal
            className="card flex min-w-0 flex-col gap-2 p-5"
            style={{ ["--reveal-delay" as never]: `${i * 90}ms` }}
          >
            <span className="type-label text-fami-ivory/60 uppercase">{race.sport}</span>
            <span className="type-title">{race.distance}</span>
            <span className="font-pixel text-fami-gold type-stat">{race.time}</span>
          </li>
        ))}
      </ul>

      <h3 data-reveal className="type-title text-fami-gold mb-4">
        RESULTS
      </h3>
      <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((race, i) => (
          <RaceCard key={`${race.date}:${race.title}`} race={race} featured={i === 0} index={i} />
        ))}
      </ul>
    </SectionShell>
  );
}
