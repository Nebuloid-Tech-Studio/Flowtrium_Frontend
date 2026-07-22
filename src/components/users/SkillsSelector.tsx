"use client";

import { useState } from "react";
import { Plus, X } from "lucide-react";

const SKILL_COLORS = [
  { bg: "#E0F2FE", text: "#0369A1" },
  { bg: "#F0FDF4", text: "#15803D" },
  { bg: "#FEF3C7", text: "#B45309" },
  { bg: "#EDE9FE", text: "#7C3AED" },
  { bg: "#FCE7F3", text: "#BE185D" },
  { bg: "#ECFDF5", text: "#047857" },
  { bg: "#FFF7ED", text: "#C2410C" },
  { bg: "#F5F3FF", text: "#6D28D9" },
];

const SUGGESTED_SKILLS = [
  "React",
  "Next.js",
  "JavaScript",
  "Node",
  "Figma",
  "TypeScript",
  "Python",
  "Java",
  "Go",
  "Docker",
  "AWS",
  "GraphQL",
  "Tailwind CSS",
  "PostgreSQL",
  "MongoDB",
];

interface SkillsSelectorProps {
  skills: string[];
  onChange: (skills: string[]) => void;
}

export default function SkillsSelector({ skills, onChange }: SkillsSelectorProps) {
  const [showDropdown, setShowDropdown] = useState(false);

  function addSkill(skill: string) {
    const trimmed = skill.trim();
    if (trimmed && !skills.includes(trimmed)) {
      onChange([...skills, trimmed]);
    }
    setShowDropdown(false);
  }

  function removeSkill(skill: string) {
    onChange(skills.filter((s) => s !== skill));
  }

  function getColor(index: number) {
    return SKILL_COLORS[index % SKILL_COLORS.length];
  }

  const available = SUGGESTED_SKILLS.filter((s) => !skills.includes(s));

  return (
    <div className="flex flex-col">
      <label className="mb-[6px] text-[13px] font-medium text-[#374151]">
        Skills
      </label>
      <div className="flex flex-wrap items-center gap-2">
        {skills.map((skill, i) => {
          const color = getColor(i);
          return (
            <span
              key={skill}
              className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[12px] font-medium"
              style={{ backgroundColor: color.bg, color: color.text }}
            >
              {skill}
              <button
                type="button"
                onClick={() => removeSkill(skill)}
                className="ml-0.5 rounded-full p-0.5 transition-colors hover:bg-black/10"
              >
                <X className="h-3 w-3" />
              </button>
            </span>
          );
        })}
        <div className="relative">
          <button
            type="button"
            onClick={() => setShowDropdown(!showDropdown)}
            className="flex h-8 w-8 items-center justify-center rounded-full border border-[#D8DCE8] text-[#6B7280] transition-colors hover:border-[#5665F8] hover:text-[#5665F8]"
          >
            <Plus className="h-4 w-4" />
          </button>
          {showDropdown && (
            <div className="absolute left-0 top-full z-10 mt-1 w-[200px] rounded-[10px] border border-[#E5E7EB] bg-white py-1 shadow-lg">
              {available.length === 0 ? (
                <p className="px-3 py-2 text-[12px] text-[#9CA3AF]">
                  All skills added
                </p>
              ) : (
                available.map((skill) => (
                  <button
                    key={skill}
                    type="button"
                    onClick={() => addSkill(skill)}
                    className="w-full px-3 py-2 text-left text-[13px] text-[#374151] transition-colors hover:bg-[#F3F4F6]"
                  >
                    {skill}
                  </button>
                ))
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
