// src/components/reviewer/DiscussionForm.tsx
// POST /api/reviewer/ideas/{ideaId}/discussions
// Body: { userId, stageId, text, replyParent? }
// userId comes from useAuth() JWT payload (sub resolves to userId via profile, or
// we pass userId as a prop from the parent that already loaded the profile).
import React, { useState } from "react";
import { postDiscussion } from "../../utils/reviewerApi";
import { useShowToast } from "../../hooks/useShowToast";
import type { ReviewerDiscussionRequestDTO } from "../../utils/reviewerApi";

interface Props {
  ideaId: number;
  stageId: number;
  userId: number;
  replyParent?: number | null;
  onPosted?: () => void;
}

export const DiscussionForm: React.FC<Props> = ({
  ideaId,
  stageId,
  userId,
  replyParent = null,
  onPosted,
}) => {
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const toast = useShowToast();

  const maxLen = 2000;
  const remaining = maxLen - text.length;

  const handlePost = async () => {
    if (!userId) {
      toast.error("User ID not available. Please try refreshing the page.");
      return;
    }
    if (!text.trim()) {
      toast.warning("Comment cannot be empty.");
      return;
    }

    setBusy(true);
    try {
      const body: ReviewerDiscussionRequestDTO = {
        userId,
        stageId,
        text: text.trim(),
        ...(replyParent != null ? { replyParent } : {}),
      };
      await postDiscussion(ideaId, body);
      setText("");
      toast.success("Comment posted successfully!");
      onPosted?.();
    } catch (e: unknown) {
      toast.error(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className={`mt-2${replyParent ? " ms-4 ps-3 border-start" : ""}`}>
      <textarea
        className="form-control form-control-sm"
        rows={replyParent ? 2 : 3}
        maxLength={maxLen}
        placeholder={replyParent ? "Write a reply…" : "Write a comment…"}
        value={text}
        onChange={(e) => setText(e.target.value)}
        style={{ fontSize: ".85rem", resize: "vertical" }}
      />
      <div className="d-flex align-items-center justify-content-between mt-1 gap-2">
        <span className="text-muted" style={{ fontSize: ".75rem" }}>
          {remaining} chars left
        </span>
        <button
          className="btn btn-sm btn-primary"
          onClick={handlePost}
          disabled={busy || !text.trim()}
        >
          {busy ? (
            <>
              <span className="spinner-border spinner-border-sm me-1"></span>
              Posting…
            </>
          ) : replyParent ? (
            <>
              <i className="bi bi-reply me-1"></i>Reply
            </>
          ) : (
            <>
              <i className="bi bi-send me-1"></i>Post
            </>
          )}
        </button>
      </div>
    </div>
  );
};

export default DiscussionForm;
