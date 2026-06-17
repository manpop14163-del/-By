import { useListRepairs, getListRepairsQueryKey } from "@workspace/api-client-react";
import { STATUS_MAP } from "@/lib/constants";
import { Link } from "wouter";
import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Search } from "lucide-react";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";

export default function RepairsList() {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<string>("all");

  const queryParams = {
    ...(search ? { search } : {}),
    ...(status !== "all" ? { status } : {})
  };

  const { data: repairs, isLoading } = useListRepairs(queryParams);

  return (
    <div className="p-4 sm:p-6 space-y-6 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <h1 className="text-2xl font-bold tracking-tight">รายการซ่อม (Job List)</h1>
        <Link href="/repairs/new">
          <div className="inline-flex h-10 items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground shadow transition-colors hover:bg-primary/90 cursor-pointer">
            + รับเครื่องซ่อมใหม่
          </div>
        </Link>
      </div>

      <div className="flex flex-col gap-4">
        <div className="relative w-full max-w-md">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="ค้นหาชื่อลูกค้า, เบอร์โทร, เลขที่งาน..."
            className="pl-9 bg-card"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <Tabs defaultValue="all" value={status} onValueChange={setStatus} className="w-full overflow-x-auto">
          <TabsList className="w-auto inline-flex h-10 items-center justify-start rounded-md bg-muted p-1 text-muted-foreground whitespace-nowrap">
            <TabsTrigger value="all">ทั้งหมด</TabsTrigger>
            <TabsTrigger value="pending">รอดำเนินการ</TabsTrigger>
            <TabsTrigger value="received">รับเครื่องแล้ว</TabsTrigger>
            <TabsTrigger value="repairing">กำลังซ่อม</TabsTrigger>
            <TabsTrigger value="repaired">ซ่อมเสร็จแล้ว</TabsTrigger>
            <TabsTrigger value="returned">ส่งคืนแล้ว</TabsTrigger>
          </TabsList>
        </Tabs>
      </div>

      <Card className="shadow-sm border-border overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="text-xs text-muted-foreground bg-muted/50 uppercase">
              <tr>
                <th className="px-4 py-3 font-medium">เลขที่งาน</th>
                <th className="px-4 py-3 font-medium">ลูกค้า</th>
                <th className="px-4 py-3 font-medium">รุ่นมือถือ</th>
                <th className="px-4 py-3 font-medium text-right">ราคา</th>
                <th className="px-4 py-3 font-medium text-center">สถานะ</th>
                <th className="px-4 py-3 font-medium text-right">วันที่รับ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {isLoading ? (
                Array.from({ length: 5 }).map((_, i) => (
                  <tr key={i}>
                    <td className="px-4 py-4"><Skeleton className="h-4 w-20" /></td>
                    <td className="px-4 py-4"><Skeleton className="h-4 w-32" /></td>
                    <td className="px-4 py-4"><Skeleton className="h-4 w-24" /></td>
                    <td className="px-4 py-4"><Skeleton className="h-4 w-16 ml-auto" /></td>
                    <td className="px-4 py-4"><Skeleton className="h-6 w-24 mx-auto rounded-full" /></td>
                    <td className="px-4 py-4"><Skeleton className="h-4 w-20 ml-auto" /></td>
                  </tr>
                ))
              ) : repairs?.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center text-muted-foreground">
                    ไม่พบรายการที่ค้นหา
                  </td>
                </tr>
              ) : (
                repairs?.map((repair) => {
                  const statusConfig = STATUS_MAP[repair.status] || { label: repair.status, color: "bg-gray-100 text-gray-800" };
                  return (
                    <tr key={repair.id} className="hover:bg-muted/50 transition-colors group">
                      <td className="px-4 py-3 font-medium text-foreground whitespace-nowrap">
                        <Link href={`/repairs/${repair.id}`} className="hover:text-primary transition-colors block">
                          {repair.jobNumber}
                        </Link>
                      </td>
                      <td className="px-4 py-3">
                        <div className="font-medium">{repair.customerName}</div>
                        {repair.customerPhone && <div className="text-xs text-muted-foreground">{repair.customerPhone}</div>}
                      </td>
                      <td className="px-4 py-3">{repair.phoneModel}</td>
                      <td className="px-4 py-3 text-right font-medium">
                        {repair.price ? `฿${repair.price.toLocaleString()}` : '-'}
                      </td>
                      <td className="px-4 py-3 text-center">
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${statusConfig.color}`}>
                          {statusConfig.label}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right text-muted-foreground whitespace-nowrap">
                        {new Date(repair.createdAt).toLocaleDateString('th-TH', { 
                          year: 'numeric', month: 'short', day: 'numeric' 
                        })}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
