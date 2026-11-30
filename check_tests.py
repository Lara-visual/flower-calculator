"""Проверяет контрольные примеры из Excel на эталонной Python-реализации.

Запуск:
    python check_tests.py

Скрипт сверяет ожидаемые суммы/сообщения с calculator-data.json.
Фронтенд использует ту же логику на JavaScript.
"""

from __future__ import annotations

import json
import math
import sys
from pathlib import Path

try:
    sys.stdout.reconfigure(encoding="utf-8")
except AttributeError:
    pass

BASE = Path(__file__).resolve().parent
DATA = json.loads((BASE / "calculator-data.json").read_text(encoding="utf-8"))


def aggregate(rows: list[dict]) -> dict[str, int]:
    result: dict[str, int] = {}
    for row in rows:
        result[row["code"]] = result.get(row["code"], 0) + row["qty"]
    return result


def calculate(test: dict) -> tuple[int | None, str]:
    settings = DATA["settings"]
    messages = DATA["messages"]
    catalog = DATA["catalog"]
    fees = DATA["fees"]

    flowers = test["flowers"]
    greens = test["greens"]

    for row in flowers + greens:
        qty = row["qty"]
        if not isinstance(qty, int) or qty < 1 or qty > 99:
            return None, messages["invalidQty"]

    if not flowers:
        return None, messages["noFlower"]

    total_flowers = sum(row["qty"] for row in flowers)
    if total_flowers < settings["minFlowers"]:
        return None, messages["minOrder"]

    by_flower = aggregate(flowers)
    by_green = aggregate(greens)

    raw = 0.0

    for item in catalog["flowers"]:
        qty = by_flower.get(item["code"], 0)
        if not qty:
            continue
        line = qty * item["price"]
        discount = item.get("discount")
        if discount and qty >= discount["threshold"]:
            line = line * discount["percent"] / 100
        raw += line

    for item in catalog["greens"]:
        qty = by_green.get(item["code"], 0)
        if not qty:
            continue
        line = qty * item["price"]
        discount = item.get("discount")
        if discount and qty >= discount["threshold"]:
            line = line * discount["percent"] / 100
        raw += line

    for key, chosen in (("packaging", test["packaging"]), ("cards", test["card"])):
        for item in catalog[key]:
            if item["code"] == chosen:
                raw += item["price"]
                break

    for item in catalog["ribbons"]:
        if item["code"] == test["ribbon"]:
            included = (
                item["code"] == "premium_ribbon"
                and test["packaging"] in settings["ribbonIncludedIn"]
            )
            if not included:
                raw += item["price"]
            break

    assembly = fees.get("assembly")
    if assembly:
        raw += assembly["price"]

    total = math.floor(raw + 0.5)
    return total, ""


def main() -> int:
    failures = 0
    for test in DATA["tests"]:
        actual_total, actual_message = calculate(test)
        expected_total = test["expectedTotal"]
        expected_message = test["expectedMessage"]

        ok = actual_total == expected_total and actual_message == expected_message
        status = "PASS" if ok else "FAIL"
        if not ok:
            failures += 1

        actual = actual_message if actual_message else f"{actual_total} ₽"
        expected = expected_message if expected_message else f"{expected_total} ₽"
        print(f"[{status}] {test['name']}: {actual}  (ожидалось: {expected})")

    print(f"\nИтого: {len(DATA['tests']) - failures}/{len(DATA['tests'])} тестов пройдено.")
    return 1 if failures else 0


if __name__ == "__main__":
    sys.exit(main())
