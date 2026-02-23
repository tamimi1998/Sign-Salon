"use client";

import { useMemo, useState } from "react";
import type { Messages } from "@/lib/i18n";
import type { ServiceCategory } from "@/lib/services";

type ServicePickerModalProps = {
  open: boolean;
  onClose: () => void;
  categories: ServiceCategory[];
  messages: Messages;
  onAddService: (input: {
    serviceId: string;
    category: string;
    serviceName: string;
    price: number | string;
  }) => void;
};

export function ServicePickerModal({
  open,
  onClose,
  categories,
  messages,
  onAddService,
}: ServicePickerModalProps) {
  const [category, setCategory] = useState("");
  const [serviceId, setServiceId] = useState("");

  const flatServices = useMemo(() => {
    const selectedCategory = categories.find((entry) => entry.category === category);
    if (!selectedCategory) return [];
    return selectedCategory.subcategories.flatMap((sub) =>
      sub.items.map((item) => ({
        id: item.id,
        name: item.name,
        price: item.price,
        category: selectedCategory.category,
      })),
    );
  }, [categories, category]);

  if (!open) return null;

  const submit = () => {
    const selected = flatServices.find((entry) => entry.id === serviceId);
    if (!selected) return;
    onAddService({
      serviceId: selected.id,
      category: selected.category,
      serviceName: selected.name,
      price: selected.price,
    });
    onClose();
    setServiceId("");
  };

  return (
    <div className="service-modal-backdrop" role="presentation" onClick={onClose}>
      <div
        className="service-modal luxury-card"
        role="dialog"
        aria-modal="true"
        aria-label={messages.booking.stepService}
        onClick={(event) => event.stopPropagation()}
      >
        <p className="section-shell-eyebrow">{messages.booking.title}</p>
        <h3 className="service-modal-title">{messages.booking.stepService}</h3>
        <label>
          <span>{messages.booking.stepCategory}</span>
          <select
            value={category}
            onChange={(event) => {
              setCategory(event.target.value);
              setServiceId("");
            }}
          >
            <option value="" />
            {categories.map((item) => (
              <option key={item.category} value={item.category}>
                {item.category}
              </option>
            ))}
          </select>
        </label>
        <label>
          <span>{messages.booking.stepService}</span>
          <select
            value={serviceId}
            onChange={(event) => setServiceId(event.target.value)}
            disabled={!category}
          >
            <option value="" />
            {flatServices.map((item) => (
              <option key={item.id} value={item.id}>
                {item.name}
              </option>
            ))}
          </select>
        </label>
        <div className="service-modal-actions">
          <button type="button" className="secondary-button" onClick={onClose} aria-label="Close dialog">
            X
          </button>
          <button type="button" className="primary-button shimmer-gold" onClick={submit} disabled={!serviceId}>
            {messages.services.add}
          </button>
        </div>
      </div>
    </div>
  );
}
