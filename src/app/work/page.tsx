import type { Metadata } from 'next';
import Link from 'next/link';
import Picture from '@/components/ui/Picture';
import WorkCta from './WorkCta';
import { Laptop, Phone } from './Devices';
import { projects, type WorkProject } from '@/data/work';
import { pageMetadata } from '@/lib/seo';

export const metadata: Metadata = pageMetadata({
  path: '/work',
  title: 'Our Work: Software Built by Toko',
  description:
    'Websites and software designed and built by Toko in Yola, including Mutara, RIBA, EECH and FlockInsight. Open them, use them, and start a project with us.',
});

/** The first project in the list gets the big feature. */
const [star, ...others] = projects;

/** How many of the others show before "Show more". */
const FIRST = 3;

function StarProject({ project }: { project: WorkProject }) {
  return (
    <article className="relative grid overflow-hidden rounded-3xl bg-[#1b2142] text-white xl:grid-cols-[0.7fr_1.3fr] xl:items-center">
      <div className="p-6 pt-8 sm:p-10 xl:py-12 xl:pl-12 xl:pr-0">
        <span className="rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-white">{project.category}</span>
        <h3 className="mt-5 text-4xl text-white md:text-5xl">{project.name}</h3>
        <p className="mt-4 text-lg text-white/90">{project.summary}</p>
        <p className="mt-4 text-white/75">{project.solution}</p>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <Link
            href={`/work/${project.slug}`}
            className="inline-flex min-h-12 items-center justify-center rounded-xl bg-white px-6 py-3 font-semibold text-[#1b2142] transition-colors hover:bg-white/90"
          >
            Read case study
          </Link>
          <a
            href={project.url}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Visit ${project.name}`}
            className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-white/30 px-6 py-3 font-semibold text-white transition-colors hover:bg-white/10"
          >
            Visit site <span aria-hidden>↗</span>
          </a>
        </div>
      </div>

      {/* Small screens get the phone alone, where the text is still readable.
          A hidden lazy picture is never downloaded. */}
      <div className="px-6 pb-8 pt-2 sm:hidden">
        <Phone slug={project.slug} name={project.name} className="mx-auto w-52" sizes="208px" />
      </div>
      <div className="hidden px-10 pb-10 sm:block xl:p-12">
        <Picture
          src={`/images/work/${project.slug}.jpg`}
          alt={`The ${project.name} home page`}
          aspect="aspect-[2/1]"
          rounded={false}
          className="rounded-xl shadow-2xl ring-1 ring-white/15 [&_img]:object-top"
          sizes="(max-width: 1280px) 85vw, 720px"
        />
      </div>
    </article>
  );
}

function ProjectGrid({ items }: { items: WorkProject[] }) {
  return (
    <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
      {items.map((project) => (
        <article key={project.slug} className="card group relative flex flex-col overflow-hidden md:max-lg:last:odd:col-span-2">
          <Picture
            src={`/images/work/${project.slug}.jpg`}
            alt={`The ${project.name} home page`}
            aspect="aspect-[16/10]"
            rounded={false}
            className="border-b border-line"
            sizes="(max-width: 1024px) 92vw, 400px"
          />
          <div className="flex flex-1 flex-col items-start p-5 sm:p-6">
            <span className="rounded-full bg-brand-soft px-3 py-1 text-xs font-semibold text-brand">
              {project.category}
            </span>
            <h3 className="mt-3 transition-colors group-hover:text-brand">
              {/* Stretched over the card, so the whole card opens the case study. */}
              <Link href={`/work/${project.slug}`} className="after:absolute after:inset-0">
                {project.name}
              </Link>
            </h3>
            <p className="mb-4 mt-2 text-ink-muted">{project.summary}</p>
            <div className="mt-auto flex w-full flex-wrap items-center justify-between gap-x-6 text-sm font-semibold">
              <span className="py-3 text-brand" aria-hidden>
                Read case study →
              </span>
              <a
                href={project.url}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Visit ${project.name}`}
                className="relative z-10 py-3 text-ink-muted transition-colors hover:text-brand"
              >
                Visit site <span aria-hidden>↗</span>
              </a>
            </div>
          </div>
        </article>
      ))}
    </div>
  );
}

export default function WorkPage() {
  return (
    <>
      {/* Same hero as /corporate, /about and /impact, but without `reveal`: nothing
          on this page waits for a script before it can be seen. */}
      <section className="relative overflow-hidden bg-surface-sunken pt-32 pb-14 md:pt-44 md:pb-20">
        <div className="aurora" aria-hidden />
        <div className="section-container relative z-10">
          <div className="grid items-center gap-10 lg:grid-cols-[1fr_1fr] lg:gap-14">
            <div>
              <p className="eyebrow">Our work</p>
              <h1 className="mt-4">We teach software. We also build it.</h1>
              <p className="prose-measure mt-6 text-lg text-ink-muted">
                Toko designs and builds websites and software that people use every day, from group savings to
                online shopping. Everything on this page is live, so open one and try it.
              </p>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <a href="#projects" className="btn-primary">
                  See our projects
                </a>
                <Link href="/contact" className="btn-secondary">
                  Start a project
                </Link>
              </div>
            </div>

            {/* RIBA and EECH here; the big feature below shows a different one. */}
            <div className="relative pb-8 sm:pb-10">
              <Laptop slug="riba" name="RIBA" />
              <Phone slug="eech" name="EECH" className="absolute bottom-0 right-0 w-[23%]" sizes="(max-width: 1024px) 22vw, 135px" />
            </div>
          </div>
        </div>
      </section>

      <section id="projects" className="section-padding scroll-mt-20 bg-surface">
        <div className="section-container">
          <div className="prose-measure">
            <p className="eyebrow">Projects</p>
            <h2 className="mt-4">What we have built.</h2>
          </div>

          <div className="mt-10 space-y-6">
            <StarProject project={star} />
            <ProjectGrid items={others.slice(0, FIRST)} />
          </div>

          {/* Plain HTML, no script: works at once, and the hidden pictures are
              not downloaded until somebody asks for them. */}
          {others.length > FIRST && (
            <details className="group/more mt-8">
              <summary className="btn-secondary mx-auto flex w-full cursor-pointer list-none group-open/more:hidden sm:w-fit [&::-webkit-details-marker]:hidden">
                Show more projects
              </summary>
              <ProjectGrid items={others.slice(FIRST)} />
            </details>
          )}
        </div>
      </section>

      <WorkCta />
    </>
  );
}
