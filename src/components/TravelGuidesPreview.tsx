import { ArrowRight, BookOpen, Clock } from 'lucide-react';
import { TRAVEL_GUIDES } from '../data/travelGuides';

interface TravelGuidesPreviewProps {
  onOpenBlog: () => void;
  onOpenArticle: (slug: string) => void;
}

export function TravelGuidesPreview({
  onOpenBlog,
  onOpenArticle,
}: TravelGuidesPreviewProps) {
  const previewGuides = TRAVEL_GUIDES.slice(0, 3);

  return (
    <section
      aria-labelledby="travel-guides-preview-heading"
      className="mx-auto max-w-[960px] px-4 mb-10"
    >
      <div className="flex items-end justify-between gap-3 mb-4">
        <div className="min-w-0">
          <h2
            id="travel-guides-preview-heading"
            className="text-[20px] sm:text-[22px] font-extrabold tracking-[-0.02em] text-[#0F172A] leading-tight"
          >
            Travel Guides &amp; Tips
          </h2>
          <p className="mt-1 text-[13px] sm:text-[14px] text-[#475569]">
            Practical checklists to compare fares, pack smart, and avoid surprise fees.
          </p>
        </div>

        <a
          href="/blog"
          onClick={(e) => {
            e.preventDefault();
            onOpenBlog();
          }}
          className="inline-flex items-center gap-1 shrink-0 text-[13px] font-semibold text-[#0B5ED7] hover:text-[#084298] transition-colors whitespace-nowrap py-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B5ED7] rounded"
        >
          <span>View all</span>
          <ArrowRight className="h-3.5 w-3.5 shrink-0" strokeWidth={2.25} />
        </a>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {previewGuides.map((guide) => (
          <article
            key={guide.slug}
            className="group flex flex-col rounded-[20px] bg-white p-5 border border-[#E2E8F0]/80 shadow-[0_6px_20px_rgba(15,23,42,0.05)] hover:border-[#BFDBFE] hover:shadow-[0_10px_28px_rgba(11,94,215,0.09)] transition-all"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1 rounded-full bg-[#EFF6FF] border border-[#BFDBFE]/80 px-2.5 py-0.5 text-[11px] font-bold text-[#0B5ED7]">
                <BookOpen className="h-3 w-3 shrink-0" strokeWidth={2.2} />
                <span>{guide.category}</span>
              </span>
              <span className="inline-flex items-center gap-1 text-[11.5px] font-medium text-[#64748B] whitespace-nowrap">
                <Clock className="h-3 w-3 shrink-0" strokeWidth={2} />
                <span>{guide.readTime}</span>
              </span>
            </div>

            <h3 className="mt-3 text-[15.5px] font-bold leading-[1.35] text-[#0F172A] group-hover:text-[#0B5ED7] transition-colors">
              <a
                href={`/blog/${guide.slug}`}
                onClick={(e) => {
                  e.preventDefault();
                  onOpenArticle(guide.slug);
                }}
                className="focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B5ED7] rounded"
              >
                {guide.title}
              </a>
            </h3>

            <p className="mt-2 flex-1 text-[13px] leading-[1.55] text-[#475569] line-clamp-2">
              {guide.excerpt}
            </p>

            <div className="mt-4 pt-3 border-t border-[#F1F5F9] flex items-center justify-between gap-2">
              <span className="text-[11.5px] font-medium text-[#64748B]">
                Updated {guide.updatedDate}
              </span>
              <a
                href={`/blog/${guide.slug}`}
                onClick={(e) => {
                  e.preventDefault();
                  onOpenArticle(guide.slug);
                }}
                className="inline-flex items-center gap-1 text-[12.5px] font-bold text-[#0B5ED7] hover:text-[#084298] transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B5ED7] rounded"
              >
                <span>Read More</span>
                <ArrowRight className="h-3.5 w-3.5 shrink-0" strokeWidth={2.25} />
              </a>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
