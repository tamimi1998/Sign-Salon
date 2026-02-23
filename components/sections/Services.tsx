"use client";

import { useMemo, useState } from "react";
import { Reveal } from "@/components/motion/Reveal";
import { LuxuryCard } from "@/components/ui/LuxuryCard";
import { SectionShell } from "@/components/ui/SectionShell";
import type { Messages } from "@/lib/i18n";
import type { ServiceCategory } from "@/lib/services";

type ServicesProps = {
  messages: Messages;
  categories: ServiceCategory[];
  onAddService: (input: {
    serviceId: string;
    category: string;
    serviceName: string;
    price: number | string;
  }) => void;
  titleShimmer: boolean;
};

export function Services({
  messages,
  categories,
  onAddService,
  titleShimmer,
}: ServicesProps) {
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [openSubcategory, setOpenSubcategory] = useState<string | null>(null);
  const [added, setAdded] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    return categories
      .filter((category) =>
        categoryFilter === "all" ? true : category.category === categoryFilter,
      )
      .map((category) => ({
        ...category,
        subcategories: category.subcategories
          .map((sub) => ({
            ...sub,
            items: sub.items.filter((item) =>
              query ? item.name.toLowerCase().includes(query) : true,
            ),
          }))
          .filter((sub) => sub.items.length > 0),
      }))
      .filter((category) => category.subcategories.length > 0);
  }, [categories, categoryFilter, search]);

  return (
    <SectionShell
      id="services"
      title={messages.services.title}
      titleShimmer={titleShimmer}
      eyebrow={messages.brand}
    >
      <Reveal className="services-controls luxury-card reveal-text delay-1" delay={0.05}>
        <select
          aria-label={messages.services.allCategories}
          value={categoryFilter}
          onChange={(event) => setCategoryFilter(event.target.value)}
        >
          <option value="all">{messages.services.allCategories}</option>
          {categories.map((category) => (
            <option key={category.category} value={category.category}>
              {category.category}
            </option>
          ))}
        </select>
        <input
          type="search"
          placeholder={messages.services.searchPlaceholder}
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />
      </Reveal>
      <Reveal className="service-list reveal-text delay-2" delay={0.1} staggerChildren>
        {filtered.length === 0 ? (
          <p className="empty">{messages.services.empty}</p>
        ) : (
          filtered.map((category) => (
            <LuxuryCard className="service-category-card" key={category.category}>
              <h3>{category.category}</h3>
              {category.subcategories.map((sub) => {
                const key = `${category.category}-${sub.name}`;
                const isOpen = openSubcategory === key;
                return (
                  <div key={key} className="accordion-item">
                    <button
                      className="accordion-trigger"
                      onClick={() => setOpenSubcategory(isOpen ? null : key)}
                      aria-expanded={isOpen}
                    >
                      {sub.name}
                    </button>
                    {isOpen && (
                      <ul>
                        {sub.items.map((item) => {
                          const itemKey = `${key}-${item.id}`;
                          const isAdded = added === itemKey;
                          return (
                            <li key={item.id}>
                              <span>
                                {item.name}
                                <strong>
                                  {typeof item.price === "number"
                                    ? `${item.price} KD`
                                    : item.price}
                                </strong>
                              </span>
                              <button
                                className="secondary-button"
                                onClick={() => {
                                  onAddService({
                                    serviceId: item.id,
                                    category: category.category,
                                    serviceName: item.name,
                                    price: item.price,
                                  });
                                  setAdded(itemKey);
                                  window.setTimeout(() => setAdded(null), 1400);
                                }}
                              >
                                {isAdded ? messages.services.added : messages.services.add}
                              </button>
                            </li>
                          );
                        })}
                      </ul>
                    )}
                  </div>
                );
              })}
            </LuxuryCard>
          ))
        )}
      </Reveal>
    </SectionShell>
  );
}
