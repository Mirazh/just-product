import { getDictionary } from "@/lib/i18n";

export function Audience() {
  const { audience } = getDictionary().landing;

  return (
    <section className="mx-auto max-w-5xl px-4 py-16 sm:px-6 sm:py-20">
      <div className="text-center">
        <h2 className="text-3xl font-bold tracking-tight">{audience.title}</h2>
        <p className="mx-auto mt-3 max-w-xl text-stone-600">
          {audience.subtitle}
        </p>
      </div>
      <div className="mt-8 flex flex-wrap justify-center gap-2.5">
        {audience.items.map((item) => (
          <span
            key={item}
            className="rounded-full border border-stone-200 bg-white px-4 py-2 text-sm font-medium text-stone-700 shadow-sm"
          >
            {item}
          </span>
        ))}
      </div>
    </section>
  );
}
