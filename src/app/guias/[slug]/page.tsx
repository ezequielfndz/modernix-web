import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Doc } from "@/components/doc";
import { guides } from "@/data/guides";

interface Props {
  params: Promise<{ slug: string }>;
}

const find = async (params: Props["params"]) => {
  const { slug } = await params;
  return guides.find((g) => g.slug === slug);
};

export const generateStaticParams = () => guides.map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const guide = await find(params);
  return guide ? { title: guide.title, description: guide.intro } : {};
}

export default async function Page({ params }: Props) {
  const guide = await find(params);
  if (!guide) notFound();
  return (
    <Doc title={guide.title} intro={guide.intro}>
      {guide.sections.map(([title, text]) => (
        <section key={title}>
          <h2>{title}</h2>
          <p>{text}</p>
        </section>
      ))}
      <p className="flex flex-wrap gap-x-6">
        <Link href={guide.next.href} className="flex min-h-11 items-center underline">{guide.next.label}</Link>
        <Link href="/guias" className="flex min-h-11 items-center underline">Otras guías</Link>
      </p>
    </Doc>
  );
}
