import type { BusinessConfig } from "@/types/business";

const clothingStore: BusinessConfig = {
  id: "demo-clothing-001",
  name: "أناقة ستور",
  slug: "clothing-store",
  logo: "/images/anaka-logo.svg",
  coverImage:
    "https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=1800&q=85",
  description: "اختيارات يومية أنيقة.. قطع مريحة وتفاصيل تليق بيكي.",
  category: "ملابس وأزياء",
  address: "شارع سعد زغلول، أشمون، المنوفية (عنوان توضيحي)",
  mapsUrl: "https://maps.google.com/?q=Ashmoun%2C+Menoufia%2C+Egypt",
  workingHours: ["السبت – الخميس: ١٠ ص – ١٠ م", "الجمعة: ٢ م – ١٠ م"],
  socialLinks: {},
  theme: { primary: "#6f423b", accent: "#f3e7df" },
  demoNotice:
    "أناقة ستور متجر تجريبي لعرض إمكانيات محلّي. العنوان والمنتجات ومواعيد العمل بيانات توضيحية وليست معلومات متجر حقيقي.",
  about:
    "مساحة تجريبية لمتجر ملابس محلي في أشمون، تعرض تشكيلة يومية من القطع العملية والأنيقة. يمكن لصاحب المتجر استبدال هذه التفاصيل ببياناته الحقيقية.",
  experience: "تجربة متجر محلي — محتوى توضيحي",
  products: [
    {
      id: "linen-shirt",
      name: "قميص كتان واسع",
      description: "قصة مريحة وخامة خفيفة لإطلالة صيفية سهلة.",
      price: 590,
      image:
        "https://images.unsplash.com/photo-1598554747436-c9293d6a588f?auto=format&fit=crop&w=900&q=80",
      badge: "الأكثر طلباً",
    },
    {
      id: "everyday-dress",
      name: "فستان يومي",
      description: "تصميم بسيط بتفاصيل ناعمة يناسب مشاويرك اليومية.",
      price: 740,
      image:
        "https://images.unsplash.com/photo-1595777457583-95e059d581b8?auto=format&fit=crop&w=900&q=80",
    },
    {
      id: "classic-blazer",
      name: "بليزر كلاسيك",
      description: "قطعة أنيقة تكمل إطلالتك في الشغل والمناسبات.",
      price: 1150,
      image:
        "https://images.unsplash.com/photo-1591047139829-d91aecb6caea?auto=format&fit=crop&w=900&q=80",
      badge: "وصل حديثاً",
    },
    {
      id: "cotton-tshirt",
      name: "تيشيرت قطني أساسي",
      description: "قطن ناعم وقصة عملية بألوان سهلة التنسيق.",
      price: 320,
      image:
        "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=900&q=80",
    },
    {
      id: "denim-jacket",
      name: "جاكيت جينز",
      description: "ستايل كلاسيكي وخامة متينة لكل المواسم.",
      price: 980,
      image:
        "https://images.unsplash.com/photo-1543076447-215ad9ba6923?auto=format&fit=crop&w=900&q=80",
    },
    {
      id: "wide-leg-trousers",
      name: "بنطلون واسع",
      description: "قصة مريحة بخصر أنيق لراحة طول اليوم.",
      price: 680,
      image:
        "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=900&q=80",
    },
    {
      id: "knit-cardigan",
      name: "كارديجان خفيف",
      description: "طبقة ناعمة تضيف لمسة دافئة لإطلالتك.",
      price: 820,
      image:
        "https://images.unsplash.com/photo-1434389677669-e08b4cac3105?auto=format&fit=crop&w=900&q=80",
    },
    {
      id: "shoulder-bag",
      name: "حقيبة كتف",
      description: "حجم عملي وتصميم بسيط يناسب كل يوم.",
      price: 760,
      image:
        "https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&w=900&q=80",
    },
  ],
  services: [
    {
      id: "gift-wrap",
      name: "تغليف هدايا",
      description: "تغليف أنيق للقطع المناسبة للهدايا.",
      priceLabel: "اسألي عن التفاصيل",
    },
    {
      id: "size-help",
      name: "مساعدة في اختيار المقاس",
      description: "تواصلي معنا لمساعدتك في اختيار المقاس المناسب.",
      priceLabel: "مجاناً",
    },
  ],
  gallery: [
    "https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=900&q=80",
    "https://images.unsplash.com/photo-1445205170230-053b83016050?auto=format&fit=crop&w=900&q=80",
    "https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=900&q=80",
    "https://images.unsplash.com/photo-1487222477894-8943e31ef7b2?auto=format&fit=crop&w=900&q=80",
  ],
  testimonials: [
    {
      id: "customer-1",
      name: "عميلة تجريبية",
      quote: "تجربة العرض هنا مجرد مثال لطريقة ظهور آراء العملاء بعد إضافتها.",
      detail: "نص توضيحي — ليس تقييماً حقيقياً",
    },
  ],
};

export default clothingStore;
