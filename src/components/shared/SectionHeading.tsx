interface SectionHeadingProps {
  title: string;
  subtitle?: string;
}

/** Centered title + subtitle used at the top of every home page section. */
export default function SectionHeading({ title, subtitle }: SectionHeadingProps) {
  return (
    <div className="mx-auto max-w-2xl text-center">
      <h2 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
        {title}
      </h2>
      {subtitle && (
        <p className="mt-3 text-base text-slate-500">{subtitle}</p>
      )}
    </div>
  );
}
