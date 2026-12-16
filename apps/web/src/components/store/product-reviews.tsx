"use client";

import { Alert, AlertDescription, Button, Field, Input, Textarea } from "@canaveda/ui";
import { Star } from "lucide-react";
import { useState } from "react";
import { useRouter } from "next/navigation";

import { submitProductReview } from "@/app/(store)/shop/[slug]/review-actions";
import { AuthDialog } from "@/components/auth/auth-dialog";
import type { StoreProductReview } from "@/lib/storefront";

function Stars({ value, size = "sm" }: { value: number; size?: "sm" | "md" }) {
  const cls = size === "md" ? "size-5" : "size-4";
  return (
    <div className="flex items-center gap-0.5" aria-label={`${value} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <Star
          key={n}
          className={`${cls} ${n <= value ? "fill-accent text-accent" : "fill-transparent text-border-strong"}`}
          aria-hidden="true"
        />
      ))}
    </div>
  );
}

export function ProductReviews({
  productId,
  productSlug,
  reviews,
  summary,
  canReview,
}: {
  productId: string;
  productSlug: string;
  reviews: StoreProductReview[];
  summary: { average: number; count: number };
  canReview: boolean;
}) {
  const router = useRouter();
  const [rating, setRating] = useState(5);
  const [hover, setHover] = useState(0);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [ok, setOk] = useState(false);
  const [authOpen, setAuthOpen] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setOk(false);
    if (!canReview) {
      setAuthOpen(true);
      return;
    }
    setPending(true);
    try {
      const res = await submitProductReview({ productId, productSlug, rating, title, body });
      if (!res.ok) {
        if (res.code === "AUTH_REQUIRED") {
          setAuthOpen(true);
          return;
        }
        setError(res.error);
        return;
      }
      setOk(true);
      setTitle("");
      setBody("");
      router.refresh();
    } catch {
      setError("Could not save review. Try again.");
    } finally {
      setPending(false);
    }
  }

  return (
    <section className="mt-12 border-t border-border pt-10" aria-labelledby="reviews-heading">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 id="reviews-heading" className="font-display text-2xl sm:text-3xl">
            Reviews
          </h2>
          <div className="mt-2 flex items-center gap-3 text-sm text-muted-foreground">
            <Stars value={Math.round(summary.average)} />
            <span>
              {summary.count > 0
                ? `${summary.average.toFixed(1)} / 5 · ${summary.count} review${summary.count === 1 ? "" : "s"}`
                : "No reviews yet"}
            </span>
          </div>
        </div>
      </div>

      <div className="mt-8 grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,24rem)]">
        <div>
          {reviews.length === 0 ? (
            <p className="rounded-2xl border border-dashed border-border px-6 py-10 text-sm text-muted-foreground">
              Be the first to review this product.
            </p>
          ) : (
            <div className="space-y-6">
              {reviews.map((review) => (
                <article key={review.id} className="border-b border-border pb-6 last:border-b-0">
                  <div className="flex items-center justify-between gap-3">
                    <Stars value={review.rating} />
                    <time
                      className="text-xs text-muted-foreground"
                      dateTime={review.createdAt.toISOString()}
                    >
                      {new Date(review.createdAt).toLocaleDateString("en-US", {
                        month: "short",
                        day: "numeric",
                        year: "numeric",
                      })}
                    </time>
                  </div>
                  {review.title ? (
                    <h3 className="mt-2 text-sm font-medium text-foreground">{review.title}</h3>
                  ) : null}
                  {review.body ? (
                    <p className="mt-2 text-sm leading-relaxed text-muted-foreground whitespace-pre-line">
                      {review.body}
                    </p>
                  ) : null}
                  <p className="mt-3 text-xs text-muted-foreground">By {review.authorName}</p>
                </article>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-2xl border border-border bg-surface p-5 sm:p-6">
          <h3 className="text-base font-medium text-foreground">Write a review</h3>
          <p className="mt-1 text-sm text-muted-foreground">
            Share your experience with this product.
          </p>

          {error ? (
            <Alert variant="danger" className="mt-4">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          ) : null}
          {ok ? (
            <Alert variant="success" className="mt-4">
              <AlertDescription>Thanks — your review was saved.</AlertDescription>
            </Alert>
          ) : null}

          <form onSubmit={onSubmit} className="mt-5 space-y-4">
            <div>
              <span className="text-sm font-medium text-foreground">Rating</span>
              <div className="mt-2 flex items-center gap-1">
                {[1, 2, 3, 4, 5].map((n) => (
                  <button
                    key={n}
                    type="button"
                    onMouseEnter={() => setHover(n)}
                    onMouseLeave={() => setHover(0)}
                    onClick={() => setRating(n)}
                    aria-label={`Rate ${n} star${n === 1 ? "" : "s"}`}
                    className="p-0.5"
                  >
                    <Star
                      className={`size-6 ${(hover || rating) >= n ? "fill-accent text-accent" : "fill-transparent text-border-strong"}`}
                      aria-hidden="true"
                    />
                  </button>
                ))}
              </div>
            </div>

            <Field id="review-title" label="Title (optional)">
              <Input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                maxLength={120}
                placeholder="Short summary"
              />
            </Field>

            <Field id="review-body" label="Review">
              <Textarea
                value={body}
                onChange={(e) => setBody(e.target.value)}
                maxLength={2000}
                placeholder="What did you like? How was the material and fit?"
                rows={4}
              />
            </Field>

            <Button type="submit" loading={pending} className="w-full">
              {canReview ? "Submit review" : "Sign in to review"}
            </Button>
          </form>
        </div>
      </div>

      <AuthDialog open={authOpen} onOpenChange={setAuthOpen} nextPath={`/shop/${productSlug}`} />
    </section>
  );
}
