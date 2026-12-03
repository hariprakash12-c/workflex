
import { useState } from "react";
import { Star, Send } from "lucide-react";

function ReviewForm({
  onSubmit,
  loading = false,
  targetName = "this user",
}) {
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setSuccess("");

    if (rating < 1 || rating > 5) {
      setError("Please select a rating.");
      return;
    }

    if (comment.trim().length < 5) {
      setError("Please write at least 5 characters.");
      return;
    }

    if (typeof onSubmit !== "function") {
      setError("Review submission is currently unavailable.");
      return;
    }

    try {
      await onSubmit({
        rating,
        comment: comment.trim(),
      });

      setRating(5);
      setComment("");
      setSuccess("Your review has been submitted.");
    } catch (err) {
      setError(err?.message || "Unable to submit your review.");
    }
  };

  return (
    <form className="review-form" onSubmit={handleSubmit}>
      <h3>Write a Review</h3>
      <p>Share your experience working with {targetName}.</p>

      <label>Rating</label>

      <div className="review-form-stars">
        {[1, 2, 3, 4, 5].map((value) => (
          <button
            key={value}
            type="button"
            onClick={() => setRating(value)}
            aria-label={`Rate ${value} out of 5`}
            aria-pressed={rating === value}
          >
            <Star
              size={27}
              fill={value <= rating ? "currentColor" : "none"}
              className={value <= rating ? "star-filled" : "star-empty"}
            />
          </button>
        ))}
      </div>

      <label htmlFor="review-comment">Your feedback</label>
      <textarea
        id="review-comment"
        value={comment}
        onChange={(event) => setComment(event.target.value)}
        placeholder="Describe your experience..."
        rows={4}
        maxLength={1000}
        required
      />

      {error && <p className="form-error" role="alert">{error}</p>}
      {success && <p className="form-success" role="status">{success}</p>}

      <button type="submit" disabled={loading}>
        <Send size={16} />
        {loading ? "Submitting..." : "Submit Review"}
      </button>
    </form>
  );
}

export default ReviewForm;
