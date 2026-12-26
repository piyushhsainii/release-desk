"use client";
import { useState, useEffect, useRef } from "react";
import { Choice, Calendar, Preview } from "./controls";
import {
  CalendarDays,
  Plus,
  Search,
  SlidersHorizontal,
  Play,
  Pause,
  Music2,
  Film,
  Ellipsis,
  X,
  Check,
  Trash2,
  ArrowUpRight,
  Disc3,
  Clock3,
  CircleDashed,
  CircleCheck,
  AlertCircle,
} from "lucide-react";
import { Release, day, pretty, seed, stages, formats } from "./data";
const choices = (list: string[]) => Object.fromEntries(list.map((s) => [s, s]));

const key = "desk.releases.v1";
const tabs = ["All releases", "Upcoming", "Past"];
const icons = [CircleDashed, Clock3, CalendarDays, CircleCheck, AlertCircle];
function Cover({ index }: { index: number }) {
  return (
    <span
      className="cover"
      style={{
        backgroundPosition:
          (index % 3) * 50 + "% " + Math.floor(index / 3) * 50 + "%",
      }}
    />
  );
}
function Badge({ stage }: { stage: string }) {
  const n = stages.indexOf(stage);
  const Icon = icons[n];
  return (
    <span className={"badge s" + n}>
      <Icon size={14} />
      {stage}
    </span>
  );
}

export default function Desk() {
  const [items, setItems] = useState<Release[]>([]);
  const [ready, setReady] = useState(false);
  const [tab, setTab] = useState(0);
  const [query, setQuery] = useState("");
  const [format, setFormat] = useState("");
  const [stage, setStage] = useState("");
  const [range, setRange] = useState(0);
  const [sort, setSort] = useState("default");
  const [filters, setFilters] = useState(false);
  const [edit, setEdit] = useState<Release | null>(null);
  const [playing, setPlaying] = useState(false);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const audio = useRef<HTMLAudioElement>(null);
  const menu = useRef<HTMLDivElement>(null);
  const [today, setToday] = useState("");
  useEffect(() => {
    setToday(day());
    const timer = setInterval(() => setToday(day()), 30000);
    try {
      const saved = localStorage.getItem(key);
      const list = saved ? JSON.parse(saved) : seed();
      setItems(list);
      if (!saved) localStorage.setItem(key, JSON.stringify(list));
    } catch {
      setError("Browser storage unavailable. Changes cannot be saved.");
    }
    setReady(true);
    function dismiss(e: Event) {
      if (!menu.current?.contains(e.target as Node)) setFilters(false);
    }
    function escape(e: KeyboardEvent) {
      if (e.key === "Escape") setFilters(false);
    }
    document.addEventListener("pointerdown", dismiss);
    document.addEventListener("keydown", escape);
    return () => {
      clearInterval(timer);
      document.removeEventListener("pointerdown", dismiss);
      document.removeEventListener("keydown", escape);
    };
  }, []);
  useEffect(() => {
    if (notice) {
      const id = setTimeout(() => setNotice(""), 3000);
      return () => clearTimeout(id);
    }
  }, [notice]);
  if (!ready) return <main>Loading releases…</main>;
  const ordered = [...items].sort((a, b) => a.date.localeCompare(b.date));
  const upcoming = ordered.filter((r) => r.stage !== "Released");
  const past = ordered.filter((r) => r.stage === "Released").reverse();
  const next = upcoming.find((r) => r.date >= today) ?? upcoming[0];
  const lists = [[...upcoming, ...past], upcoming, past];
  const rows = lists[tab].filter(
    (r) =>
      (!format || r.format === format) &&
      (!stage || r.stage === stage) &&
      (!range || (r.date >= today && r.date < day(range))) &&
      (r.name + " " + r.artist)
        .toLowerCase()
        .includes(query.trim().toLowerCase()),
  );
  if (sort !== "default") {
    rows.sort((a, b) =>
      sort === "title"
        ? a.name.localeCompare(b.name)
        : sort === "status"
          ? a.stage.localeCompare(b.stage)
          : sort === "latest"
            ? b.date.localeCompare(a.date)
            : a.date.localeCompare(b.date),
    );
  }
  const active = Number(!!stage) + Number(!!format) + Number(!!range);
  function reset() {
    setStage("");
    setRange(0);
    setFormat("");
    setQuery("");
    setSort("default");
  }
  function open(r: Release) {
    audio.current?.pause();
    setEdit(r);
  }
  function save(r: Release, remove = false) {
    const exists = items.some((i) => i.id === r.id);
    const updated = remove
      ? items.filter((i) => i.id !== r.id)
      : exists
        ? items.map((i) => (i.id === r.id ? r : i))
        : [r, ...items];
    try {
      localStorage.setItem(key, JSON.stringify(updated));
    } catch {
      throw new Error("Unable to save. Check browser storage and retry.");
    }
    setItems(updated);
    setEdit(null);
    if (!exists) {
      setTab(0);
      reset();
    }
    setNotice(
      remove ? "Release deleted" : exists ? "Changes saved" : "Release added",
    );
  }
  return (
    <main>
      <header>
        <h1>
          <Disc3 size={32} strokeWidth={2.2} />
          Release Desk
        </h1>
        <span className="today">
          <CalendarDays />
          {pretty(today)}
        </span>
        <button
          className="primary"
          onClick={() =>
            open({
              id: crypto.randomUUID(),
              name: "",
              artist: "",
              cover: 0,
              stage: "Draft",
              format: "Single",
              date: today,
              media: "",
            })
          }
        >
          <Plus />
          New release
        </button>
      </header>
      {error && <p role="alert">{error}</p>}
      <section className="overview">
        {next ? (
          <article className="feature">
            <div className="featureText">
              <span className="eyebrow">
                <i />
                {next.date < today ? "Past due" : "Next release"}
              </span>
              <h2>{next.name}</h2>
              <p>
                {next.artist} · {next.format}
              </p>
              <p className="when">
                <CalendarDays />
                {pretty(next.date)}
              </p>
              <div className="actions">
                {next.media && next.format !== "Short film" && (
                  <>
                    <audio
                      key={next.media}
                      ref={audio}
                      src={next.media}
                      preload="none"
                      onPlaying={() => setPlaying(true)}
                      onPause={() => setPlaying(false)}
                      onEnded={() => setPlaying(false)}
                    />
                    <button
                      className="light"
                      onClick={() =>
                        playing
                          ? audio.current?.pause()
                          : audio.current
                              ?.play()
                              .catch(() => setNotice("Preview unavailable"))
                      }
                    >
                      {playing ? (
                        <Pause fill="currentColor" />
                      ) : (
                        <Play fill="currentColor" />
                      )}
                      {playing ? "Pause" : "Preview"}
                    </button>
                  </>
                )}
                <button onClick={() => open(next)}>
                  Details <ArrowUpRight />
                </button>
              </div>
            </div>
            <button
              aria-label="Open next release"
              className={"art " + (playing ? "spinning" : "")}
              onClick={() => open(next)}
            >
              {next.format !== "Short film" && <span className="disc" />}
              <Cover index={next.cover} />
            </button>
          </article>
        ) : (
          <article className="feature">No upcoming releases</article>
        )}
        <article className="summary">
          <div className="summaryTitle">
            Studio overview <span>{items.length} total</span>
          </div>
          <div className="numbers">
            {["Upcoming", "In review", "Released"].map((label, i) => (
              <button
                key={label}
                onClick={() => {
                  reset();
                  setTab([1, 0, 2][i]);
                  if (i === 1) setStage("In review");
                }}
              >
                <strong>
                  {
                    [
                      upcoming.length,
                      items.filter((r) => r.stage === "In review").length,
                      past.length,
                    ][i]
                  }
                </strong>
                {label}
              </button>
            ))}
          </div>
          <div className="bar">
            {stages.map((s, i) => {
              const count = items.filter((r) => r.stage === s).length;
              return count ? (
                <button
                  key={s}
                  title={s + " · " + count}
                  aria-label={s + " " + count}
                  className={"segment s" + i}
                  style={{ flex: count }}
                  onClick={() => {
                    reset();
                    setTab(0);
                    setStage(s);
                  }}
                />
              ) : null;
            })}
          </div>
          <div className="legend">
            {stages.map((s, i) => {
              const count = items.filter((r) => r.stage === s).length;
              return count ? (
                <span className={"s" + i} key={s}>
                  <i />
                  {s} {count}
                </span>
              ) : null;
            })}
          </div>
        </article>
      </section>
      <div className="toolbar">
        <h2>
          Releases <small>{rows.length}</small>
        </h2>
        <label className="search">
          <Search />
          <input
            type="search"
            placeholder="Search releases"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </label>
        <div className="filter" ref={menu}>
          <button aria-expanded={filters} onClick={() => setFilters(!filters)}>
            <SlidersHorizontal />
            Filters {active || ""}
          </button>
          {filters && (
            <div className="menu">
              <Choice
                label="Format"
                value={format}
                options={{ "": "All formats", ...choices(formats) }}
                change={setFormat}
              />
              <Choice
                label="Status"
                value={stage}
                options={{ "": "All statuses", ...choices(stages) }}
                change={setStage}
              />
              <Choice
                label="Release date"
                value={String(range)}
                options={{
                  0: "Any date",
                  7: "Next 7 days",
                  30: "Next 30 days",
                }}
                change={(s) => setRange(Number(s))}
              />
              <div className="actions">
                <button onClick={reset}>Reset</button>
                <button className="primary" onClick={() => setFilters(false)}>
                  Done
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
      <div className="controls">
        <nav>
          {tabs.map((t, i) => (
            <button key={t} aria-pressed={tab === i} onClick={() => setTab(i)}>
              {t} <span>{lists[i].length}</span>
            </button>
          ))}
        </nav>
        <Choice
          sort
          label="Sort releases"
          value={sort}
          change={setSort}
          options={{
            default: "Release date",
            earliest: "Earliest first",
            latest: "Latest first",
            title: "Title A–Z",
            status: "Status",
          }}
        />
      </div>
      {!!active && (
        <div className="chips">
          {stage && (
            <button onClick={() => setStage("")}>
              {stage}
              <X />
            </button>
          )}
          {format && (
            <button onClick={() => setFormat("")}>
              {format}
              <X />
            </button>
          )}
          {!!range && (
            <button onClick={() => setRange(0)}>
              Next {range} days
              <X />
            </button>
          )}
        </div>
      )}
      <div className="row headings">
        <span>Release</span>
        <span>Format</span>
        <span>Release date</span>
        <span>Status</span>
      </div>
      {rows.map((r) => (
        <button className="row entry" key={r.id} onClick={() => open(r)}>
          <span className="track">
            <Cover index={r.cover} />
            <span>
              {r.name}
              <small>{r.artist}</small>
            </span>
          </span>
          <span className="format">
            {r.format === "Short film" ? <Film /> : <Music2 />}
            {r.format}
          </span>
          <span className="date">
            {pretty(r.date)}
            {r.date < today && r.stage !== "Released" && (
              <small>Past due</small>
            )}
          </span>
          <Badge stage={r.stage} />
          <Ellipsis />
        </button>
      ))}
      {!rows.length && (
        <div className="empty">
          No matching releases{" "}
          <button
            onClick={() => {
              reset();
              setTab(0);
            }}
          >
            Show all
          </button>
        </div>
      )}
      {edit && <Editor item={edit} close={() => setEdit(null)} save={save} />}
      {notice && (
        <div className="toast" role="status">
          {notice}
        </div>
      )}
    </main>
  );
}

function Editor({
  item,
  close,
  save,
}: {
  item: Release;
  close: () => void;
  save: (r: Release, remove?: boolean) => void;
}) {
  const [r, set] = useState(item);
  const [confirm, setConfirm] = useState(false);
  const [error, setError] = useState("");
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    ref.current?.showModal();
  }, []);
  function commit(remove = false) {
    if (!remove && (!r.name.trim() || !r.artist.trim()))
      return setError("Enter a title and creator.");
    try {
      save({ ...r, name: r.name.trim(), artist: r.artist.trim() }, remove);
    } catch {
      setError("Unable to save. Check browser storage and retry.");
    }
  }
  return (
    <dialog
      ref={ref}
      onCancel={close}
      aria-label="Release editor"
      onClick={(e) => {
        if (e.target !== e.currentTarget) return;
        const box = e.currentTarget.getBoundingClientRect();
        if (
          e.clientX < box.left ||
          e.clientX > box.right ||
          e.clientY < box.top ||
          e.clientY > box.bottom
        )
          close();
      }}
    >
      <form
        onSubmit={(e) => {
          e.preventDefault();
          commit();
        }}
      >
        <div className="actions">
          <h2>{item.name ? "Release details" : "New release"}</h2>
          <button type="button" aria-label="Close" onClick={close}>
            <X />
          </button>
        </div>
        {item.media &&
          (item.format === "Short film" ? (
            <video controls src={item.media} />
          ) : (
            <Preview src={item.media} />
          ))}
        <label>
          Title
          <input
            required
            value={r.name}
            onChange={(e) => set({ ...r, name: e.target.value })}
          />
        </label>
        <label>
          Artist or studio
          <input
            required
            value={r.artist}
            onChange={(e) => set({ ...r, artist: e.target.value })}
          />
        </label>
        <div className="pair">
          <Choice
            label="Format"
            value={r.format}
            options={choices(formats)}
            change={(format) => set({ ...r, format })}
          />
          <Choice
            label="Status"
            value={r.stage}
            options={choices(stages)}
            change={(stage) => set({ ...r, stage })}
          />
        </div>
        <Calendar value={r.date} change={(date) => set({ ...r, date })} />
        <label>
          Preview file URL (optional)
          <input
            pattern="https?://.+|/preview.mp3"
            placeholder="https://…"
            value={r.media}
            onChange={(e) => set({ ...r, media: e.target.value })}
          />
        </label>
        <div>Cover</div>
        <div className="choices">
          {Array.from({ length: 9 }, (_, i) => (
            <button
              aria-label={"Cover " + (i + 1)}
              aria-pressed={r.cover === i}
              type="button"
              key={i}
              onClick={() => set({ ...r, cover: i })}
            >
              <Cover index={i} />
            </button>
          ))}
        </div>
        {error && <p role="alert">{error}</p>}
        <div className="actions">
          {item.name && (
            <button
              type="button"
              onClick={() => (confirm ? commit(true) : setConfirm(true))}
            >
              <Trash2 />
              {confirm ? "Confirm delete" : "Delete"}
            </button>
          )}
          <button className="primary">
            <Check />
            {item.name ? "Save changes" : "Add release"}
          </button>
        </div>
      </form>
    </dialog>
  );
}
