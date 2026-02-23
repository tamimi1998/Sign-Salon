import { DEFAULT_DURATION_MINUTES, DURATIONS } from "@/lib/durations";
import { SERVICES, type ServicePrice } from "@/lib/services";

export type CatalogService = {
  serviceId: string;
  category: string;
  subcategory: string;
  serviceName: string;
  price: ServicePrice;
  durationMins: number;
};

const serviceMapById = new Map<
  string,
  { category: string; subcategory: string; name: string; price: ServicePrice }
>();

for (const category of SERVICES) {
  for (const sub of category.subcategories) {
    for (const item of sub.items) {
      serviceMapById.set(item.id, {
        category: category.category,
        subcategory: sub.name,
        name: item.name,
        price: item.price,
      });
    }
  }
}

export function resolveServiceById(serviceId: string): CatalogService | null {
  const hit = serviceMapById.get(serviceId);
  if (!hit) {
    return null;
  }

  return {
    serviceId,
    category: hit.category,
    subcategory: hit.subcategory,
    serviceName: hit.name,
    price: hit.price,
    durationMins: DURATIONS[hit.name] ?? DEFAULT_DURATION_MINUTES,
  };
}
