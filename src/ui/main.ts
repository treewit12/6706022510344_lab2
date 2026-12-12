// หน้าจอ: DOM และ event (CP5–CP6)
// main.ts ไม่มีกฎของระบบเอง ทุกปุ่มเรียกฟังก์ชันใน borrowRules.ts
// ลำดับทุกครั้ง: event → กฎ → saveItems → render

import type { Equipment } from "../types";
import { loadItems, saveItems } from "../data/store";
import {
  listAvailable,
  addItem,
  borrowItem,
  returnItem,
  removeItem,
} from "../domain/borrowRules";

// ผู้ยืมของแอปนี้
const USER_ID = "ก้อง";

// ---------- หา element ----------
const list = document.querySelector("#equipment-list");
const summary = document.querySelector("#summary");
const message = document.querySelector("#message");
const form = document.querySelector("#add-form");
const input = document.querySelector("#new-name");

if (!(list instanceof HTMLUListElement)) {
  throw new Error('ไม่พบ <ul id="equipment-list">');
}
if (!(summary instanceof HTMLParagraphElement)) {
  throw new Error('ไม่พบ <p id="summary">');
}
if (!(message instanceof HTMLParagraphElement)) {
  throw new Error('ไม่พบ <p id="message">');
}
if (!(form instanceof HTMLFormElement)) {
  throw new Error('ไม่พบ <form id="add-form">');
}
if (!(input instanceof HTMLInputElement)) {
  throw new Error('ไม่พบ <input id="new-name">');
}

// ---------- state ----------
let items: Equipment[] = loadItems();

// ---------- แสดงข้อความ ----------
const showMessage = (
  text: string,
  kind: "error" | "info" = "error"
): void => {
  message.textContent = text;
  message.dataset.kind = kind;
  message.hidden = text === "";
};

// ---------- CP5 render ----------
const render = (current: readonly Equipment[]): void => {
  const available = listAvailable(current);

  summary.textContent =
    `มีอุปกรณ์ ${current.length} รายการ · ว่าง ${available.length}`;

  list.replaceChildren();

  for (const item of current) {
    const li = document.createElement("li");
    const span = document.createElement("span");

    if (item.status === "available") {
      span.textContent = `${item.name} · ว่าง`;
    } else {
      span.textContent = `${item.name} · ${item.borrowedBy ?? "ไม่ทราบชื่อ"} ยืม`;
    }

    li.append(span);

    const actionButton = document.createElement("button");
    actionButton.type = "button";
    actionButton.textContent =
      item.status === "available" ? "ยืม" : "คืน";
    actionButton.dataset.id = String(item.id);
    actionButton.dataset.action =
      item.status === "available" ? "borrow" : "return";

    const removeButton = document.createElement("button");
    removeButton.type = "button";
    removeButton.textContent = "ลบ";
    removeButton.dataset.id = String(item.id);
    removeButton.dataset.action = "remove";

    li.append(actionButton, removeButton);
    list.append(li);
  }
};

// ---------- CP6 เพิ่มอุปกรณ์ ----------
form.addEventListener("submit", (event) => {
  event.preventDefault();

  try {
    const nextItems = addItem(items, input.value);

    saveItems(nextItems);
    items = nextItems;

    render(items);
    input.value = "";
    showMessage("");
  } catch (err) {
    showMessage(
      err instanceof Error ? err.message : "เกิดข้อผิดพลาด"
    );
  }
});

// ---------- CP6 ปุ่มยืม คืน ลบ ----------
list.addEventListener("click", (event) => {
  const button = event.target;

  if (!(button instanceof HTMLButtonElement)) {
    return;
  }

  try {
    const id = Number(button.dataset.id);
    const action = button.dataset.action;

    let nextItems: Equipment[];

    if (action === "borrow") {
      nextItems = borrowItem(items, id, USER_ID);
    } else if (action === "return") {
      nextItems = returnItem(items, id);
    } else if (action === "remove") {
      nextItems = removeItem(items, id);
    } else {
      return;
    }

    saveItems(nextItems);
    items = nextItems;

    render(items);
    showMessage("");
  } catch (err) {
    showMessage(
      err instanceof Error ? err.message : "เกิดข้อผิดพลาด"
    );
  }
});

// ---------- เริ่มต้น ----------
render(items);
showMessage(`ยืมในชื่อ ${USER_ID}`, "info");
