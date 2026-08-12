import { DocsIcon, TelegramIcon, XIcon } from "@/components/icons/AppIcons";
import { PageContainer } from "./PageContainer";

const disclaimer = "The digital asset and cryptocurrency market is inherently highly volatile. For meme coins, this instability is amplified multiple times over. Their value can skyrocket in a matter of moments, just as it can plunge to zero in the blink of an eye. Therefore, the primary golden rule for trading here is simple: invest only what you can afford to lose without impacting your daily life. One must enter this market fully prepared for the possibility of losing their entire capital.";

const socials = [
  { label: "X", icon: <XIcon size={22} /> },
  { label: "Telegram", icon: <TelegramIcon size={22} /> },
  { label: "Docs", icon: <DocsIcon size={22} /> },
] as const;

export function AppFooter() {
  return (
    <footer className="mt-12 pb-8 sm:mt-16 sm:pb-10 lg:mt-18">
      <PageContainer>
        <div className="h-px w-full bg-gradient-to-r from-transparent via-primary/45 to-transparent" />
        <div className="flex flex-col gap-6 pt-6">
          <div className="flex flex-wrap items-center justify-center gap-4">
            {socials.map((item) => (
              <span
                key={item.label}
                role="img"
                aria-label={`${item.label} link not configured`}
                title={`${item.label} URL not configured`}
                className="grid size-13 place-items-center rounded-full border border-border-strong bg-white/[0.018] text-text-secondary shadow-[inset_0_1px_0_rgba(255,255,255,0.025)]"
              >
                {item.icon}
              </span>
            ))}
          </div>
          <div className="h-px w-full bg-gradient-to-r from-transparent via-primary/35 to-transparent" />
          <p className="mx-auto max-w-5xl text-[0.75rem] leading-7 text-text-muted">
            <strong className="font-semibold text-secondary">Disclaimer:</strong> {disclaimer}
          </p>
        </div>
      </PageContainer>
    </footer>
  );
}
