export const STATUS_MAP: Record<string, { label: string; color: string }> = {
  received: { label: "รับเครื่องแล้ว", color: "bg-blue-100 text-blue-800 border-blue-200" },
  repairing: { label: "กำลังซ่อม", color: "bg-amber-100 text-amber-800 border-amber-200" },
  repaired: { label: "ซ่อมเสร็จแล้ว", color: "bg-green-100 text-green-800 border-green-200" },
  returned: { label: "ส่งคืนแล้ว", color: "bg-gray-100 text-gray-800 border-gray-200" },
  claim_received: { label: "เคลม - รับเครื่อง", color: "bg-purple-100 text-purple-800 border-purple-200" },
  claim_repairing: { label: "กำลังซ่อมเคลม", color: "bg-orange-100 text-orange-800 border-orange-200" },
  claim_repaired: { label: "ซ่อมเสร็จแล้วเคลม", color: "bg-teal-100 text-teal-800 border-teal-200" },
  claim_returned: { label: "ส่งคืนเคลมแล้ว", color: "bg-slate-100 text-slate-800 border-slate-200" },
};

export const LOCK_TYPES = [
  { value: "pin", label: "รหัส PIN (ตัวเลข)" },
  { value: "pattern", label: "วาดรูปแบบ" },
  { value: "none", label: "ไม่มีรหัส" },
];
