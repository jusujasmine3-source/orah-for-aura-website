'use client'

import { useActionState, useState } from 'react'
import { submitReview, type ActionResult } from '@/app/actions/public'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

export function ReviewForm() {
  const [state, action, pending] = useActionState<ActionResult | null, FormData>(submitReview, null)
  const [rating, setRating] = useState(5)

  if (state?.ok) {
    return <p role="status" className="rounded-lg bg-secondary p-4 text-sm">Thank you! Your review has been sent for approval.</p>
  }

  return (
    <form action={action} className="flex flex-col gap-4">
      <fieldset>
        <legend className="mb-2 text-sm font-medium">Rating</legend>
        <div className="flex gap-1">
          {[1, 2, 3, 4, 5].map((i) => (
            <label key={i} className="cursor-pointer">
              <input type="radio" name="rating" value={i} checked={rating === i} onChange={() => setRating(i)} className="peer sr-only" />
              <span className={cn('flex size-10 items-center justify-center rounded-full border text-sm peer-focus-visible:ring-3 peer-focus-visible:ring-ring/40', i <= rating ? 'border-primary bg-primary text-primary-foreground' : 'border-border bg-card')}>
                {i}
                <span className="sr-only"> star{i > 1 ? 's' : ''}</span>
              </span>
            </label>
          ))}
        </div>
      </fieldset>
      <div className="flex flex-col gap-1.5">
        <label htmlFor="review-name" className="text-sm font-medium">Your name</label>
        <input id="review-name" name="name" required maxLength={80} className="field" />
      </div>
      <div className="flex flex-col gap-1.5">
        <label htmlFor="review-comment" className="text-sm font-medium">Your feedback</label>
        <textarea id="review-comment" name="comment" required maxLength={1000} rows={4} className="field" />
      </div>
      {state?.error && <p role="alert" className="text-sm text-destructive">{state.error}</p>}
      <Button type="submit" disabled={pending} className="h-11 rounded-full">
        {pending ? 'Sending…' : 'Submit review'}
      </Button>
    </form>
  )
}
