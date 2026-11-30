"""Экспортирует данные из Excel в calculator-data.json и calculator-data.js.

Запуск после каждого изменения Excel:
    python export_data.py
"""

from __future__ import annotations

import json
from pathlib import Path

from openpyxl import load_workbook

BASE = Path(__file__).resolve().parent
XLSX = BASE / "Данные_калькулятора.xlsx"
JSON_OUT = BASE / "calculator-data.json"
JS_OUT = BASE / "calculator-data.js"

CATEGORY_TO_KEY = {
    "flower": "flowers",
    "green": "greens",
    "packaging": "packaging",
    "ribbon": "ribbons",
    "card": "cards",
}


def clean(value) -> str:
    return "" if value is None else str(value).strip()


def as_bool(value) -> bool:
    return clean(value).lower() in {"да", "true", "1", "yes"}


def money(value):
    number = float(value or 0)
    return int(number) if number.is_integer() else number


def headers_of(ws) -> dict[str, int]:
    return {clean(cell.value): index for index, cell in enumerate(ws[1])}


def read_catalog(ws):
    idx = headers_of(ws)
    catalog = {key: [] for key in CATEGORY_TO_KEY.values()}
    fees: dict[str, dict] = {}

    for row in ws.iter_rows(min_row=2, values_only=True):
        if not any(value is not None for value in row):
            continue

        category = clean(row[idx["Категория"]])
        code = clean(row[idx["Код"]])
        name = clean(row[idx["Название"]])
        if not code or not name:
            continue

        item: dict = {
            "code": code,
            "name": name,
            "price": money(row[idx["Цена"]]),
        }

        unit = clean(row[idx["Единица"]])
        if unit and unit != "₽":
            item["unit"] = unit

        note = clean(row[idx["Примечание"]])
        if note:
            item["note"] = note

        threshold = row[idx["Порог"]]
        coefficient = row[idx["Коэффициент"]]
        discount_enabled = as_bool(row[idx["Скидка в MVP"]])

        if threshold not in (None, "") and coefficient not in (None, "") and discount_enabled:
            item["discount"] = {
                "threshold": int(threshold),
                "percent": int(round(float(coefficient) * 100)),
            }

        if category == "fee":
            fees[code] = item
        elif category in CATEGORY_TO_KEY:
            catalog[CATEGORY_TO_KEY[category]].append(item)

    return catalog, fees


def read_rules(ws) -> dict[str, object]:
    rules: dict[str, object] = {}
    for row in ws.iter_rows(min_row=2, values_only=True):
        key = clean(row[0])
        if key:
            rules[key] = row[1]
    return rules


def parse_pairs(text: str, name_to_code: dict[str, str]) -> list[dict]:
    result = []
    for part in clean(text).split(";"):
        part = part.strip()
        if not part:
            continue
        if "=" not in part:
            raise ValueError(f"Не могу разобрать позицию: {part!r}")
        name, qty = part.split("=", 1)
        code = name_to_code.get(name.strip())
        if code is None:
            raise ValueError(f"Неизвестное название позиции: {name.strip()!r}")
        result.append({"code": code, "qty": int(qty)})
    return result


def parse_choice(text: str, name_to_code: dict[str, str]) -> str:
    name = clean(text)
    if not name:
        return "none"
    if name not in name_to_code:
        raise ValueError(f"Неизвестный вариант: {name!r}")
    return name_to_code[name]


def read_tests(ws, catalog, fees) -> list[dict]:
    idx = headers_of(ws)

    name_to_code: dict[str, str] = {}
    for key in ("flowers", "greens"):
        for item in catalog[key]:
            name_to_code[item["name"]] = item["code"]
    pack_map = {item["name"]: item["code"] for item in catalog["packaging"]}
    ribbon_map = {item["name"]: item["code"] for item in catalog["ribbons"]}
    card_map = {item["name"]: item["code"] for item in catalog["cards"]}

    tests = []
    for row in ws.iter_rows(min_row=2, values_only=True):
        if not any(value is not None for value in row):
            continue

        expected = row[idx["Ожидаемая сумма"]]
        if expected in (None, ""):
            expected_total = None
        else:
            expected_total = money(expected)

        tests.append({
            "name": clean(row[idx["Название"]]),
            "flowers": parse_pairs(row[idx["Цветы"]], name_to_code),
            "greens": parse_pairs(row[idx["Зелень"]], name_to_code),
            "packaging": parse_choice(row[idx["Упаковка"]], pack_map),
            "ribbon": parse_choice(row[idx["Лента"]], ribbon_map),
            "card": parse_choice(row[idx["Открытка"]], card_map),
            "expectedTotal": expected_total,
            "expectedMessage": clean(row[idx["Ожидаемое сообщение"]]),
            "comment": clean(row[idx["Комментарий"]]),
        })

    return tests


def main() -> None:
    wb = load_workbook(XLSX, data_only=True)

    catalog, fees = read_catalog(wb["Прайс"])
    rules = read_rules(wb["Правила"])

    data = {
        "meta": {
            "salon": "Цветочная история",
            "city": "Москва",
            "currency": clean(rules.get("currency", "₽")),
            "version": "1.0 MVP",
            "source": XLSX.name,
            "priceNote": "Цены указаны условно",
        },
        "settings": {
            "minFlowers": int(rules.get("min_flowers", 3)),
            "rounding": clean(rules.get("rounding", "half_up")),
            "assemblyOnce": as_bool(rules.get("assembly_once", "да")),
            "greensCountInMin": as_bool(rules.get("greens_count_in_min", "нет")),
            "duplicatePolicy": clean(rules.get("duplicate_policy", "aggregate")),
            "showOrderButton": as_bool(rules.get("show_order_button", "нет")),
            "ribbonIncludedIn": [
                part.strip() for part in clean(rules.get("ribbon_included_in", "")).split(",")
                if part.strip()
            ],
        },
        "messages": {
            "minOrder": clean(rules.get("msg_min_order", "Минимальный заказ — 3 цветка")),
            "invalidQty": clean(rules.get("msg_invalid_qty", "Количество должно быть целым числом от 1 до 99")),
            "noFlower": clean(rules.get("msg_no_flower", "Выберите цветок")),
            "ribbonIncluded": clean(rules.get("msg_ribbon_included", "Премиум-лента входит в выбранную упаковку — не добавляется")),
        },
        "catalog": catalog,
        "fees": fees,
        "tests": read_tests(wb["Тесты"], catalog, fees),
    }

    payload = json.dumps(data, ensure_ascii=False, indent=2) + "\n"
    JSON_OUT.write_text(payload, encoding="utf-8")
    JS_OUT.write_text(
        "// Сгенерировано export_data.py из Данные_калькулятора.xlsx. Не редактируйте вручную.\n"
        "window.CALCULATOR_DATA = " + payload + ";\n",
        encoding="utf-8",
    )

    counts = ", ".join(f"{key}: {len(items)}" for key, items in catalog.items())
    print(f"Экспортировано: {JSON_OUT.name}, {JS_OUT.name}")
    print(f"Каталог — {counts}; доплат: {len(fees)}; тестов: {len(data['tests'])}")


if __name__ == "__main__":
    main()
