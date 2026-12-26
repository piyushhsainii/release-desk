import { useState, useRef, useEffect, useId } from "react";
import {
  autoUpdate,
  flip,
  offset,
  shift,
  useFloating,
} from "@floating-ui/react-dom";
import {
  CalendarDays,
  ChevronDown,
  Check,
  ArrowUpDown,
  Play,
  Pause,
  Volume2,
  VolumeX,
} from "lucide-react";
import { DayPicker } from "react-day-picker";
import { pretty } from "./data";

function usePopup() {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const id = useId();
  const { refs, floatingStyles } = useFloating<HTMLButtonElement>({
    placement: "bottom-end",
    whileElementsMounted: autoUpdate,
    middleware: [offset(6), flip({ padding: 8 }), shift({ padding: 8 })],
  });
  function close() {
    setOpen(false);
    refs.reference.current?.focus({ preventScroll: true });
  }
  useEffect(() => {
    if (!open) return;
    function outside(e: Event) {
      if (!root.current?.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("pointerdown", outside);
    document.addEventListener("focusin", outside);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("focusin", outside);
    };
  }, [open]);
  return {
    open,
    close,
    rootProps: {
      ref: root,
      onKeyDown: (e: React.KeyboardEvent) => {
        if (open && e.key === "Escape") {
          e.preventDefault();
          e.stopPropagation();
          close();
        }
      },
    },
    trigger: {
      ref: refs.setReference,
      "aria-expanded": open,
      "aria-controls": open ? id : undefined,
      onClick: () => setOpen(!open),
    },
    panel: { id, ref: refs.setFloating, style: floatingStyles },
  };
}

export function Choice({
  label,
  value,
  options,
  change,
  sort = false,
}: {
  label: string;
  value: string;
  options: Record<string, string>;
  change: (s: string) => void;
  sort?: boolean;
}) {
  const popup = usePopup();
  const entries = Object.entries(options);
  const [cursor, setCursor] = useState(0);
  const list = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (popup.open) {
      setCursor(entries.findIndex(([key]) => key === value));
      list.current?.focus({ preventScroll: true });
    }
  }, [popup.open, value]);
  function choose(key: string) {
    change(key);
    popup.close();
  }
  return (
    <div {...popup.rootProps} className="picker">
      {!sort && <span>{label}</span>}
      <button
        type="button"
        {...popup.trigger}
        aria-label={label + ", " + options[value]}
        aria-haspopup="listbox"
        className={sort ? "sort" : "pickerButton"}
        onKeyDown={(e) => {
          if (!popup.open && ["ArrowDown", "ArrowUp"].includes(e.key)) {
            e.preventDefault();
            popup.trigger.onClick();
          }
        }}
      >
        {sort && <ArrowUpDown />}
        <span>{options[value]}</span>
        <ChevronDown />
      </button>
      {popup.open && (
        <div {...popup.panel} className="popup">
          <div
            role="listbox"
            aria-label={label}
            ref={list}
            tabIndex={-1}
            aria-activedescendant={popup.panel.id + cursor}
            onKeyDown={(e) => {
              const count = entries.length;
              if (e.key === "ArrowDown") setCursor((cursor + 1) % count);
              else if (e.key === "ArrowUp")
                setCursor((cursor + count - 1) % count);
              else if (e.key === "Home") setCursor(0);
              else if (e.key === "End") setCursor(count - 1);
              else if (e.key === "Enter" || e.key === " ")
                choose(entries[cursor][0]);
              else return;
              e.preventDefault();
            }}
          >
            {entries.map(([key, title], i) => (
              <div
                key={key}
                role="option"
                id={popup.panel.id + i}
                aria-selected={key === value}
                className={i === cursor ? "current" : ""}
                onPointerMove={() => setCursor(i)}
                onClick={() => choose(key)}
              >
                {title}
                {key === value && <Check />}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export function Calendar({
  value,
  change,
}: {
  value: string;
  change: (date: string) => void;
}) {
  const popup = usePopup();
  const selected = new Date(value + "T12:00:00");
  function choose(date: Date) {
    change(
      [
        date.getFullYear().toString().padStart(4, "0"),
        String(date.getMonth() + 1).padStart(2, "0"),
        String(date.getDate()).padStart(2, "0"),
      ].join("-"),
    );
    popup.close();
  }
  return (
    <div {...popup.rootProps} className="picker">
      <span>Release date</span>
      <button
        type="button"
        {...popup.trigger}
        aria-label={"Release date, " + pretty(value)}
        className="pickerButton"
      >
        {pretty(value)}
        <CalendarDays />
      </button>
      {popup.open && (
        <div {...popup.panel} className="popup calendar">
          <DayPicker
            mode="single"
            required
            autoFocus
            weekStartsOn={1}
            showOutsideDays
            selected={selected}
            defaultMonth={selected}
            onSelect={choose}
          />
          <button type="button" onClick={() => choose(new Date())}>
            Today
          </button>
        </div>
      )}
    </div>
  );
}

function clock(seconds: number) {
  return (
    Math.floor(seconds / 60) +
    ":" +
    String(Math.floor(seconds % 60)).padStart(2, "0")
  );
}
export function Preview({ src }: { src: string }) {
  const audio = useRef<HTMLAudioElement>(null);
  const [playing, play] = useState(false);
  const [muted, mute] = useState(false);
  const [length, duration] = useState(0);
  const [time, seek] = useState(0);
  const [failed, fail] = useState(false);
  return (
    <div className="player">
      <audio
        ref={audio}
        muted={muted}
        src={src}
        onPlaying={() => play(true)}
        onPause={() => play(false)}
        onError={() => fail(true)}
        onTimeUpdate={(e) => seek(e.currentTarget.currentTime)}
        onLoadedMetadata={(e) =>
          duration(
            Number.isFinite(e.currentTarget.duration)
              ? e.currentTarget.duration
              : 0,
          )
        }
      />
      {failed ? (
        <span role="status">Preview unavailable</span>
      ) : (
        <>
          <button
            type="button"
            aria-label={playing ? "Pause" : "Play"}
            onClick={() =>
              playing
                ? audio.current?.pause()
                : audio.current?.play().catch(() => fail(true))
            }
          >
            {playing ? <Pause /> : <Play />}
          </button>
          <span>
            {clock(time)} / {clock(length)}
          </span>
          <input
            aria-label="Seek"
            type="range"
            min={0}
            max={length}
            step={0.1}
            value={time}
            onChange={(e) => {
              if (audio.current)
                audio.current.currentTime = Number(e.target.value);
            }}
          />
          <button
            type="button"
            aria-label={muted ? "Unmute" : "Mute"}
            onClick={() => mute(!muted)}
          >
            {muted ? <VolumeX /> : <Volume2 />}
          </button>
        </>
      )}
    </div>
  );
}
