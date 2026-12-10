import Link from "next/link";
import { ArrowRight } from "lucide-react";
export function CTABanner({ title, body, primary, secondary }: { title: string; body: string; primary: {label:string;href:string}; secondary?: {label:string;href:string} }) {
  return <section className="mx-auto mb-3 w-[calc(100%-1rem)] max-w-[1520px] overflow-hidden rounded-[1.75rem] bg-sand py-16 sm:rounded-[2.5rem] md:py-20"><div className="container-shell flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between">
    <div className="max-w-3xl"><h2 className="mt-4 font-heading text-3xl font-bold text-forest md:text-4xl">{title}</h2><p className="mt-4 text-ink/72 leading-7">{body}</p></div>
    <div className="flex flex-wrap gap-4"><Link href={primary.href} className="btn-primary">{primary.label} <ArrowRight size={16} /></Link>{secondary && <Link href={secondary.href} className="btn-outline">{secondary.label}</Link>}</div>
  </div></section>;
}
