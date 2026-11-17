"use client";

import { useEffect, useId, useRef, useState } from "react";
import { Plus, Search, X } from "lucide-react";
import {
  findExistingSkill,
  normalizeSkill,
  searchSkills,
  SKILL_CATALOG,
} from "@/lib/skill-catalog";

interface SkillsSelectorProps {
  skills: string[];
  designation?: string;
  onChange: (skills: string[]) => void;
}

export default function SkillsSelector({
  skills,
  designation = "",
  onChange,
}: SkillsSelectorProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(-1);
  const [limit, setLimit] = useState(40);
  const rootRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const resultsRef = useRef<HTMLDivElement>(null);
  const listId = useId();
  const hintId = useId();
  const matches = searchSkills(query, designation, skills);
  const visible = matches.slice(0, limit);
  const customName = normalizeSkill(query);
  const existing = findExistingSkill(customName, skills);
  const canCreate = !!customName && !existing;
  const options = canCreate ? [...visible, customName] : visible;
  const activeOption = options[activeIndex];
  const alreadySelected =
    !!existing &&
    skills.some(
      (skill) => normalizeSkill(skill).toLowerCase() === existing.toLowerCase(),
    );

  useEffect(() => {
    if (!open) return;
    inputRef.current?.focus();
    function closeOutside(event: PointerEvent) {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    }
    document.addEventListener("pointerdown", closeOutside);
    return () => document.removeEventListener("pointerdown", closeOutside);
  }, [open]);

  useEffect(() => {
    resultsRef.current?.children
      .item(activeIndex)
      ?.scrollIntoView({ block: "nearest" });
  }, [activeIndex]);

  function addSkill(value: string) {
    const name = findExistingSkill(value, skills) ?? normalizeSkill(value);
    if (
      name &&
      !skills.some(
        (skill) => normalizeSkill(skill).toLowerCase() === name.toLowerCase(),
      )
    ) {
      onChange([...skills, name]);
    }
    setQuery("");
    setActiveIndex(-1);
    setLimit(40);
    inputRef.current?.focus();
  }

  return (
    <div
      ref={rootRef}
      className="flex min-w-0 flex-col"
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null))
          setOpen(false);
      }}
    >
      <span className="mb-[6px] text-[13px] font-medium text-[#374151]">
        Skills
      </span>
      <div className="flex flex-wrap items-center gap-2">
        {skills.map((skill, index) => (
          <span
            key={`${skill}-${index}`}
            className="inline-flex max-w-full items-center gap-1.5 rounded-full bg-[#EEF2FF] px-3 py-1 text-[12px] font-medium text-[#4338CA]"
          >
            <span className="break-words min-w-0">{skill}</span>
            <button
              type="button"
              aria-label={`Remove ${skill}`}
              onClick={() => onChange(skills.filter((_, i) => i !== index))}
              className="shrink-0 rounded-full p-1 hover:bg-black/10"
            >
              <X className="h-3 w-3" />
            </button>
          </span>
        ))}
        <button
          ref={triggerRef}
          type="button"
          aria-expanded={open}
          aria-controls={open ? listId : undefined}
          onClick={() => {
            setOpen(!open);
            setActiveIndex(-1);
          }}
          className="inline-flex min-h-8 items-center gap-1.5 rounded-lg border border-[#D8DCE8] px-2.5 text-[12px] text-[#5F6799] hover:border-[#5665F8] hover:text-[#5665F8]"
        >
          <Plus className="h-4 w-4" /> Add skills
        </button>
      </div>
      <p
        id={hintId}
        className="mt-2 text-[11px] leading-relaxed text-[#6B7280]"
      >
        {designation.trim()
          ? `Suggestions for ${designation.trim()}. Search to add any skill.`
          : "Choose a designation for suggestions, or search and add a custom skill."}
      </p>
      {open && (
        <div className="mt-2 min-w-0 overflow-hidden rounded-[10px] border border-[#D8DCE8] bg-white shadow-sm">
          <div className="flex items-center gap-2 border-b border-[#E5E7EB] px-3">
            <Search className="h-4 w-4 shrink-0 text-[#6B7280]" />
            <input
              ref={inputRef}
              type="text"
              role="combobox"
              aria-label="Search or create a skill"
              aria-autocomplete="list"
              aria-expanded={open}
              aria-controls={listId}
              aria-describedby={hintId}
              aria-activedescendant={
                activeOption ? `${listId}-${activeIndex}` : undefined
              }
              value={query}
              placeholder="Search skills or type a new skill"
              onChange={(event) => {
                setQuery(event.target.value);
                setActiveIndex(-1);
                setLimit(40);
              }}
              onKeyDown={(event) => {
                if (event.nativeEvent.isComposing) return;
                if (event.key === "Escape") {
                  event.preventDefault();
                  event.stopPropagation();
                  setOpen(false);
                  triggerRef.current?.focus();
                }
                if (event.key === "ArrowDown" || event.key === "ArrowUp") {
                  event.preventDefault();
                  const direction = event.key === "ArrowDown" ? 1 : -1;
                  setActiveIndex((index) =>
                    Math.max(
                      0,
                      Math.min(options.length - 1, index + direction),
                    ),
                  );
                }
                if (event.key === "Enter") {
                  event.preventDefault();
                  if (activeOption) addSkill(activeOption);
                  else if (existing && !alreadySelected) addSkill(existing);
                  else if (canCreate && matches.length === 0)
                    addSkill(customName);
                }
              }}
              className="h-10 w-full min-w-0 bg-transparent text-[12px] text-[#111827] outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#5665F8]"
            />
            <button
              type="button"
              aria-label="Close skill search"
              onClick={() => {
                setOpen(false);
                triggerRef.current?.focus();
              }}
              className="p-1 text-[#6B7280]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <p role="status" className="px-3 py-2 text-[11px] text-[#6B7280]">
            {alreadySelected
              ? `${existing} is already added.`
              : query.trim()
                ? `${matches.length} matching skills`
                : `${SKILL_CATALOG.length} skills · ${designation.trim() ? "Relevant suggestions first" : "Browse or search"}`}
          </p>
          <div
            ref={resultsRef}
            id={listId}
            role="listbox"
            aria-label="Available skills"
            className="max-h-48 overflow-y-auto overscroll-contain"
          >
            {options.map((skill, index) => (
              <button
                key={skill}
                id={`${listId}-${index}`}
                type="button"
                role="option"
                aria-selected={activeIndex === index}
                onMouseDown={(event) => event.preventDefault()}
                onClick={() => addSkill(skill)}
                className={`flex w-full items-center gap-2 break-words px-3 py-2 text-left text-[12px] text-[#374151] hover:bg-[#EEF2FF] focus:bg-[#EEF2FF] ${activeIndex === index ? "bg-[#EEF2FF]" : ""}`}
              >
                {canCreate && index === visible.length && (
                  <Plus className="h-3.5 w-3.5 shrink-0" />
                )}
                {canCreate && index === visible.length
                  ? `Add “${skill}” as a new skill`
                  : skill}
              </button>
            ))}
          </div>
          {matches.length > limit && (
            <button
              type="button"
              onClick={() => setLimit(limit + 40)}
              className="w-full border-t border-[#E5E7EB] px-3 py-2 text-left text-[12px] text-[#4F46E5]"
            >
              Show more skills
            </button>
          )}
          {options.length === 0 && !alreadySelected && (
            <p className="px-3 pb-3 text-[12px] text-[#6B7280]">
              Type a skill name to add a new skill.
            </p>
          )}
        </div>
      )}
    </div>
  );
}
