import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import Picture from '@/components/ui/Picture';
import { domain, getProject, projects } from '@/data/work';
import { pageMetadata } from '@/lib/seo';
import WorkCta from '../WorkCta';

type Props = { params: { slug: string } };

export function generateStaticParams() {
  return projects.map(({ slug }) => ({ slug }));
}

export function generateMetadata({ params }: Props): Metadata {
  const project = getProject(params.slug);
  if (!project) return {};
  return pageMetadata({
    path: `/work/${project.slug}`,
    title: `${project.name} Case Study`,
    description: `${project.summary} See the problem it solves and what Toko built.`,
  });
}

export default function CaseStudyPage({ params }: Props) {
  const project = getProject(params.slug);
  if (!project) notFound();

  const next = projects[(projects.indexOf(project) + 1) % projects.length];

  return (
    <>
      <section className="relative overflow-hidden bg-surface-sunken pb-14 pt-28 md:pb-20 md:pt-44">
        <div className="aurora" aria-hidden />
        <div className="section-container relative z-10">
          <div className="grid items-center gap-10 lg:grid-cols-[1fr_1fr] lg:gap-14">
            <div>
              <Link href="/work" className="inline-block py-3 text-sm font-semibold text-brand">
                ← All projects
              </Link>
              <p className="eyebrow mt-4">{project.category}</p>
              <h1 className="mt-4">{project.name}</h1>
              <p className="prose-measure mt-5 text-lg text-ink-muted">{project.summary}</p>
              <a
                href={project.url}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-primary mt-8 w-full sm:w-auto"
              >
                Visit {domain(project.url)} <span aria-hidden>↗</span>
              </a>
            </div>
            <Picture
              src={`/images/work/${project.slug}.jpg`}
              alt={`The ${project.name} home page on a computer`}
              aspect="aspect-[16/10]"
              className="border border-line"
              priority
              sizes="(max-width: 1024px) 92vw, 46vw"
            />
          </div>
        </div>
      </section>

      <section className="section-padding bg-surface">
        <div className="section-container grid items-center gap-12 lg:grid-cols-[1.2fr_0.8fr] lg:gap-16">
          <div className="prose-measure space-y-10">
            <div>
              <h2>The problem</h2>
              <p className="mt-4 text-lg text-ink-muted">{project.problem}</p>
            </div>
            <div>
              <h2>What we built</h2>
              <p className="mt-4 text-lg text-ink-muted">{project.solution}</p>
            </div>
          </div>
          <Picture
            src={`/images/work/${project.slug}-phone.jpg`}
            alt={`${project.name} on a phone`}
            aspect="aspect-[390/844]"
            className="mx-auto w-full max-w-[15rem] border border-line-strong shadow-toko-lg sm:max-w-[17rem]"
            sizes="272px"
          />
        </div>
      </section>

      <section className="section-padding bg-surface-sunken">
        <div className="section-container">
          <h2>How it helps</h2>
          <dl className="mt-8 grid gap-x-10 gap-y-7 sm:grid-cols-2 md:mt-10">
            {project.features.map((feature) => (
              <div key={feature.title} className="border-t border-line-strong pt-5">
                <dt className="font-heading text-lg font-bold text-ink">{feature.title}</dt>
                <dd className="mt-1.5 text-ink-muted">{feature.text}</dd>
              </div>
            ))}
          </dl>
          {next !== project && (
            <p className="mt-12">
              <Link href={`/work/${next.slug}`} className="inline-block py-2 font-semibold text-brand">
                Next case study: {next.name} →
              </Link>
            </p>
          )}
        </div>
      </section>

      <WorkCta />
    </>
  );
}
