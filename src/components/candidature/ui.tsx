import Link from "next/link";
import { AlertCircle, ArrowLeft, ArrowRight, Check } from "lucide-react";
import { cn } from "@/lib/utils";

export const STEPS = [
  { id: "documents", label: "Documents" },
  { id: "parents", label: "Parents" },
  { id: "enfant", label: "Candidat" },
  { id: "pieces", label: "Pièces jointes" },
  { id: "recap", label: "Récapitulatif" },
] as const;

export type StepId = (typeof STEPS)[number]["id"];

export function BackLink({
  onClick,
  href,
  children = "Retour",
}: {
  onClick?: () => void;
  href?: string;
  children?: React.ReactNode;
}) {
  const className =
    "group inline-flex h-9 items-center gap-2 text-sm text-stone-600 transition-colors hover:text-stone-900";
  const content = (
    <>
      <ArrowLeft
        className="h-4 w-4 transition-transform group-hover:-translate-x-0.5"
        strokeWidth={1.5}
      />
      {children}
    </>
  );
  if (href) {
    return (
      <Link href={href} className={className}>
        {content}
      </Link>
    );
  }
  return (
    <button type="button" onClick={onClick} className={className}>
      {content}
    </button>
  );
}

export function Stepper({ current }: { current: StepId }) {
  const index = STEPS.findIndex((s) => s.id === current);
  return (
    <ol className="grid grid-cols-5 gap-2" aria-label="Progression de la candidature">
      {STEPS.map((s, i) => {
        const done = i < index;
        const active = i === index;
        return (
          <li key={s.id} aria-current={active ? "step" : undefined}>
            <div
              className={cn(
                "h-0.5 rounded-full",
                done ? "bg-stone-900" : active ? "bg-bleu" : "bg-stone-900/10"
              )}
            />
            <div
              className={cn(
                "mt-2.5 flex items-center gap-2 font-mono text-xs",
                active ? "text-stone-900" : done ? "text-stone-600" : "text-stone-400"
              )}
            >
              {done ? (
                <Check className="h-3.5 w-3.5" strokeWidth={1.5} />
              ) : (
                <span>{String(i + 1).padStart(2, "0")}</span>
              )}
              <span className="hidden font-sans text-sm sm:inline">{s.label}</span>
            </div>
          </li>
        );
      })}
    </ol>
  );
}

export function StepShell({
  current,
  title,
  description,
  onBack,
  children,
}: {
  current: StepId;
  title: React.ReactNode;
  description?: string;
  onBack: () => void;
  children: React.ReactNode;
}) {
  const index = STEPS.findIndex((s) => s.id === current);
  return (
    <div className="cand-in">
      <BackLink onClick={onBack} />
      <div className="mt-6">
        <Stepper current={current} />
      </div>
      <header className="mt-12 mb-10 max-w-2xl">
        <p className="font-mono text-xs text-stone-500">
          Étape {index + 1} sur {STEPS.length}
        </p>
        <h1 className="mt-3 font-heading text-4xl font-semibold leading-[1.05] text-stone-900 sm:text-5xl">
          {title}
        </h1>
        {description && (
          <p className="mt-4 text-base leading-relaxed text-stone-600">{description}</p>
        )}
      </header>
      {children}
    </div>
  );
}

export function Panel({
  className,
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <section
      className={cn(
        "rounded-2xl border border-stone-900/10 bg-white p-6 sm:p-8",
        className
      )}
    >
      {children}
    </section>
  );
}

export function PanelHeader({
  title,
  description,
}: {
  title: string;
  description?: string;
}) {
  return (
    <div>
      <h2 className="text-lg font-medium text-stone-900">{title}</h2>
      {description && <p className="mt-1 text-sm text-stone-600">{description}</p>}
    </div>
  );
}

export function SubHeading({
  children,
  description,
}: {
  children: React.ReactNode;
  description?: string;
}) {
  return (
    <div>
      <h3 className="text-base font-medium text-stone-900">{children}</h3>
      {description && <p className="mt-1 text-sm text-stone-600">{description}</p>}
    </div>
  );
}

export function Required() {
  return (
    <span className="text-red-700" aria-hidden="true">
      *
    </span>
  );
}

export function FieldError({ message }: { message: string }) {
  return (
    <p className="mt-1.5 flex items-center gap-1.5 text-xs text-red-700" role="alert">
      <AlertCircle className="h-3.5 w-3.5 shrink-0" strokeWidth={1.5} />
      {message}
    </p>
  );
}

export function Notice({ children }: { children: React.ReactNode }) {
  return (
    <div className="border-l-2 border-bleu bg-stone-100 py-3 pr-4 pl-4 text-sm leading-relaxed text-stone-700">
      {children}
    </div>
  );
}

export function ErrorBanner({ children }: { children: React.ReactNode }) {
  return (
    <div
      role="alert"
      className="flex items-center gap-2.5 rounded-[10px] border border-red-700/25 bg-red-50 px-4 py-3 text-sm text-red-800"
    >
      <AlertCircle className="h-4 w-4 shrink-0" strokeWidth={1.5} />
      {children}
    </div>
  );
}

const buttonBase =
  "inline-flex h-11 items-center justify-center gap-2 rounded-[10px] px-6 text-[15px] font-medium transition-[background-color,transform] duration-150 active:scale-[0.98] disabled:cursor-not-allowed disabled:active:scale-100";

export function PrimaryButton({
  className,
  children,
  arrow = true,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { arrow?: boolean }) {
  return (
    <button
      type="button"
      className={cn(
        buttonBase,
        "group bg-jaune text-nuit hover:bg-jaune-clair disabled:bg-stone-200 disabled:text-stone-500",
        className
      )}
      {...props}
    >
      {children}
      {arrow && (
        <ArrowRight
          className="h-4 w-4 transition-transform group-hover:translate-x-0.5"
          strokeWidth={1.5}
        />
      )}
    </button>
  );
}

export function SecondaryLink({
  href,
  children,
  className,
}: {
  href: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <Link
      href={href}
      className={cn(
        buttonBase,
        "border border-stone-900/15 bg-white text-stone-900 hover:bg-stone-100",
        className
      )}
    >
      {children}
    </Link>
  );
}

export function StepFooter({ children }: { children: React.ReactNode }) {
  return <div className="flex justify-end">{children}</div>;
}
