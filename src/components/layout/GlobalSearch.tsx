"use client";

import {
  FileText,
  FolderKanban,
  ListTodo,
  Loader2,
  Search,
  User,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { authFetch } from "@/lib/utils";

interface SearchResults {
  projects: { id: string; name: string; code: string; status: string }[];
  tasks: {
    id: string;
    title: string;
    projectId: string;
    projectName: string;
  }[];
  people: {
    id: number;
    name: string;
    designation: string | null;
    self: boolean;
  }[];
  files: { id: string; name: string; taskId: string; taskTitle: string }[];
}

interface Hit {
  key: string;
  icon: typeof Search;
  title: string;
  detail: string;
  open: () => void;
}

const EMPTY: SearchResults = { projects: [], tasks: [], people: [], files: [] };

/** Top-bar search across projects, tasks, people and files the person can see. Ctrl+K focuses it. */
export default function GlobalSearch() {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const boxRef = useRef<HTMLDivElement>(null);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResults>(EMPTY);
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const [error, setError] = useState<string | null>(null);

  // Ctrl+K (or Cmd+K) jumps to the search box from anywhere.
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        inputRef.current?.focus();
        setOpen(true);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  // Close when clicking outside.
  useEffect(() => {
    function onClick(e: MouseEvent) {
      if (boxRef.current && !boxRef.current.contains(e.target as Node))
        setOpen(false);
    }
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  useEffect(() => {
    const text = query.trim();
    if (text.length < 2) {
      setResults(EMPTY);
      setLoading(false);
      return;
    }
    let cancelled = false;
    setLoading(true);
    const timer = setTimeout(async () => {
      try {
        const res = await authFetch(`/search?q=${encodeURIComponent(text)}`);
        const json = await res.json();
        if (!res.ok) throw json;
        if (!cancelled) {
          setResults(json.data as SearchResults);
          setError(null);
          setActive(0);
        }
      } catch (err) {
        if (!cancelled)
          setError((err as { message?: string })?.message || "Search failed.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    }, 250);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [query]);

  function go(path: string) {
    setOpen(false);
    setQuery("");
    router.push(path);
  }

  const hits: Hit[] = [
    ...results.projects.map((p) => ({
      key: `p-${p.id}`,
      icon: FolderKanban,
      title: p.name,
      detail: `Project · ${p.code}`,
      open: () => go(`/projects/${p.id}`),
    })),
    ...results.tasks.map((t) => ({
      key: `t-${t.id}`,
      icon: ListTodo,
      title: t.title,
      detail: `Task · ${t.projectName}`,
      open: () => go(`/tasks/${t.id}`),
    })),
    ...results.people.map((u) => ({
      key: `u-${u.id}`,
      icon: User,
      title: u.self ? `${u.name} (you)` : u.name,
      detail: u.self
        ? "Person"
        : `Person${u.designation ? ` · ${u.designation}` : ""}`,
      open: () => go(u.self ? "/settings/general" : "/messages"),
    })),
    ...results.files.map((f) => ({
      key: `f-${f.id}`,
      icon: FileText,
      title: f.name,
      detail: `File · ${f.taskTitle}`,
      open: () => go(`/tasks/${f.taskId}`),
    })),
  ];

  const showPanel = open && query.trim().length >= 2;

  return (
    <div ref={boxRef} className="relative w-full max-w-[360px]">
      <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9CA3AF]" />
      <input
        ref={inputRef}
        type="search"
        value={query}
        onChange={(e) => {
          setQuery(e.target.value);
          setOpen(true);
        }}
        onFocus={() => setOpen(true)}
        onKeyDown={(e) => {
          if (e.key === "Escape") {
            setOpen(false);
            inputRef.current?.blur();
          } else if (e.key === "ArrowDown") {
            e.preventDefault();
            setActive((i) => Math.min(i + 1, Math.max(0, hits.length - 1)));
          } else if (e.key === "ArrowUp") {
            e.preventDefault();
            setActive((i) => Math.max(i - 1, 0));
          } else if (e.key === "Enter" && hits[active]) {
            e.preventDefault();
            hits[active].open();
          }
        }}
        placeholder="Search projects, tasks, people, files (Ctrl+K)"
        aria-label="Search"
        className="h-9 w-full rounded-lg border border-[#D9DBEA] bg-white pl-9 pr-8 text-[13px] text-[#111827] outline-none placeholder:text-[#9CA3AF] focus:border-[#5665F8]"
      />
      {loading && (
        <Loader2 className="absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 animate-spin text-[#9CA3AF]" />
      )}
      {showPanel && (
        <div className="absolute left-0 right-0 top-11 z-50 max-h-[420px] overflow-y-auto rounded-xl border border-[#E5E7EB] bg-white p-1.5 shadow-xl">
          {error ? (
            <p className="px-3 py-3 text-[12px] text-[#DC2626]">{error}</p>
          ) : hits.length === 0 ? (
            <p className="px-3 py-3 text-[12px] text-[#9CA3AF]">
              {loading ? "Searching..." : "No matches."}
            </p>
          ) : (
            <ul>
              {hits.map((hit, i) => {
                const Icon = hit.icon;
                return (
                  <li key={hit.key}>
                    <button
                      type="button"
                      onMouseEnter={() => setActive(i)}
                      onClick={hit.open}
                      className={`flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left ${
                        i === active ? "bg-[#F0F1FF]" : "hover:bg-[#F7F8FC]"
                      }`}
                    >
                      <Icon className="h-4 w-4 shrink-0 text-[#5F6799]" />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-[13px] font-medium text-[#030526]">
                          {hit.title}
                        </span>
                        <span className="block truncate text-[11px] text-[#6B7280]">
                          {hit.detail}
                        </span>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
