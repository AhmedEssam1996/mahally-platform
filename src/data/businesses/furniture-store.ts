import type { BusinessConfig } from "@/types/business";

const furnitureStore: BusinessConfig = {
  id: "demo-furniture-001",
  name: "بيت وراحة للأثاث",
  slug: "furniture-store",
  coverImage:
    "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1800&q=85",
  description: "أثاث عملي بتصميم هادئ يخلّي البيت أقرب ليك.",
  category: "أثاث وديكور",
  theme: { primary: "#496354", accent: "#e8eee8" },
  demoNotice: "هذا متجر تجريبي؛ الاسم والمنتجات والصور محتوى توضيحي.",
  about:
    "واجهة نموذجية لمعرض أثاث محلي. أضف وصف نشاطك ومعلومات المعرض الحقيقية عند إنشاء موقعك.",
  products: [
    {
      id: "lounge-chair",
      name: "كرسي استرخاء",
      description: "كرسي بتصميم مريح وخطوط عصرية لغرفة المعيشة.",
      price: 6400,
      image:
        "https://images.unsplash.com/photo-1567538096630-e0c55bd6374c?auto=format&fit=crop&w=900&q=80",
    },
    {
      id: "wood-table",
      name: "طاولة جانبية خشب",
      description: "تفاصيل خشبية دافئة وحجم مناسب للمساحات الصغيرة.",
      price: 2800,
      image:
        "https://images.unsplash.com/photo-1499933374294-4584851497cc?auto=format&fit=crop&w=900&q=80",
    },
  ],
  services: [
    {
      id: "custom-order",
      name: "تفصيل حسب المقاس",
      description: "استفسر عن إمكانية تنفيذ قطع بمقاسات تناسب مساحتك.",
      priceLabel: "حسب الطلب",
    },
  ],
  gallery: [
    "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=900&q=80",
    "https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=900&q=80",
  ],
};

export default furnitureStore;
