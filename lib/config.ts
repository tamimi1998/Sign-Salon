export const config = {
  isRamadan: false,
  booking: {
    slotIntervalMinutes: 30,
    bufferMinutes: 10,
  },
  hours: {
    normal: [{ start: "10:00", end: "21:00" }],
    ramadan: [
      { start: "12:00", end: "17:00" },
      { start: "19:00", end: "22:30" },
    ],
  },
  contact: {
    phone: "+965 50677112",
    telLink: "tel:+96550677112",
    whatsappLink: "https://wa.me/96550677112",
    instagram:
      "https://www.instagram.com/signsalonkw?igsh=MW00MnExamxnYml3MA==",
    tiktok:
      "https://www.tiktok.com/@signsalonkw?utm_source=ig&utm_medium=social&utm_content=link_in_bio&fbclid=PAZnRzaAQG7llleHRuA2FlbQIxMQBzcnRjBmFwcF9pZA8xMjQwMjQ1NzQyODc0MTQAAacBQzSr7tMPkAzs-iGqk4_z83rHAShrPf2dggveEMX5f9JdoRsLjUMyu_LPbg_aem_gqAmBkpxtIZ_YgqS_aX-Dg",
    mapLink:
      "https://www.google.com/maps/place/Sign+Salon,+3b+%D8%B4%D8%A7%D8%B1%D8%B9+8%D8%8C+%D8%A7%D9%84%D8%AC%D8%A7%D8%A8%D8%B1%D9%8A%D8%A9%E2%80%AD/@29.3230236,48.0289814,16z/data=!4m6!3m5!1s0x3fcf9d0049d0dcab:0x61c3ac39ef9c1ea6!8m2!3d29.3230236!4d48.0289814!16s%2Fg%2F11w3rhbvsh",
  },
} as const;

export type HourWindow = { start: string; end: string };

export function getWorkingHours(isRamadan: boolean = config.isRamadan): HourWindow[] {
  return isRamadan ? [...config.hours.ramadan] : [...config.hours.normal];
}
