interface CalendlyButtonProps {
  url?: string;
  text?: string;
  className?: string;
}

/** Direct scheduling link that only connects to Calendly after activation. */
export default function CalendlyButton({
  url = 'https://calendly.com/jonaschlegel',
  text = 'Schedule a call',
  className = '',
}: CalendlyButtonProps) {
  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      className={`book-action book-action-secondary ${className}`}
    >
      {text}
      <span className="sr-only"> (opens in a new tab)</span>
    </a>
  );
}
