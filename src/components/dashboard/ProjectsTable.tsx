"use client";

import {
  ChevronLeft,
  ChevronRight,
  Eye,
  Pencil,
  Search,
  Trash2,
} from "lucide-react";
import { useState } from "react";
import Badge from "@/components/ui/Badge";
import Card from "@/components/ui/Card";
import Progress from "@/components/ui/Progress";
import { projects } from "@/data/dashboard";

const statusBadge: Record<string, "success" | "warning" | "danger" | "info"> = {
  "on-track": "success",
  "at-risk": "warning",
  delayed: "danger",
  "on-hold": "info",
};

const statusLabel: Record<string, string> = {
  "on-track": "On Track",
  "at-risk": "At Risk",
  delayed: "Delayed",
  "on-hold": "On Hold",
};

const priorityBadge: Record<string, "high" | "medium" | "low"> = {
  high: "high",
  medium: "medium",
  low: "low",
};

const filters = ["All", "Active", "On Hold", "Delayed", "Completed"];

export default function ProjectsTable() {
  const [activeFilter, setActiveFilter] = useState("All");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<number[]>([]);
  const perPage = 5;

  const filtered = projects.filter((p) => {
    const matchFilter =
      activeFilter === "All" ||
      (activeFilter === "Active" && p.status === "on-track") ||
      (activeFilter === "On Hold" && p.status === "on-hold") ||
      (activeFilter === "Delayed" && p.status === "delayed") ||
      (activeFilter === "Completed" && p.status === "at-risk");
    const matchSearch = p.name.toLowerCase().includes(search.toLowerCase());
    return matchFilter && matchSearch;
  });

  const totalPages = Math.ceil(filtered.length / perPage);
  const paginated = filtered.slice((page - 1) * perPage, page * perPage);

  const toggleAll = () => {
    if (selected.length === paginated.length) {
      setSelected([]);
    } else {
      setSelected(paginated.map((p) => p.id));
    }
  };

  const toggleOne = (id: number) => {
    setSelected((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );
  };

  return (
    <Card className="p-0" style={{ minHeight: "520px" }}>
      <div className="flex items-center justify-between border-b border-[#D9DBEA] px-4 py-3">
        <h3 className="text-[13px] font-semibold text-[#080D69]">
          Active Projects
        </h3>
        <div className="flex items-center gap-1.5">
          {filters.map((f) => (
            <button
              type="button"
              key={f}
              onClick={() => {
                setActiveFilter(f);
                setPage(1);
              }}
              className={`rounded-md px-2.5 py-1 text-[10px] font-medium transition-colors ${
                activeFilter === f
                  ? "bg-[#030526] text-white"
                  : "text-[#5F6799] hover:bg-gray-100"
              }`}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      <div className="border-b border-[#D9DBEA] px-4 py-2.5">
        <div className="relative max-w-[200px]">
          <Search className="absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#5F6799]" />
          <input
            type="text"
            placeholder="Search projects..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            className="w-full rounded-md border border-[#D9DBEA] py-1.5 pl-8 pr-2.5 text-[11px] text-[#5F6799] outline-none placeholder:text-[#5F6799]/50 focus:border-[#080D69]"
          />
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="bg-[#F5F7FF] text-left text-[10px] font-semibold text-[#5F6799]">
              <th className="px-4 py-2.5">
                <input
                  type="checkbox"
                  checked={
                    paginated.length > 0 && selected.length === paginated.length
                  }
                  onChange={toggleAll}
                  className="h-3.5 w-3.5 rounded border-[#D9DBEA]"
                />
              </th>
              <th className="px-3 py-2.5">Project Name</th>
              <th className="px-3 py-2.5">Manager</th>
              <th className="px-3 py-2.5">Team</th>
              <th className="px-3 py-2.5">Status</th>
              <th className="px-3 py-2.5">Progress</th>
              <th className="px-3 py-2.5">Deadline</th>
              <th className="px-3 py-2.5">Priority</th>
              <th className="px-3 py-2.5">Files</th>
              <th className="px-3 py-2.5">Actions</th>
            </tr>
          </thead>
          <tbody>
            {paginated.map((project) => (
              <tr
                key={project.id}
                className="border-b border-[#D9DBEA]/50 last:border-0 h-[44px]"
              >
                <td className="px-4 py-0">
                  <input
                    type="checkbox"
                    checked={selected.includes(project.id)}
                    onChange={() => toggleOne(project.id)}
                    className="h-3.5 w-3.5 rounded border-[#D9DBEA]"
                  />
                </td>
                <td className="px-3 py-0 text-[11px] font-medium text-[#080D69]">
                  {project.name}
                </td>
                <td className="px-3 py-0 text-[11px] text-[#5F6799]">
                  {project.manager}
                </td>
                <td className="px-3 py-0 text-[11px] text-[#5F6799]">
                  {project.team}
                </td>
                <td className="px-3 py-0">
                  <Badge variant={statusBadge[project.status]}>
                    {statusLabel[project.status]}
                  </Badge>
                </td>
                <td className="px-3 py-0">
                  <div className="flex items-center gap-2">
                    <Progress value={project.progress} className="w-14" />
                    <span className="text-[10px] text-[#5F6799]">
                      {project.progress}%
                    </span>
                  </div>
                </td>
                <td className="px-3 py-0 text-[11px] text-[#5F6799]">
                  {project.deadline}
                </td>
                <td className="px-3 py-0">
                  <Badge variant={priorityBadge[project.priority]}>
                    {project.priority.charAt(0).toUpperCase() +
                      project.priority.slice(1)}
                  </Badge>
                </td>
                <td className="px-3 py-0 text-[11px] text-[#5F6799]">
                  {project.files}
                </td>
                <td className="px-3 py-0">
                  <div className="flex gap-0.5">
                    <button
                      type="button"
                      className="flex h-7 w-7 items-center justify-center rounded-md text-[#5F6799] hover:bg-gray-100 transition-colors"
                    >
                      <Eye className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      className="flex h-7 w-7 items-center justify-center rounded-md text-[#5F6799] hover:bg-gray-100 transition-colors"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      className="flex h-7 w-7 items-center justify-center rounded-md text-[#5F6799] hover:bg-gray-100 transition-colors"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="flex items-center justify-between border-t border-[#D9DBEA] px-4 py-2.5">
        <p className="text-[10px] text-[#5F6799]">
          Showing {(page - 1) * perPage + 1} to{" "}
          {Math.min(page * perPage, filtered.length)} of {filtered.length}
        </p>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => setPage(Math.max(1, page - 1))}
            disabled={page <= 1}
            className="flex h-7 w-7 items-center justify-center rounded-md text-[#5F6799] hover:bg-gray-100 disabled:opacity-40 transition-colors"
          >
            <ChevronLeft className="h-3.5 w-3.5" />
          </button>
          {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
            <button
              type="button"
              key={p}
              onClick={() => setPage(p)}
              className={`flex h-7 w-7 items-center justify-center rounded-md text-[10px] font-medium transition-colors ${
                p === page
                  ? "bg-[#030526] text-white"
                  : "text-[#5F6799] hover:bg-gray-100"
              }`}
            >
              {p}
            </button>
          ))}
          <button
            type="button"
            onClick={() => setPage(Math.min(totalPages, page + 1))}
            disabled={page >= totalPages}
            className="flex h-7 w-7 items-center justify-center rounded-md text-[#5F6799] hover:bg-gray-100 disabled:opacity-40 transition-colors"
          >
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </Card>
  );
}
