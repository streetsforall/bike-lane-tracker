const FEEDBACK_FORM_URL =
  'https://docs.google.com/forms/d/e/1FAIpQLScpHTWolH7PpjZnBXWgV76iFNKhtGlxbzAjWEU-lV3KCRVrWg/viewform';

/** Inline text linking to the feedback form */
function FeedbackPrompt() {
  return (
    <>
      Notice anything wrong or missing?{' '}
      <a
        href={FEEDBACK_FORM_URL}
        target="_blank"
        rel="noopener noreferrer"
        className="underline"
      >
        Let us know
      </a>
    </>
  );
}

export default FeedbackPrompt;
