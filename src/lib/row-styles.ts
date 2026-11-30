/*
 * The look of a row that opens a page. On hover or keyboard focus it tints and lifts by 1px. The lift uses "translate"
 * and a shadow, so no other row moves; it is dropped for people who ask for reduced motion. The shadow falls only
 * downwards, into the next row or the space under the list, so a scrolling container does not cut it off.
 */
const liftBehaviour = [
  "relative z-0 cursor-pointer",
  "transition-[translate,box-shadow,background-color] duration-150 ease-out motion-reduce:transition-none",
  "hover:z-10 hover:shadow-[0_4px_8px_-3px_rgba(16,24,40,0.18)] motion-safe:hover:-translate-y-px",
  "focus-visible:z-10 focus-visible:shadow-[0_4px_8px_-3px_rgba(16,24,40,0.18)]",
  "motion-safe:focus-visible:-translate-y-px",
  "focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#5665F8]",
].join(" ");

export const liftClasses = `bg-white hover:bg-[#EAF0FC] focus-visible:bg-[#EAF0FC] ${liftBehaviour}`;

/** A table row. Its table needs "border-separate border-spacing-0", and room below for the last row's shadow. */
export const tableRowClasses = `group ${liftClasses}`;

/** A subtask listed under its parent: a slightly darker row, with a bluer tint on hover and focus so it stands out. */
export const subtaskRowClasses = `group bg-[#EDF1F8] hover:bg-[#DFE8F8] focus-visible:bg-[#DFE8F8] ${liftBehaviour}`;

/** Separators sit on the cells, so each one moves with its row. */
export const rowSeparatorClasses = "border-b border-[#E5E7EB] group-last:border-b-0";
