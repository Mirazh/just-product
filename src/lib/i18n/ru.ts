import { APP_NAME } from "@/lib/constants";

/**
 * Russian dictionary — the active interface language for the MVP.
 * Mirrors the shape of `en.ts`. To switch/add languages later, register the
 * dictionary in `index.ts` and (optionally) add a `[lang]` route segment.
 */
export const ru = {
  nav: {
    signIn: "Войти",
    getStarted: "Начать",
    dashboard: "Кабинет",
  },
  landing: {
    hero: {
      eyebrow: "Для продавцов из Instagram и хендмейд-мастеров",
      title: "Создайте красивую страницу товара за 2 минуты",
      subtitle:
        "Для продавцов в Instagram, которые хотят отправлять покупателям одну понятную ссылку вместо того, чтобы снова и снова отвечать на одни и те же вопросы.",
      cta: "Создать первую страницу",
      secondary: "Посмотреть пример",
    },
    how: {
      title: "Как это работает",
      steps: [
        {
          title: "Загрузите фото товара",
          body: "Добавьте до 5 фотографий вашего изделия — студия не нужна.",
        },
        {
          title: "Добавьте цену и детали",
          body: "Материалы, размер, доставка, сроки и ваш контакт.",
        },
        {
          title: "Получите ссылку на страницу",
          body: "Опубликуйте и отправьте одну аккуратную ссылку любому покупателю.",
        },
      ],
    },
    audience: {
      title: "Создано для небольших мастеров",
      subtitle:
        "Если вы продаёте через Instagram, Telegram или WhatsApp — это для вас.",
      items: [
        "Хендмейд-мастера",
        "Мастера декора",
        "Украшения",
        "Кондитеры",
        "Флористы",
        "Эпоксидная смола",
        "Свечи ручной работы",
        "Небольшие магазины в Instagram",
      ],
    },
    benefits: {
      title: "За что продавцы это любят",
      items: [
        {
          title: "Меньше повторяющихся вопросов",
          body: "Цена, размер, доставка и частые вопросы — уже на странице.",
        },
        {
          title: "Товар выглядит дороже",
          body: "Аккуратная boutique-вёрстка, которую не стыдно отправить.",
        },
        {
          title: "Легко делиться где угодно",
          body: "Одна ссылка для Direct, WhatsApp, Telegram и чатов.",
        },
        {
          title: "Сайт не нужен",
          body: "Без конструктора, домена и лишних настроек.",
        },
      ],
    },
    pricing: {
      title: "Простые тарифы",
      subtitle: "Начните бесплатно. Перейдёте на платный, когда магазин вырастет.",
      note: "Оплата пока не подключена — это превью тарифов.",
      plans: [
        {
          name: "Бесплатный",
          price: "€0",
          period: "навсегда",
          features: ["3 страницы товаров", "AI-тексты", "Ссылки для отправки"],
          cta: "Начать бесплатно",
          highlighted: false,
        },
        {
          name: "Starter",
          price: "€9",
          period: "в месяц",
          features: [
            "До 20 активных страниц",
            "AI-тексты",
            "Приоритетная поддержка",
          ],
          cta: "Скоро",
          highlighted: true,
        },
      ],
    },
  },
  publicPage: {
    whyTitle: "Почему это выбирают",
    perfectForTitle: "Кому подойдёт",
    detailsTitle: "Детали заказа",
    faqTitle: "Частые вопросы",
    finalEyebrow: "Понравился товар?",
    finalTitle: "Напишите продавцу",
    finalBody:
      "Напишите продавцу, чтобы уточнить наличие, доставку или индивидуальные пожелания.",
    quickFacts: {
      size: "Размер",
      production: "Срок",
      delivery: "Доставка",
      material: "Материал",
    },
    details: {
      material: "Материал",
      size: "Размер",
      availability: "Наличие",
      production: "Срок изготовления",
      delivery: "Доставка",
      payment: "Оплата",
      paymentNote: "Обсуждается напрямую с продавцом после сообщения.",
    },
  },
  footer: {
    createdWith: `Создано в ${APP_NAME}`,
    tagline: "Красивые страницы товаров для продавцов.",
  },
} as const;
