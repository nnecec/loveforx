import type { ReactNode } from "react";
import { Card, CardContent } from "@/components/ui/card";

export interface HeroStat {
  label: string;
  value: string | number;
}

interface OptionsHeroProps {
  eyebrow: string;
  title: string;
  description: string;
  stats: HeroStat[];
  children?: ReactNode;
}

export function OptionsHero({ eyebrow, title, description, stats, children }: OptionsHeroProps) {
  return (
    <Card data-testid="options-hero">
      <CardContent className="flex flex-col gap-6 p-5 sm:p-7 lg:p-8">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
          <div className="max-w-3xl space-y-4">
            <p className="text-[10px] uppercase tracking-[0.4em] text-muted-foreground">
              {eyebrow}
            </p>
            <h1 className="text-3xl font-semibold tracking-tight text-foreground sm:text-4xl lg:text-5xl">
              {title}
            </h1>
            <p className="max-w-2xl text-sm leading-6 text-muted-foreground sm:text-base">
              {description}
            </p>
          </div>
          {children ? <div className="flex w-full max-w-60 flex-col gap-4">{children}</div> : null}
        </div>
      </CardContent>
    </Card>
  );
}
