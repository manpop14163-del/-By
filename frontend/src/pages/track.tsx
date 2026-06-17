import { useState } from "react";
import { useTrackRepair, getTrackRepairQueryKey } from "@workspace/api-client-react";
import { Smartphone, Clock, CheckCircle, Send, Wrench, AlertCircle, Search } from "lucide-react";
import { STATUS_MAP } from "@/lib/constants";

const STATUS_ICONS: Record<string, typeof Search> = {
  received: Clock,
  repairing: Wrench,
  repaired: CheckCircle,
  returned: Send,
  claim_received: AlertCircle,
  claim_repairing: Wrench,
  claim_repaired: CheckCircle,
  claim_returned: Send,
};

const STATUS_STEP: Record<string, number> = {
  received: 1,
  repairing: 2,
  repaired: 3,
  returned: 4,
  claim_received: 1,
  claim_repairing: 2,
  claim_repaired: 3,
  claim_returned: 4,
};

function StatusTimeline({ status }: { status: string }) {
  const isClaim = status.startsWith("claim_");
  const currentStep = STATUS_STEP[status] ?? 1;
  const steps = isClaim
    ? [
        { label: "รับเคลม", step: 1 },
        { label: "กำลังซ่อม", step: 2 },
        { label: "ซ่อมเสร็จ", step: 3 },
        { label: "ส่งคืนแล้ว", step: 4 },
      ]
    : [
        { label: "รับเครื่อง", step: 1 },
        { label: "กำลังซ่อม", step: 2 },
        { label: "ซ่อมเสร็จ", step: 3 },
        { label: "ส่งคืนแล้ว", step: 4 },
      ];

  return (
    <div className="flex items-center gap-0 mt-5 w-full py-2">
      {steps.map((s, i) => (
        <div key={s.step} className="flex items-center flex-1 min-w-0">
          <div className="flex flex-col items-center flex-shrink-0">
            <div
              className={`w-11 h-11 rounded-full flex items-center justify-center text-base font-bold border-2 transition-all ${
                s.step < currentStep
                  ? "bg-green-500 border-green-500 text-white"
                  : s.step === currentStep
                  ? "bg-primary border-primary text-white shadow-lg scale-110"
                  : "bg-muted border-border text-muted-foreground"
              }`}
            >
              {s.step < currentStep ? "✓" : s.step}
            </div>
            <span
              className={`text-sm mt-2 text-center leading-tight font-medium ${
                s.step === currentStep
                  ? "text-primary font-bold"
                  : s.step < currentStep
                  ? "text-green-600"
                  : "text-muted-foreground"
              }`}
              style={{ maxWidth: 68 }}
            >
              {s.label}
            </span>
          </div>
          {i < steps.length - 1 && (
            <div
              className={`flex-1 h-1 mx-1 rounded-full transition-all ${
                s.step < currentStep ? "bg-green-400" : "bg-border"
              }`}
            />
          )}
        </div>
      ))}
    </div>
  );
}

export default function TrackPage() {
  const [query, setQuery] = useState("");
  const [submitted, setSubmitted] = useState("");

  const { data, isFetching, isError } = useTrackRepair(
    { q: submitted },
    { query: { enabled: !!submitted, queryKey: getTrackRepairQueryKey({ q: submitted }) } }
  );

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) setSubmitted(query.trim());
  };

  const hasResults = data && data.length > 0;

  return (
    <div className="min-h-screen" style={{ background: "linear-gradient(135deg, #fff7ed 0%, #fef3c7 100%)" }}>
      {/* Header */}
      <header style={{ background: "linear-gradient(90deg, #ea580c, #f97316)" }} className="py-8 px-4 text-white text-center shadow-md">
        <div className="flex items-center justify-center gap-3 mb-2">
          <Smartphone className="h-10 w-10" />
          <span className="text-2xl font-bold tracking-tight">ศูนย์ซ่อมมือถือรัตภูมิ</span>
        </div>
        <p className="text-orange-100 text-base">By ฟู่เฮงโมบาย</p>
      </header>

      <div className="max-w-lg mx-auto px-4 py-6">
        {/* Search Box */}
        <div className="bg-white rounded-3xl shadow-lg p-6 mb-6">
          <h2 className="text-2xl font-bold text-center mb-1">ตรวจสอบสถานะงานซ่อม</h2>
          <p className="text-base text-muted-foreground text-center mb-5">กรอกเลขที่งาน หรือเบอร์โทรศัพท์</p>
          <form onSubmit={handleSearch} className="flex flex-col gap-3">
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="เช่น JOB20260001 หรือ 08x-xxx-xxxx"
              className="w-full border-2 border-orange-200 rounded-2xl px-5 py-4 text-xl focus:outline-none focus:border-orange-400 bg-orange-50 placeholder:text-orange-300 font-medium"
              autoComplete="off"
              inputMode="text"
              style={{ fontSize: 20 }}
            />
            <button
              type="submit"
              disabled={isFetching || !query.trim()}
              className="w-full rounded-2xl py-5 text-xl font-bold text-white flex items-center justify-center gap-3 transition-all active:scale-95 disabled:opacity-50"
              style={{ background: "linear-gradient(90deg, #ea580c, #f97316)", fontSize: 20, minHeight: 68 }}
            >
              {isFetching ? (
                <span className="w-7 h-7 border-3 border-white/40 border-t-white rounded-full animate-spin inline-block" style={{ borderWidth: 3 }} />
              ) : (
                <Search className="h-7 w-7" />
              )}
              {isFetching ? "กำลังค้นหา..." : "ค้นหาสถานะ"}
            </button>
          </form>
        </div>

        {/* Error */}
        {isError && (
          <div className="bg-red-50 border-2 border-red-200 rounded-2xl p-5 text-center text-red-600 text-lg font-medium">
            เกิดข้อผิดพลาด กรุณาลองใหม่อีกครั้ง
          </div>
        )}

        {/* Not found */}
        {submitted && !isFetching && !isError && !hasResults && (
          <div className="bg-white rounded-3xl shadow p-10 text-center text-muted-foreground">
            <Search className="h-16 w-16 mx-auto mb-4 opacity-25" />
            <p className="text-xl font-bold mb-1">ไม่พบข้อมูลงานซ่อม</p>
            <p className="text-base mt-1">ลองตรวจสอบเลขที่งานหรือเบอร์โทรอีกครั้ง</p>
          </div>
        )}

        {/* Results */}
        {hasResults && (
          <div className="space-y-5">
            {data.map((repair) => {
              const statusConfig = STATUS_MAP[repair.status] || { label: repair.status, color: "bg-gray-100 text-gray-800" };
              const StatusIcon = STATUS_ICONS[repair.status] ?? Clock;
              const isClaim = repair.status.startsWith("claim_");

              return (
                <div key={repair.jobNumber} className="bg-white rounded-3xl shadow-lg overflow-hidden">
                  {/* Top bar */}
                  <div
                    className="px-6 py-4 flex items-center justify-between"
                    style={{ background: isClaim ? "#f3e8ff" : "#fff7ed", borderBottom: "2px solid #e5e7eb" }}
                  >
                    <div>
                      <span className="text-sm text-muted-foreground font-medium">เลขที่งาน</span>
                      <p className="font-mono font-bold text-xl leading-tight">{repair.jobNumber}</p>
                    </div>
                    <span className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-base font-bold border-2 ${statusConfig.color}`}>
                      <StatusIcon className="h-5 w-5" />
                      {statusConfig.label}
                    </span>
                  </div>

                  <div className="px-6 py-5 space-y-4">
                    {/* Device Info */}
                    <div className="flex items-start gap-4">
                      <div className="bg-orange-100 rounded-2xl p-3 flex-shrink-0">
                        <Smartphone className="h-7 w-7 text-primary" />
                      </div>
                      <div>
                        <p className="font-bold text-xl">{repair.phoneModel}</p>
                        <p className="text-base text-muted-foreground mt-1">{repair.symptoms}</p>
                      </div>
                    </div>

                    {/* Timeline */}
                    <StatusTimeline status={repair.status} />

                    {/* Parts & Detail */}
                    {(repair.parts || repair.repairDetail) && (
                      <div className="mt-2 pt-4 border-t-2 space-y-3">
                        {repair.parts && (
                          <div className="text-base">
                            <span className="font-bold text-muted-foreground">อะไหล่ที่ใช้: </span>
                            <span>{repair.parts}</span>
                          </div>
                        )}
                        {repair.repairDetail && (
                          <div className="text-base">
                            <span className="font-bold text-muted-foreground">รายละเอียดการซ่อม: </span>
                            <span>{repair.repairDetail}</span>
                          </div>
                        )}
                      </div>
                    )}

                    {/* Price & Date */}
                    <div className="flex items-center justify-between pt-3 border-t-2">
                      <div className="text-sm text-muted-foreground">
                        <div>รับเครื่อง: {new Date(repair.createdAt).toLocaleDateString("th-TH", { day: "2-digit", month: "short", year: "numeric" })}</div>
                        {repair.updatedAt && repair.updatedAt !== repair.createdAt && (
                          <div>อัปเดต: {new Date(repair.updatedAt).toLocaleDateString("th-TH", { day: "2-digit", month: "short", year: "numeric" })}</div>
                        )}
                      </div>
                      {repair.price !== null && repair.price !== undefined ? (
                        <span className="font-bold text-primary text-2xl">฿{repair.price.toLocaleString()}</span>
                      ) : (
                        <span className="text-amber-600 font-bold text-base bg-amber-50 border-2 border-amber-200 rounded-xl px-3 py-1.5">รอแจ้งราคา</span>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        <p className="text-center text-sm text-muted-foreground mt-8 pb-6">
          มีข้อสงสัยกรุณาติดต่อร้านโดยตรง
        </p>
      </div>
    </div>
  );
}
