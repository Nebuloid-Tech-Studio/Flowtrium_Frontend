/**
 * What the design review page offers for the version on screen. A draft has not been submitted, so there is nothing to
 * review or comment on yet: its author can look at it and download it, and replaces or removes it from the task page.
 * The server refuses comments and decisions on drafts; this keeps the controls out of the way.
 */
export interface ReviewPageTools {
  /** Pins and comments on the design. */
  annotate: boolean;
  /** The comment list. */
  comments: boolean;
}

export function reviewPageTools(versionStatus: string | null | undefined, canComment: boolean): ReviewPageTools {
  const submitted = versionStatus !== "DRAFT";
  return { annotate: submitted && canComment, comments: submitted };
}
