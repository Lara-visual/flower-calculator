// Сгенерировано export_data.py из Данные_калькулятора.xlsx. Не редактируйте вручную.
window.CALCULATOR_DATA = {
  "meta": {
    "salon": "Цветочная история",
    "city": "Москва",
    "currency": "₽",
    "version": "1.0 MVP",
    "source": "Данные_калькулятора.xlsx",
    "priceNote": "Цены указаны условно"
  },
  "settings": {
    "minFlowers": 3,
    "rounding": "half_up",
    "assemblyOnce": true,
    "greensCountInMin": false,
    "duplicatePolicy": "aggregate",
    "showOrderButton": false,
    "ribbonIncludedIn": [
      "designer",
      "premium"
    ]
  },
  "messages": {
    "minOrder": "Минимальный заказ — 3 цветка",
    "invalidQty": "Количество должно быть целым числом от 1 до 99",
    "noFlower": "Выберите цветок",
    "ribbonIncluded": "Премиум-лента входит в выбранную упаковку — не добавляется"
  },
  "catalog": {
    "flowers": [
      {
        "code": "roses",
        "name": "Розы",
        "price": 60,
        "unit": "шт.",
        "note": "Единственная активная скидка: −10 % при суммарном кол-ве ≥ 7",
        "discount": {
          "threshold": 7,
          "percent": 90
        }
      },
      {
        "code": "tulips",
        "name": "Тюльпаны",
        "price": 45,
        "unit": "шт.",
        "note": "Акция 5 шт. = 200 ₽ перенесена в 2.0"
      },
      {
        "code": "peonies",
        "name": "Пионы",
        "price": 120,
        "unit": "шт.",
        "note": "Ограничения «только 3 или 5» и запрет 4 шт. перенесены в 2.0"
      },
      {
        "code": "chrysanthemums",
        "name": "Хризантемы",
        "price": 55,
        "unit": "шт."
      },
      {
        "code": "lilies",
        "name": "Лилии",
        "price": 130,
        "unit": "шт."
      },
      {
        "code": "gerberas",
        "name": "Герберы",
        "price": 70,
        "unit": "шт."
      },
      {
        "code": "alstroemeria",
        "name": "Альстромерии",
        "price": 85,
        "unit": "шт."
      },
      {
        "code": "carnations",
        "name": "Гвоздики",
        "price": 40,
        "unit": "шт."
      },
      {
        "code": "orchids",
        "name": "Орхидеи",
        "price": 250,
        "unit": "шт."
      }
    ],
    "greens": [
      {
        "code": "eucalyptus",
        "name": "Эвкалипт",
        "price": 50,
        "unit": "ветка",
        "note": "Скидка ×0,85 при 3+ ветках перенесена в 2.0: в MVP 50 ₽/ветка"
      },
      {
        "code": "ruscus",
        "name": "Рускус",
        "price": 35,
        "unit": "ветка"
      },
      {
        "code": "fern",
        "name": "Папоротник",
        "price": 40,
        "unit": "ветка"
      },
      {
        "code": "lavender",
        "name": "Лаванда",
        "price": 70,
        "unit": "ветка"
      }
    ],
    "packaging": [
      {
        "code": "none",
        "name": "Нет",
        "price": 0
      },
      {
        "code": "kraft",
        "name": "Крафтовая упаковка",
        "price": 100
      },
      {
        "code": "designer",
        "name": "Дизайнерская упаковка",
        "price": 200
      },
      {
        "code": "premium",
        "name": "Премиальная упаковка",
        "price": 320,
        "note": "Включает премиум-ленту"
      }
    ],
    "ribbons": [
      {
        "code": "none",
        "name": "Нет",
        "price": 0
      },
      {
        "code": "satin",
        "name": "Сатиновая лента",
        "price": 60
      },
      {
        "code": "atlas",
        "name": "Атласная лента",
        "price": 90
      },
      {
        "code": "premium_ribbon",
        "name": "Премиум-лента",
        "price": 150,
        "note": "Не добавляется, если упаковка «Дизайнерская» или «Премиальная»"
      }
    ],
    "cards": [
      {
        "code": "none",
        "name": "Нет",
        "price": 0
      },
      {
        "code": "simple",
        "name": "Простая открытка",
        "price": 30
      },
      {
        "code": "text",
        "name": "Открытка с текстом",
        "price": 80
      },
      {
        "code": "premium_card",
        "name": "Премиальная открытка",
        "price": 150
      }
    ]
  },
  "fees": {
    "assembly": {
      "code": "assembly",
      "name": "Сборка букета",
      "price": 50,
      "note": "Фиксированная доплата один раз на весь букет"
    }
  },
  "tests": [
    {
      "name": "Базовый пример из ТЗ",
      "flowers": [
        {
          "code": "roses",
          "qty": 7
        }
      ],
      "greens": [
        {
          "code": "eucalyptus",
          "qty": 3
        }
      ],
      "packaging": "kraft",
      "ribbon": "none",
      "card": "simple",
      "expectedTotal": 708,
      "expectedMessage": "",
      "comment": "420 → −10 % = 378; зелень 150 без скидки; 100+30+50"
    },
    {
      "name": "Розы 4 + 3 = скидка на сумму",
      "flowers": [
        {
          "code": "roses",
          "qty": 4
        },
        {
          "code": "roses",
          "qty": 3
        }
      ],
      "greens": [],
      "packaging": "none",
      "ribbon": "none",
      "card": "none",
      "expectedTotal": 428,
      "expectedMessage": "",
      "comment": "Проверка суммирования одинаковых позиций"
    },
    {
      "name": "Три пиона",
      "flowers": [
        {
          "code": "peonies",
          "qty": 3
        }
      ],
      "greens": [],
      "packaging": "none",
      "ribbon": "none",
      "card": "none",
      "expectedTotal": 410,
      "expectedMessage": "",
      "comment": "3×120 + сборка"
    },
    {
      "name": "Пять тюльпанов — акции нет",
      "flowers": [
        {
          "code": "tulips",
          "qty": 5
        }
      ],
      "greens": [],
      "packaging": "none",
      "ribbon": "none",
      "card": "none",
      "expectedTotal": 275,
      "expectedMessage": "",
      "comment": "Акция 5=200 ₽ перенесена в 2.0"
    },
    {
      "name": "Четыре пиона — ошибки нет",
      "flowers": [
        {
          "code": "peonies",
          "qty": 4
        }
      ],
      "greens": [],
      "packaging": "none",
      "ribbon": "none",
      "card": "none",
      "expectedTotal": 530,
      "expectedMessage": "",
      "comment": "Запрет 4 шт. перенесён в 2.0"
    },
    {
      "name": "Дизайнерская упаковка + открытка с текстом",
      "flowers": [
        {
          "code": "roses",
          "qty": 3
        }
      ],
      "greens": [],
      "packaging": "designer",
      "ribbon": "none",
      "card": "text",
      "expectedTotal": 510,
      "expectedMessage": "",
      "comment": "180 + 200 + 80 + 50"
    },
    {
      "name": "Премиальный набор",
      "flowers": [
        {
          "code": "lilies",
          "qty": 2
        },
        {
          "code": "alstroemeria",
          "qty": 3
        }
      ],
      "greens": [
        {
          "code": "ruscus",
          "qty": 2
        }
      ],
      "packaging": "premium",
      "ribbon": "none",
      "card": "premium_card",
      "expectedTotal": 1105,
      "expectedMessage": "",
      "comment": "260 + 255 + 70 + 320 + 150 + 50"
    },
    {
      "name": "Орхидеи и папоротник",
      "flowers": [
        {
          "code": "orchids",
          "qty": 3
        }
      ],
      "greens": [
        {
          "code": "fern",
          "qty": 4
        }
      ],
      "packaging": "kraft",
      "ribbon": "none",
      "card": "none",
      "expectedTotal": 1060,
      "expectedMessage": "",
      "comment": "750 + 160 + 100 + 50"
    },
    {
      "name": "Герберы и лаванда",
      "flowers": [
        {
          "code": "gerberas",
          "qty": 5
        }
      ],
      "greens": [
        {
          "code": "lavender",
          "qty": 3
        }
      ],
      "packaging": "none",
      "ribbon": "none",
      "card": "simple",
      "expectedTotal": 640,
      "expectedMessage": "",
      "comment": "350 + 210 + 30 + 50"
    },
    {
      "name": "Хризантемы, гвоздики и рускус",
      "flowers": [
        {
          "code": "chrysanthemums",
          "qty": 10
        },
        {
          "code": "carnations",
          "qty": 2
        }
      ],
      "greens": [
        {
          "code": "ruscus",
          "qty": 1
        }
      ],
      "packaging": "none",
      "ribbon": "none",
      "card": "none",
      "expectedTotal": 715,
      "expectedMessage": "",
      "comment": "550 + 80 + 35 + 50"
    },
    {
      "name": "Дизайнерская упаковка + премиум-лента",
      "flowers": [
        {
          "code": "roses",
          "qty": 3
        }
      ],
      "greens": [],
      "packaging": "designer",
      "ribbon": "premium_ribbon",
      "card": "none",
      "expectedTotal": 430,
      "expectedMessage": "",
      "comment": "Лента входит в упаковку: 180 + 200 + 0 + 50"
    },
    {
      "name": "Крафт + премиум-лента",
      "flowers": [
        {
          "code": "roses",
          "qty": 3
        }
      ],
      "greens": [],
      "packaging": "kraft",
      "ribbon": "premium_ribbon",
      "card": "none",
      "expectedTotal": 480,
      "expectedMessage": "",
      "comment": "180 + 100 + 150 + 50"
    },
    {
      "name": "Премиальная упаковка + сатиновая лента",
      "flowers": [
        {
          "code": "roses",
          "qty": 3
        }
      ],
      "greens": [],
      "packaging": "premium",
      "ribbon": "satin",
      "card": "none",
      "expectedTotal": 610,
      "expectedMessage": "",
      "comment": "180 + 320 + 60 + 50"
    },
    {
      "name": "Дизайнерская упаковка + атласная лента",
      "flowers": [
        {
          "code": "roses",
          "qty": 3
        }
      ],
      "greens": [],
      "packaging": "designer",
      "ribbon": "atlas",
      "card": "none",
      "expectedTotal": 520,
      "expectedMessage": "",
      "comment": "180 + 200 + 90 + 50"
    },
    {
      "name": "Мало цветов",
      "flowers": [
        {
          "code": "roses",
          "qty": 2
        }
      ],
      "greens": [],
      "packaging": "none",
      "ribbon": "none",
      "card": "none",
      "expectedTotal": null,
      "expectedMessage": "Минимальный заказ — 3 цветка",
      "comment": ""
    },
    {
      "name": "Только зелень",
      "flowers": [],
      "greens": [
        {
          "code": "eucalyptus",
          "qty": 5
        }
      ],
      "packaging": "none",
      "ribbon": "none",
      "card": "none",
      "expectedTotal": null,
      "expectedMessage": "Выберите цветок",
      "comment": ""
    },
    {
      "name": "Отрицательное количество",
      "flowers": [
        {
          "code": "roses",
          "qty": -1
        }
      ],
      "greens": [],
      "packaging": "none",
      "ribbon": "none",
      "card": "none",
      "expectedTotal": null,
      "expectedMessage": "Количество должно быть целым числом от 1 до 99",
      "comment": ""
    }
  ]
}
;
