(function () {
  "use strict";

  let data = window.CALCULATOR_DATA;
  try {
    const stored = localStorage.getItem("flowerCalculatorData");
    if (stored) data = JSON.parse(stored);
  } catch (error) {
    console.warn("Не удалось прочитать сохранённый прайс, используем базовый.", error);
  }

  if (!data) {
    document.body.innerHTML = '<p style="padding:24px;font-family:sans-serif">Не найден файл calculator-data.js. Запустите python export_data.py</p>';
    return;
  }

  const { catalog, settings, messages, fees, meta } = data;
  const currency = meta.currency || "₽";
  const filters = { flowerMode: "all" };

  const flowerRows = document.getElementById("flowerRows");
  const greenRows = document.getElementById("greenRows");
  const validationBox = document.getElementById("validation");
  const calculateButton = document.getElementById("calculate");
  const resultBox = document.getElementById("result");
  const totalNode = document.getElementById("total");
  const breakdown = document.getElementById("breakdown");

  function fmt(value) {
    return new Intl.NumberFormat("ru-RU", { maximumFractionDigits: 0 }).format(value) + " " + currency;
  }

  function plural(n, forms) {
    const mod10 = n % 10;
    const mod100 = n % 100;
    if (mod10 === 1 && mod100 !== 11) return forms[0];
    if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return forms[1];
    return forms[2];
  }

  function unitOf(item, qty) {
    if (item.unit === "шт." || !item.unit) return item.unit || "";
    if (item.unit === "ветка") return plural(qty, ["ветка", "ветки", "веток"]);
    return item.unit;
  }

  function clearResult() {
    resultBox.hidden = true;
  }

  function visibleItems(kind) {
    let list = catalog[kind].slice();
    if (kind === "flowers" && filters.flowerMode === "discount") {
      list = list.filter(function (item) { return Boolean(item.discount); });
    }
    return list;
  }

  function buildOptions(kind, select, preferred) {
    const previous = preferred !== undefined ? preferred : select.value;
    const placeholders = kind === "greens"
      ? [{ code: "none", name: "Нет" }]
      : [{ code: "", name: "Выберите цветок" }];

    select.innerHTML = "";
    placeholders.concat(visibleItems(kind)).forEach(function (option) {
      const node = document.createElement("option");
      node.value = option.code;
      node.textContent = option.name;
      select.append(node);
    });

    const stillThere = Array.from(select.options).some(function (option) {
      return option.value === previous;
    });
    select.value = stillThere ? previous : placeholders[0].code;
    return select.value;
  }

  function refreshOptions() {
    [flowerRows, greenRows].forEach(function (container) {
      Array.from(container.querySelectorAll(".row")).forEach(function (wrap) {
        const select = wrap.querySelector("select");
        const input = wrap.querySelector('input[type="number"]');
        buildOptions(wrap.dataset.kind, select);
        input.disabled = select.value === "none" || select.value === "";
      });
    });
    clearResult();
    validateLive();
  }

  function addRow(kind, initialCode) {
    const container = kind === "flowers" ? flowerRows : greenRows;

    const wrap = document.createElement("div");
    wrap.className = "row";
    wrap.dataset.kind = kind;

    const selectField = document.createElement("div");
    selectField.className = "field";
    const selectLabel = document.createElement("label");
    selectLabel.textContent = kind === "flowers" ? "Цветок" : "Зелень";
    const select = document.createElement("select");

    buildOptions(kind, select, initialCode);
    selectField.append(selectLabel, select);

    const qtyField = document.createElement("div");
    qtyField.className = "field";
    const qtyLabel = document.createElement("label");
    qtyLabel.textContent = "Количество";
    const input = document.createElement("input");
    input.type = "number";
    input.min = "1";
    input.max = "99";
    input.step = "1";
    input.value = "1";
    qtyField.append(qtyLabel, input);

    const remove = document.createElement("button");
    remove.type = "button";
    remove.className = "remove-btn";
    remove.setAttribute("aria-label", "Удалить строку");
    remove.textContent = "×";

    wrap.append(selectField, qtyField, remove);
    container.append(wrap);

    function syncInput() {
      input.disabled = select.value === "none" || select.value === "";
    }

    select.addEventListener("change", function () {
      syncInput();
      clearResult();
      validateLive();
    });
    input.addEventListener("input", function () {
      clearResult();
      validateLive();
    });
    remove.addEventListener("click", function () {
      wrap.remove();
      clearResult();
      validateLive();
    });

    syncInput();
    return wrap;
  }

  function renderOptions(containerId, name, items) {
    const container = document.getElementById(containerId);
    container.innerHTML = "";

    items.forEach(function (item, index) {
      const label = document.createElement("label");
      label.className = "option" + (index === 0 ? " is-checked" : "");

      const input = document.createElement("input");
      input.type = "radio";
      input.name = name;
      input.value = item.code;
      input.checked = index === 0;

      const title = document.createElement("span");
      title.textContent = item.name;

      const price = document.createElement("span");
      price.className = "price";
      price.textContent = item.price > 0 ? fmt(item.price) : "";

      label.append(input, title, price);
      input.addEventListener("change", function () {
        container.querySelectorAll(".option").forEach(function (node) {
          node.classList.remove("is-checked");
        });
        label.classList.add("is-checked");
        clearResult();
      });

      container.append(label);
    });
  }

  function selectedRadio(name) {
    const checked = document.querySelector('input[name="' + name + '"]:checked');
    return checked ? checked.value : "none";
  }

  function readRows(container) {
    return Array.from(container.querySelectorAll(".row"))
      .map(function (wrap) {
        const select = wrap.querySelector("select");
        const input = wrap.querySelector('input[type="number"]');
        return { code: select.value, qty: Number(input.value) };
      })
      .filter(function (row) {
        return row.code && row.code !== "none";
      });
  }

  function getValidation() {
    const flowers = readRows(flowerRows);
    const greens = readRows(greenRows);
    const errors = [];

    flowers.concat(greens).forEach(function (row) {
      if (!Number.isInteger(row.qty) || row.qty < 1 || row.qty > 99) {
        errors.push(messages.invalidQty);
      }
    });

    if (flowers.length === 0) errors.push(messages.noFlower);

    const totalFlowers = flowers.reduce(function (sum, row) {
      return sum + (Number.isInteger(row.qty) ? row.qty : 0);
    }, 0);
    if (totalFlowers < settings.minFlowers) errors.push(messages.minOrder);

    return { flowers: flowers, greens: greens, errors: Array.from(new Set(errors)) };
  }

  function validateLive() {
    const check = getValidation();
    if (check.errors.length) {
      validationBox.textContent = check.errors[0];
      validationBox.hidden = false;
      calculateButton.disabled = true;
    } else {
      validationBox.hidden = true;
      calculateButton.disabled = false;
    }
    return check;
  }

  function aggregate(rows) {
    const result = new Map();
    rows.forEach(function (row) {
      result.set(row.code, (result.get(row.code) || 0) + row.qty);
    });
    return result;
  }

  function priceItems(items, quantities, lines) {
    let raw = 0;
    items.forEach(function (item) {
      const qty = quantities.get(item.code);
      if (!qty) return;

      let line = qty * item.price;
      let text = item.name + ": " + qty + " " + unitOf(item, qty) +
        " × " + item.price + " " + currency + " = " + fmt(line);

      const discount = item.discount;
      if (discount && qty >= discount.threshold) {
        line = line * discount.percent / 100;
        text += " → скидка " + (100 - discount.percent) + " % = " + fmt(line);
      }

      raw += line;
      lines.push(text);
    });
    return raw;
  }

  function addChoice(items, code, lines) {
    const item = items.find(function (entry) { return entry.code === code; });
    if (!item || item.price <= 0) return 0;
    lines.push(item.name + ": " + fmt(item.price));
    return item.price;
  }

  function addRibbon(code, packagingCode, lines) {
    const item = catalog.ribbons.find(function (entry) { return entry.code === code; });
    if (!item || item.price <= 0) return 0;

    const includedIn = settings.ribbonIncludedIn || [];
    if (item.code === "premium_ribbon" && includedIn.indexOf(packagingCode) !== -1) {
      lines.push(messages.ribbonIncluded);
      return 0;
    }

    lines.push(item.name + ": " + fmt(item.price));
    return item.price;
  }

  function calculate() {
    const check = validateLive();
    if (check.errors.length) return;

    const byFlower = aggregate(check.flowers);
    const byGreen = aggregate(check.greens);
    const lines = [];

    const packagingCode = selectedRadio("packaging");

    let raw = priceItems(catalog.flowers, byFlower, lines);
    raw += priceItems(catalog.greens, byGreen, lines);
    raw += addChoice(catalog.packaging, packagingCode, lines);
    raw += addRibbon(selectedRadio("ribbons"), packagingCode, lines);
    raw += addChoice(catalog.cards, selectedRadio("cards"), lines);

    const assembly = fees.assembly;
    if (assembly && assembly.price > 0) {
      raw += assembly.price;
      lines.push(assembly.name + ": " + fmt(assembly.price));
    }

    totalNode.textContent = fmt(Math.round(raw));
    breakdown.innerHTML = "";
    lines.forEach(function (text) {
      const li = document.createElement("li");
      li.textContent = text;
      breakdown.append(li);
    });
    resultBox.hidden = false;
  }

  function reset() {
    flowerRows.innerHTML = "";
    greenRows.innerHTML = "";
    addRow("flowers", "");
    addRow("greens", "none");

    ["packaging", "ribbons", "cards"].forEach(function (name) {
      const radios = Array.from(document.querySelectorAll('input[name="' + name + '"]'));
      radios.forEach(function (radio, index) {
        radio.checked = index === 0;
        radio.closest(".option").classList.toggle("is-checked", index === 0);
      });
    });

    resultBox.hidden = true;
    validateLive();
  }

  renderOptions("packagingOptions", "packaging", catalog.packaging);
  renderOptions("ribbonOptions", "ribbons", catalog.ribbons);
  renderOptions("cardOptions", "cards", catalog.cards);

  document.querySelectorAll(".filter-chip").forEach(function (chip) {
    chip.addEventListener("click", function () {
      filters.flowerMode = chip.dataset.mode;
      document.querySelectorAll(".filter-chip").forEach(function (other) {
        other.classList.toggle("is-active", other === chip);
      });
      refreshOptions();
    });
  });

  document.getElementById("addFlower").addEventListener("click", function () { addRow("flowers"); });
  document.getElementById("addGreen").addEventListener("click", function () { addRow("greens"); });
  calculateButton.addEventListener("click", calculate);
  document.getElementById("reset").addEventListener("click", reset);

  reset();
})();
