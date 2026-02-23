import { notFound } from "next/navigation";
import { SalonExperience } from "@/components/SalonExperience";
import { getMessages, isLocale } from "@/lib/i18n";

type PageProps = {
  params: Promise<{ locale: string }>;
};

export default async function LocalePage({ params }: PageProps) {
  const { locale } = await params;

  if (!isLocale(locale)) {
    notFound();
  }

  const messages = getMessages(locale);

  return (
    <div dir={locale === "ar" ? "rtl" : "ltr"} lang={locale}>
      <SalonExperience locale={locale} messages={messages} />
    </div>
  );
}

export function generateStaticParams() {
  return [{ locale: "en" }, { locale: "ar" }];
}
