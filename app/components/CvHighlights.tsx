import type { FC } from 'react';

export interface CvHighlight {
  date: string;
  category: string;
  title: string;
  description: string;
  url?: string;
}

const CvHighlights: FC<{ highlights: CvHighlight[] }> = ({ highlights }) => (
  <section className="my-12">
    <h2 className="mb-3 font-merriweather text-2xl font-semibold">
      Selected Contributions & Recognition
    </h2>
    <p className="mb-6 max-w-3xl text-gray-600">
      Research, teaching, community work and recognition beyond the
      bibliography.
    </p>
    <div className="grid gap-3 md:grid-cols-2">
      {highlights.map((item) => (
        <article
          key={`${item.date}-${item.title}`}
          className="rounded-lg border border-gray-200 p-4"
        >
          <p className="mb-1 text-xs font-semibold uppercase text-primary-green">
            {item.date} · {item.category}
          </p>
          <h3 className="font-semibold text-gray-900">{item.title}</h3>
          <p className="mt-1 text-sm text-gray-600">{item.description}</p>
          {item.url && (
            <a
              href={item.url}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-2 inline-block text-sm text-primary-green underline"
            >
              Read more
            </a>
          )}
        </article>
      ))}
    </div>
  </section>
);

export default CvHighlights;
