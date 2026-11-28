/* Optional controls for a complete, non-paginated table. No database writes. */
(() => {
  "use strict";
  const collator = new Intl.Collator("cs", { sensitivity: "variant" });
  const normalize = value => value.normalize("NFD").replace(/\p{M}/gu, "").toLocaleLowerCase("cs").replace(/\s+/gu, " ").trim();
  // Czech decimal comma, grouping spaces (including NBSP), apostrophes, units.
  // A dot without a comma is decimal; machine values must use this notation.
  const localizedNumber = value => {
    const match = String(value).trim().match(/^([+−-]?(?:\d[\d\s\u00a0\u202f.'’]*)(?:,\d+)?)(?:\s*[^\d.,+−-]*)$/u);
    if (!match) return null;
    let number = match[1].replace(/[\s\u00a0\u202f'’]/gu, "").replace("−", "-");
    if (number.includes(",")) number = number.replace(/\./g, "").replace(",", ".");
    const result = Number(number);
    return Number.isFinite(result) ? result : null;
  };
  const element = (tag, className, text) => {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  };

  function init(root) {
    if (root.dataset.tableReady || root.dataset.tableScope !== "complete") return;
    const table = root.querySelector("table");
    const body = table?.tBodies[0];
    const headers = Array.from(table?.tHead?.rows[0]?.cells || []);
    if (!body || !headers.length || headers.some(th => !["text", "choice", "number"].includes(th.dataset.column) || ![undefined, "text", "number"].includes(th.dataset.sortType))) return;
    root.dataset.tableReady = "true";
    const enabled = name => root.dataset[name] !== "false";
    const searchEnabled = enabled("tableSearch");
    const filtersEnabled = enabled("tableFilters");
    const sortEnabled = enabled("tableSort");
    if (!searchEnabled && !filtersEnabled && !sortEnabled) return;
    const rows = Array.from(body.querySelectorAll("tr[data-table-row]")).map((node, index) => {
      const cells = Array.from(node.cells).map((cell, i) => {
        const text = cell.textContent.trim();
        const raw = cell.dataset.sortValue;
        const numeric = raw === undefined ? localizedNumber(text) : (raw.trim() === "" ? null : Number(raw));
        return { text, search: normalize(text), sort: headers[i].dataset.column === "number" || headers[i].dataset.sortType === "number" ? (Number.isFinite(numeric) ? numeric : null) : text,
          number: cell.dataset.filterValue === undefined ? numeric : localizedNumber(cell.dataset.filterValue) };
      });
      return { node, index, cells, search: cells.map(cell => cell.search).join(" ") };
    });
    let sortedColumn = null;
    let direction = 1;
    const filters = [];
    const ranges = [];
    const inputs = [];
    const tools = element("div", "table-tools");
    let search;
    if (searchEnabled) {
      const label = element("label", "table-search", "Vyhledat v tabulce");
      search = element("input");
      search.type = "search";
      search.placeholder = "Hledat…";
      label.append(search);
      tools.append(label);
      inputs.push(search);
    }
    const reset = element("button", "button secondary", "Obnovit tabulku");
    reset.type = "button";
    tools.append(reset);
    root.prepend(tools);
    const count = element("p", "table-count");
    count.setAttribute("role", "status");
    count.setAttribute("aria-live", "polite");
    count.setAttribute("aria-atomic", "true");
    root.append(count);
    const empty = element("tr");
    const emptyCell = element("td", "empty-state", "Žádné řádky neodpovídají hledání nebo filtrům.");
    emptyCell.colSpan = headers.length;
    empty.append(emptyCell);
    // Keep the server's original empty message if there are no data rows.
    if (rows.length) body.append(empty);
    empty.hidden = true;
    const filterRow = element("tr", "table-filters");

    const update = () => {
      const query = normalize(search?.value || "");
      let invalid = false;
      ranges.forEach(range => {
        range.values = range.bounds.map(control => {
          const value = control.value.trim() ? localizedNumber(control.value) : null;
          const bad = Boolean(control.value.trim()) && value === null;
          control.setAttribute("aria-invalid", String(bad));
          control.title = bad ? "Zadejte číslo, například 2,5." : "";
          invalid ||= bad;
          return value;
        });
      });
      const ordered = [...rows];
      if (sortedColumn !== null) ordered.sort((a, b) => {
        const x = a.cells[sortedColumn].sort;
        const y = b.cells[sortedColumn].sort;
        // Empty values always last; equal values retain the original order.
        if (x === null || x === "") return y === null || y === "" ? a.index - b.index : 1;
        if (y === null || y === "") return -1;
        const result = typeof x === "number" ? x - y : collator.compare(x, y);
        return result * direction || a.index - b.index;
      });
      let visible = 0;
      ordered.forEach(row => {
        row.node.hidden = invalid || !row.search.includes(query) || !filters.every(filter => filter(row));
        if (!row.node.hidden) visible++;
        body.append(row.node);
      });
      if (rows.length) body.append(empty);
      empty.hidden = visible !== 0;
      count.textContent = `${invalid ? "Zadejte platné číslo ve zvýrazněném filtru. " : ""}Zobrazeno ${visible} z ${rows.length} řádků`;
      headers.forEach((th, i) => {
        if (th.querySelector(".table-sort")) {
          if (i === sortedColumn) th.setAttribute("aria-sort", direction === 1 ? "ascending" : "descending");
          else th.removeAttribute("aria-sort");
          th.querySelector("button").setAttribute("aria-label", `${th.dataset.tableLabel}: řadit ${i === sortedColumn && direction === 1 ? "sestupně" : "vzestupně"}`);
        }
      });
    };

    headers.forEach((th, index) => {
      const title = th.textContent.trim();
      th.dataset.tableLabel = title;
      if (sortEnabled && th.dataset.sort !== "false") {
        const button = element("button", "table-sort", title);
        button.type = "button";
        const arrows = element("span", "table-sort-arrows");
        arrows.setAttribute("aria-hidden", "true");
        arrows.append(element("span", "sort-up", "↑"), element("span", "sort-down", "↓"));
        button.append(arrows);
        th.replaceChildren(button);
        button.addEventListener("click", () => {
          direction = sortedColumn === index ? -direction : 1;
          sortedColumn = index;
          update();
        });
      }
      if (!filtersEnabled) return;
      const cell = element("td");
      filterRow.append(cell);
      if (th.dataset.filter === "false") return;
      const input = (tag, label) => {
        const control = element(tag);
        control.setAttribute("aria-label", `${title}: ${label}`);
        inputs.push(control);
        return control;
      };
      if (th.dataset.column === "choice") {
        const select = input("select", "filtr");
        const all = element("option", "", "Vše");
        all.value = "";
        select.append(all);
        const values = [...new Set(rows.map(row => row.cells[index].text))].filter(Boolean);
        values.sort(th.dataset.sortType === "number" ? (a, b) => localizedNumber(a) - localizedNumber(b) : collator.compare);
        values.forEach(value => {
          const option = element("option", "", value);
          option.value = value;
          select.append(option);
        });
        cell.append(select);
        filters.push(row => !select.value || row.cells[index].text === select.value);
      } else if (th.dataset.column === "number") {
        const range = element("div", "table-range");
        const bounds = ["od", "do"].map(label => {
          const control = input("input", label);
          control.type = "text";
          control.inputMode = "decimal";
          control.placeholder = label === "od" ? "Od" : "Do";
          range.append(control);
          return control;
        });
        cell.append(range);
        const rangeFilter = { bounds, values: [] };
        ranges.push(rangeFilter);
        filters.push(row => rangeFilter.values.every((value, bound) => {
          if (value === null) return true;
          const number = row.cells[index].number;
          return number !== null && (bound === 0 ? number >= value : number <= value);
        }));
      } else {
        const control = input("input", "filtr");
        control.type = "search";
        control.placeholder = "Filtrovat…";
        cell.append(control);
        filters.push(row => row.cells[index].search.includes(normalize(control.value)));
      }
    });
    if (filtersEnabled) table.tHead.append(filterRow);
    inputs.forEach(control => control.addEventListener(control.tagName === "SELECT" ? "change" : "input", update));
    reset.addEventListener("click", () => {
      inputs.forEach(control => { control.value = ""; control.removeAttribute("aria-invalid"); control.title = ""; });
      sortedColumn = null;
      direction = 1;
      update();
    });
    update();
  }
  document.querySelectorAll("[data-data-table]").forEach(init);
})();
