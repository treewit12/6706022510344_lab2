// กฎของระบบยืม-คืน (CP2–CP4)
// ไฟล์นี้ไม่ใช้ document หรือ DOM จึงเทสได้ด้วย npm test
//
// ทุกฟังก์ชัน:
// - รับ readonly Equipment[] และห้ามแก้ array หรือ object ที่รับเข้ามา
// - คืน array ชุดใหม่ (ใช้ filter, map, spread)
// - ทำผิดกฎให้ throw new Error("เหตุผลที่อ่านรู้เรื่อง")
//
// วิธีทำ: ลบบรรทัด return todo(...) ของฟังก์ชันนั้นทิ้ง แล้วเขียนโค้ดเอง

import type { Equipment } from "../types";

/** ยืมพร้อมกันได้ไม่เกินกี่ชิ้นต่อคน */
export const MAX_BORROW = 3;

// ใช้ภายในไฟล์นี้เท่านั้น จึงไม่ export
function countHeld(items: readonly Equipment[], userId: string): number {
  return items.filter((item) => item.borrowedBy === userId).length;
}

// ---------- CP2 ----------

/** คืนเฉพาะอุปกรณ์ที่ status เป็น "available" */
export function listAvailable(items: readonly Equipment[]): Equipment[] {
  return items.filter((item) => item.status === "available");
}

/** ตรวจสอบว่าสามารถยืมอุปกรณ์ได้หรือไม่ */
export function canBorrow(
  items: readonly Equipment[],
  id: number,
  userId: string
): boolean {
  const item = items.find((item) => item.id === id);

  return (
    item !== undefined &&
    item.status === "available" &&
    countHeld(items, userId) < MAX_BORROW
  );
}

// ---------- CP3 ----------

/** ยืมอุปกรณ์ */
export function borrowItem(
  items: readonly Equipment[],
  id: number,
  userId: string
): Equipment[] {
  if (!canBorrow(items, id, userId)) {
    throw new Error("ไม่สามารถยืมอุปกรณ์ชิ้นนี้ได้");
  }

  return items.map((item) =>
    item.id === id
      ? { ...item, status: "borrowed", borrowedBy: userId }
      : item
  );
}

/** คืนอุปกรณ์ */
export function returnItem(
  items: readonly Equipment[],
  id: number
): Equipment[] {
  const item = items.find((item) => item.id === id);

  if (item === undefined || item.status !== "borrowed") {
    throw new Error("ไม่พบอุปกรณ์หรืออุปกรณ์ไม่ได้ถูกยืม");
  }

  return items.map((item) => {
    if (item.id !== id) {
      return item;
    }

    const { borrowedBy, ...rest } = item;
    return { ...rest, status: "available" };
  });
}

// ---------- CP4 ----------

/** เพิ่มอุปกรณ์ */
export function addItem(
  items: readonly Equipment[],
  name: string
): Equipment[] {
  const trimmedName = name.trim();

  if (trimmedName === "") {
    throw new Error("กรุณาระบุชื่ออุปกรณ์");
  }

  const maxId = items.reduce(
    (max, item) => Math.max(max, item.id),
    0
  );

  const newItem: Equipment = {
    id: maxId + 1,
    name: trimmedName,
    status: "available",
  };

  return [...items, newItem];
}

/** ลบอุปกรณ์ */
export function removeItem(
  items: readonly Equipment[],
  id: number
): Equipment[] {
  return items.filter((item) => item.id !== id);
}

