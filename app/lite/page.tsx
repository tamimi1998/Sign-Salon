import { LiteExperience } from "@/components/LiteExperience";
import { getMessages, isLocale, type Locale } from "@/lib/i18n";

type LitePageProps = {
  searchParams: Promise<{ locale?: string }>;
};

export default async function LitePage({ searchParams }: LitePageProps) {
  const { locale: requestedLocale } = await searchParams;
  const locale: Locale = requestedLocale && isLocale(requestedLocale) ? requestedLocale : "en";
  const messages = getMessages(locale);

  return (
    <div dir={locale === "ar" ? "rtl" : "ltr"} lang={locale}>
      <LiteExperience locale={locale} messages={messages} />
    </div>
  );
}
