import type { BusinessConfig } from "@/types/business";

const maintenanceCenter: BusinessConfig = {
  id: "demo-maintenance-001",
  name: "مركز الثقة للصيانة",
  slug: "maintenance-center",
  coverImage:
    "https://images.unsplash.com/photo-1581092160562-40aa08e78837?auto=format&fit=crop&w=1800&q=85",
  description: "خدمات صيانة منزلية واضحة ومساعدة وقت ما تحتاجها.",
  category: "صيانة وخدمات منزلية",
  theme: { primary: "#345c70", accent: "#e5eef2" },
  demoNotice: "هذا مركز تجريبي؛ بيانات النشاط والخدمات هنا توضيحية.",
  about:
    "صفحة عرض لمقدم خدمات محلي. أضف نطاق الخدمة وبيانات التواصل الفعلية قبل نشر الموقع للعملاء.",
  services: [
    {
      id: "appliance-check",
      name: "فحص أجهزة منزلية",
      description: "تواصل لوصف العطل ومعرفة خطوات الفحص المتاحة.",
      priceLabel: "يحدد بعد الفحص",
    },
    {
      id: "home-visit",
      name: "زيارة منزلية",
      description: "طلب زيارة مبدئية داخل نطاق الخدمة الذي تحدده.",
      priceLabel: "حسب المنطقة",
    },
  ],
};

export default maintenanceCenter;
