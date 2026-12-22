import Picture from '@/components/ui/Picture';

/** A project's phone screenshot inside a phone. Size it with `className`. */
export function Phone({
  slug,
  name,
  sizes,
  className = '',
}: {
  slug: string;
  name: string;
  sizes: string;
  className?: string;
}) {
  return (
    <div className={`rounded-[14%/6.6%] bg-neutral-900 p-1 shadow-2xl ring-1 ring-white/20 sm:p-1.5 ${className}`}>
      <Picture
        src={`/images/work/${slug}-phone.jpg`}
        alt={`${name} on a phone`}
        aspect="aspect-[390/844]"
        rounded={false}
        className="rounded-[12%/5.6%]"
        sizes={sizes}
      />
    </div>
  );
}

/** A project's home page inside a laptop. */
export function Laptop({ slug, name }: { slug: string; name: string }) {
  return (
    <div>
      <div className="mx-[6%] rounded-t-xl bg-neutral-900 p-[1.6%] pb-[2%] ring-1 ring-white/20 sm:rounded-t-2xl">
        <Picture
          src={`/images/work/${slug}.jpg`}
          alt={`${name} on a laptop`}
          aspect="aspect-[16/10]"
          rounded={false}
          className="rounded-[3px]"
          priority
          sizes="(max-width: 1024px) 82vw, 42vw"
        />
      </div>
      <div className="relative h-3 rounded-b-2xl bg-gradient-to-b from-neutral-300 to-neutral-500 shadow-2xl sm:h-4">
        <div className="mx-auto h-1/2 w-[16%] rounded-b-md bg-neutral-500/60" />
      </div>
    </div>
  );
}
