# UI refinement regression review

Compared every file in `587168f..9954b61`. This correction is based on deployed `9954b61`, on the same feature branch.

## Verified source regressions and restorations

- Card layout added `height: 100%`, three-row subgrid spanning, and intrinsic image participation in grid track sizing. Replaced with the baseline compact flex layout, a bounded 4:3 preview, absolutely constrained contained artwork, and ordinary responsive grid tracks. No reserved title/metadata height remains.
- Single-line filename ellipsis became a two-line title, while metadata and action ancestors lacked sufficient width constraints. Restored ellipsis with the full name in `title`; added width/min-width/max-width constraints, safe metadata wrapping, and wrapping card controls.
- Card CSS restyled **every** descendant decision button, including dialogs. Removed that broad rule. New control sizing applies only to immediate card action buttons; dialogs keep their original control styling.
- Card-level `overflow-hidden` can clip the absolute Change decision menu. Only the preview clips artwork now; the menu can remain visible. Whether this caused a specific missing production button is not established without the screenshot/session.
- Progress summary was replaced whenever Start/Resume was available. Restored it alongside contextual guidance; the calculation and button eligibility are unchanged.
- Specific design-gate notice headings were replaced by a generic heading. Restored `designNotice.title` inside WorkflowContext.
- Task/subtask two-column breakpoint changed from `lg` to `xl`, moving Review Actions, Progress and assignment controls below the long main column at tablet/small desktop widths. Restored `lg` and added `min-w-0` on both columns.
- Restored the Review Actions label and original detail-description subtitle, retaining responsibility information.

No action handler, approval/revision/delegation permission predicate, history section or backend request was deleted in the 24-file comparison. Controls clipped or displaced by layout are distinguished from deleted or unauthorized actions. No claim is made that an unseen production screenshot has been reproduced.

## Found by the browser checks

- The Change decision menu was 256px wide and fixed to its button's right edge, so on the leftmost card it left the screen. It now renders in the page body (`AnchoredMenu`), stays inside the viewport on all sides, and supports arrow keys, Escape and outside click.
- With three actions in a row, View Design shrank to one letter per line. The row now wraps instead. No earlier assertion covered this; one was added.

### Menu dismissal (run 47336997714)

- Five of 30 scenarios failed, one per width, because the menu stayed open. The steps before it had passed and the failure pictures show the full-height window with the pointer away from the button. Only the click outside the menu fits that. Why the single `pointerdown` listener on the document did not close it is not established: the old test recorded no events.
- Dismissal no longer depends on that one listener. A press or a click outside closes the menu, both caught on the window. It also closes when its button is scrolled or resized out of view; before, it stayed at the screen edge.
- The decision dialog did not take focus, so focus stayed on the page behind it and was lost on Cancel. It now uses the same focus handling as the other dialogs, including Escape to close.
- The test ran all dismissals in one sequence with identical waits, so the first failure hid the rest. Each is now a named step on a fresh render, and a failure lists the events the page received.

## All 24 refinement files

Paths below are relative to the frontend repository.

| File | Review result |
| --- | --- |
| `.github/workflows/live-screens-frontend-ci.yml` | Prior changes additive. Add CI-only Chromium geometry/visibility checks and screenshot artifact; existing checks retained. |
| `src/app/globals.css` | Remove card subgrid, percentage height and broad descendant button overrides; retain motion, focus and reduced-motion improvements. |
| `src/app/tasks/[taskId]/loading.tsx` | Additive loading boundary; retained. |
| `src/app/tasks/[taskId]/page.tsx` | All sections still present. Restore tablet sidebar placement; constrain columns. |
| `src/app/tasks/[taskId]/subtasks/[subtaskId]/page.tsx` | Same finding and correction as task detail. |
| `src/app/tasks/page.tsx` | History-state preservation only; retained. |
| `src/components/approvals/ApprovalsDataTable.tsx` | Thumbnail contain-fit only; no removed rows/controls; retained. |
| `src/components/approvals/DesignRevisionActions.tsx` | All handlers/conditions unchanged; contextual wrapper retained. Menu clipping addressed in card ancestor. |
| `src/components/layout/AppShell.tsx` | Header/sidebar/children retained; navigation continuity retained. |
| `src/components/layout/ContentViewport.tsx` | Scroll restoration only; retained. No content/permission cache. |
| `src/components/tasks/review/AssignWorkDialog.tsx` | All fields/controls retained; focus and bounded scrolling retained. Broad card-button override removed upstream. |
| `src/components/tasks/review/DesignPreviewCard.tsx` | Action predicates and all metadata remain. Restore compact proportions and filename truncation; bound image/body/footer/controls. |
| `src/components/tasks/review/ReviewActionsCard.tsx` | All mutation controls/eligibility retained. Restore specific notice heading and Review Actions label. |
| `src/components/tasks/review/SubtaskRevisionsCard.tsx` | Additive guidance; all rows/actions retained. |
| `src/components/tasks/review/TaskProgressCard.tsx` | Restore replaced summary. Progress formula and Start/Resume controls unchanged. |
| `src/components/tasks/review/TaskReviewHeader.tsx` | Restore detail subtitle alongside responsibility; status/priority/deadline indicators retained. |
| `src/components/tasks/review/TaskReviewSkeleton.tsx` | Accessibility label only; retained. |
| `src/components/tasks/review/WorkflowContext.tsx` | Additive presentation component; retained. |
| `src/components/ui/ApprovalConfirmDialog.tsx` | All fields/buttons retained; focus/mobile constraints retained. |
| `src/components/ui/Button.tsx` | Focus, gap and duration only; no children/handlers removed; retained. |
| `src/hooks/use-dialog-focus.ts` | Focus/Escape handling retains pending close guards; retained. |
| `src/hooks/use-tasks.ts` | Filter restoration and initial-fetch guard; no row/permission filtering removed; retained. |
| `src/lib/task-list-location.test.ts` | Additive regression coverage; retained. |
| `src/lib/task-list-location.ts` | URL filter/pagination serialization only; retained. |

## Visual acceptance and limits

The existing production-build CI job now bundles the **actual** DesignPreviewCard with synthetic query data and a routing stub, using its production CSS. Chromium runs 40 scenarios at 1440, 1024, 768, 390 and 320 px: single and three differently proportioned artworks; very long filenames; pending, approved, revision-required and historical approval states; assignee, reviewer, integrator and read-only controls. It checks preview ratio, contain-fit, compact bounds, overflow, equal heights within a row, tooltip/ellipsis, required/forbidden controls and menu visibility. Drafts and Removed Designs are also drawn with a very long unbroken filename and compared with the same cards under a short name: card and preview size, button positions and reachable controls must match. Screenshots and metrics are uploaded as `design-card-visual-acceptance`.

The fixture does not verify backend mutations, full-page navigation, production fonts or real-account permissions. No local builds/tests/lint/typechecks/browser tests ran. CI results and human review of screenshots remain pending at commit time. The referenced production screenshot was not attached to the latest request; live production visual acceptance remains unverified.
