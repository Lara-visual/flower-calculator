/* Загрузка прайса из Excel/CSV через кнопку «Загрузить данные».
   Работает локально: библиотека SheetJS лежит в vendor/xlsx.full.min.js. */

(function () {
  "use strict";

  const STORAGE_KEY = "flowerCalculatorData";
  const fileInput = document.getElementById("dataFile");
  const loadButton = document.getElementById("loadData");
  const resetButton = document.getElementById("resetData");
  const status = document.getElementById("dataStatus");

  if (!fileInput || !loadButton || !resetButton || !status) return;

  function show(message, isError) {
    status.textContent = message || "";
    status.hidden = !message;
    status.classList.toggle("error", Boolean(isError));
  }

  function clean(value) {
    return value === null || value === undefined ? "" : String(value).trim();
  }

  function asBool(value) {
    return ["да", "true", "1", "yes"].includes(clean(value).toLowerCase());
  }

  function money(value) {
    const number = Number(value || 0);
    return Number.isInteger(number) ? number : number;
  }

  function findTable(workbook, requiredHeaders) {
    for (const name of workbook.SheetNames) {
      const rows = XLSX.utils.sheet_to_json(workbook.Sheets[name], {
        header: 1,
        defval: null,
        raw: true,
      });
      for (let i = 0; i < Math.min(rows.length, 10); i++) {
        const headers = (rows[i] || []).map(clean);
        if (requiredHeaders.every((header) => headers.includes(header))) {
          return rows.slice(i);
        }
      }
    }
    throw new Error("Не найден лист с колонками: " + requiredHeaders.join(", "));
  }

  function indexOfHeaders(row) {
    const map = {};
    (row || []).forEach((value, index) => {
      const key = clean(value);
      if (key) map[key] = index;
    });
    return map;
  }

  function isEmptyRow(row) {
    return !row || row.every((value) => value === null || value === "" || value === undefined);
  }

  function parsePrice(rows) {
    const idx = indexOfHeaders(rows[0]);
    const categoryMap = {
      flower: "flowers",
      green: "greens",
      packaging: "packaging",
      ribbon: "ribbons",
      card: "cards",
    };
    const catalog = { flowers: [], greens: [], packaging: [], ribbons: [], cards: [] };
    const fees = {};

    for (let r = 1; r < rows.length; r++) {
      const row = rows[r];
      if (isEmptyRow(row)) continue;

      const category = clean(row[idx["Категория"]]);
      const code = clean(row[idx["Код"]]);
      const name = clean(row[idx["Название"]]);
      if (!code || !name) continue;

      const item = { code: code, name: name, price: money(row[idx["Цена"]]) };

      const unit = clean(row[idx["Единица"]]);
      if (unit && unit !== "₽") item.unit = unit;

      const note = clean(row[idx["Примечание"]]);
      if (note) item.note = note;

      const threshold = row[idx["Порог"]];
      const coefficient = row[idx["Коэффициент"]];
      const discountOn = asBool(row[idx["Скидка в MVP"]]);

      if (
        threshold !== null && threshold !== undefined && threshold !== "" &&
        coefficient !== null && coefficient !== undefined && coefficient !== "" &&
        discountOn
      ) {
        item.discount = {
          threshold: Number(threshold),
          percent: Math.round(Number(coefficient) * 100),
        };
      }

      if (category === "fee") fees[code] = item;
      else if (categoryMap[category]) catalog[categoryMap[category]].push(item);
    }

    return { catalog: catalog, fees: fees };
  }

  function parseRules(rows) {
    const rules = {};
    for (let r = 1; r < rows.length; r++) {
      const row = rows[r];
      if (isEmptyRow(row)) continue;
      const key = clean(row[0]);
      if (key) rules[key] = row[1];
    }
    return rules;
  }

  function buildData(workbook, fileName) {
    const priceRows = findTable(workbook, ["Категория", "Код", "Название", "Цена"]);
    const ruleRows = findTable(workbook, ["Ключ", "Значение"]);
    const { catalog, fees } = parsePrice(priceRows);
    const rules = parseRules(ruleRows);

    return {
      meta: {
        salon: "Цветочная история",
        city: "Москва",
        currency: clean(rules.currency) || "₽",
        version: "1.0 MVP",
        source: fileName,
        priceNote: "Цены указаны условно",
      },
      settings: {
        minFlowers: Number(rules.min_flowers) || 3,
        rounding: clean(rules.rounding) || "half_up",
        assemblyOnce: rules.assembly_once === undefined ? true : asBool(rules.assembly_once),
        greensCountInMin: asBool(rules.greens_count_in_min),
        duplicatePolicy: clean(rules.duplicate_policy) || "aggregate",
        showOrderButton: asBool(rules.show_order_button),
        ribbonIncludedIn: clean(rules.ribbon_included_in)
          .split(",")
          .map((part) => part.trim())
          .filter(Boolean),
      },
      messages: {
        minOrder: clean(rules.msg_min_order) || "Минимальный заказ — 3 цветка",
        invalidQty: clean(rules.msg_invalid_qty) || "Количество должно быть целым числом от 1 до 99",
        noFlower: clean(rules.msg_no_flower) || "Выберите цветок",
        ribbonIncluded: clean(rules.msg_ribbon_included) || "Премиум-лента входит в выбранную упаковку — не добавляется",
      },
      catalog: catalog,
      fees: fees,
      tests: [],
    };
  }

  async function readWorkbook(file) {
    const isCsv = /\.csv$/i.test(file.name);
    const content = isCsv ? await file.text() : await file.arrayBuffer();
    return XLSX.read(content, { type: isCsv ? "string" : "array" });
  }

  loadButton.addEventListener("click", function () {
    fileInput.click();
  });

  fileInput.addEventListener("change", async function () {
    const file = fileInput.files && fileInput.files[0];
    if (!file) return;

    try {
      const workbook = await readWorkbook(file);
      const data = buildData(workbook, file.name);
      if (!data.catalog.flowers.length) throw new Error("В прайсе нет цветов");

      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
      show("Прайс «" + file.name + "» загружен. Пересобираем калькулятор…", false);
      setTimeout(function () { location.reload(); }, 450);
    } catch (error) {
      show("Не удалось прочитать файл: " + error.message, true);
      fileInput.value = "";
    }
  });

  resetButton.addEventListener("click", function () {
    localStorage.removeItem(STORAGE_KEY);
    location.reload();
  });

  if (localStorage.getItem(STORAGE_KEY)) {
    show("Используется загруженный прайс. Нажмите «Сбросить данные», чтобы вернуться к базовому.", false);
  }
})();
