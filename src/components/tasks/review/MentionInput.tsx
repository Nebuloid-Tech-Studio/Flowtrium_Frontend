"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { authFetch } from "@/lib/utils";

interface Person {
  id: number;
  name: string;
}

/** The "@text" being typed just before the cursor, if any. */
function activeMention(
  text: string,
  caret: number,
): { start: number; query: string } | null {
  const before = text.slice(0, caret);
  const at = before.lastIndexOf("@");
  if (at < 0) return null;
  // "@" must start a word, and the name typed so far may not run on too long.
  if (at > 0 && !/\s/.test(before[at - 1])) return null;
  const query = before.slice(at + 1);
  if (query.length > 30 || /[\n@]/.test(query)) return null;
  return { start: at, query };
}

/**
 * A one-line comment box that suggests people as you type "@". Picking someone inserts
 * "@Full Name", which notifies them when the comment is posted.
 */
export default function MentionInput({
  taskId,
  value,
  onChange,
  onSubmit,
  disabled,
  placeholder,
}: {
  taskId: string;
  value: string;
  onChange: (value: string) => void;
  onSubmit: () => void;
  disabled?: boolean;
  placeholder?: string;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [people, setPeople] = useState<Person[]>([]);
  const [caret, setCaret] = useState(0);
  const [active, setActive] = useState(0);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    let cancelled = false;
    authFetch(`/tasks/${taskId}/mentionable`)
      .then((res) => (res.ok ? res.json() : null))
      .then((json) => {
        if (!cancelled && json?.data) setPeople(json.data as Person[]);
      })
      .catch(() => {
        // Without the list the box still works; it just can't suggest names.
      });
    return () => {
      cancelled = true;
    };
  }, [taskId]);

  const mention = activeMention(value, caret);
  const suggestions = useMemo(() => {
    if (!mention) return [];
    const q = mention.query.trim().toLowerCase();
    return people
      .filter((p) =>
        q === ""
          ? true
          : p.name.toLowerCase().startsWith(q) ||
            p.name
              .toLowerCase()
              .split(/\s+/)
              .some((part) => part.startsWith(q)),
      )
      .slice(0, 6);
  }, [mention, people]);
  const open = !dismissed && suggestions.length > 0;

  function pick(person: Person) {
    if (!mention) return;
    const next = `${value.slice(0, mention.start)}@${person.name} ${value.slice(caret)}`;
    const nextCaret = mention.start + person.name.length + 2;
    onChange(next);
    setCaret(nextCaret);
    setActive(0);
    requestAnimationFrame(() => {
      inputRef.current?.focus();
      inputRef.current?.setSelectionRange(nextCaret, nextCaret);
    });
  }

  return (
    <div className="relative flex-1">
      {open && (
        <ul className="absolute bottom-11 left-0 z-20 w-64 overflow-hidden rounded-lg border border-[#E5E7EB] bg-white py-1 shadow-lg">
          {suggestions.map((p, i) => (
            <li key={p.id}>
              <button
                type="button"
                onMouseDown={(e) => {
                  e.preventDefault();
                  pick(p);
                }}
                className={`block w-full px-3 py-1.5 text-left text-[12px] ${
                  i === active
                    ? "bg-[#F0F1FF] text-[#030526]"
                    : "text-[#374151] hover:bg-[#F7F8FC]"
                }`}
              >
                @{p.name}
              </button>
            </li>
          ))}
        </ul>
      )}
      <input
        ref={inputRef}
        type="text"
        value={value}
        onChange={(e) => {
          onChange(e.target.value);
          setCaret(e.target.selectionStart ?? e.target.value.length);
          setDismissed(false);
          setActive(0);
        }}
        onSelect={(e) =>
          setCaret((e.target as HTMLInputElement).selectionStart ?? 0)
        }
        onKeyDown={(e) => {
          if (open) {
            if (e.key === "ArrowDown") {
              e.preventDefault();
              setActive((i) => (i + 1) % suggestions.length);
              return;
            }
            if (e.key === "ArrowUp") {
              e.preventDefault();
              setActive(
                (i) => (i - 1 + suggestions.length) % suggestions.length,
              );
              return;
            }
            if (e.key === "Enter" || e.key === "Tab") {
              e.preventDefault();
              pick(suggestions[active] ?? suggestions[0]);
              return;
            }
            if (e.key === "Escape") {
              setDismissed(true);
              return;
            }
          }
          if (e.key === "Enter") onSubmit();
        }}
        placeholder={placeholder}
        disabled={disabled}
        aria-label="Comment"
        className="w-full rounded-lg border border-[#D9DBEA] px-3 py-2 text-[12px] outline-none focus:border-[#5665F8] placeholder:text-[#9CA3AF] disabled:opacity-50"
      />
    </div>
  );
}
