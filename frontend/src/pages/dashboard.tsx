import { useGetRepairStats, useListRepairs } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Wrench, CircleDollarSign, Clock, CheckCircle2 } from "lucide-react";
import { Link } from "wouter";
import { STATUS_MAP } from "@/lib/constants";
import { Skeleton } from "@/components/ui/skeleton";

export default function Dashboard() {
  const { data: stats, isLoading: statsLoading } = useGetRepairStats();
  const { data: recentRepairs, isLoading: repairsLoading } = useListRepairs();

  return (
    <div className="p-4 sm:p-6 space-y-6 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <h1 className="text-2xl font-bold tracking-tight">ภาพรวม (Dashboard)</h1>
        <Link href="/repairs/new">
          <div className="inline-flex h-10 items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground shadow transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 cursor-pointer">
            + รับเครื่องซ่อมใหม่
          </div>
        </Link>
      </div>

      <div className="grid gap-4 sm:gap-6 grid-cols-2 lg:grid-cols-4">
        <Card className="shadow-sm border-l-4 border-l-primary">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">รับงานวันนี้</CardTitle>
            <Wrench className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            {statsLoading ? <Skeleton className="h-8 w-20" /> : (
              <div className="text-2xl font-bold text-foreground">{stats?.todayCount || 0}</div>
            )}
          </CardContent>
        </Card>
        <Card className="shadow-sm border-l-4 border-l-green-500">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">รายรับวันนี้</CardTitle>
            <CircleDollarSign className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            {statsLoading ? <Skeleton className="h-8 w-24" /> : (
              <div className="text-2xl font-bold text-foreground">฿{stats?.todayRevenue?.toLocaleString() || 0}</div>
            )}
          </CardContent>
        </Card>
        <Card className="shadow-sm border-l-4 border-l-amber-500">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">งานรอดำเนินการ</CardTitle>
            <Clock className="h-4 w-4 text-amber-500" />
          </CardHeader>
          <CardContent>
            {statsLoading ? <Skeleton className="h-8 w-20" /> : (
              <div className="text-2xl font-bold text-foreground">{stats?.pendingCount || 0}</div>
            )}
          </CardContent>
        </Card>
        <Card className="shadow-sm border-l-4 border-l-blue-500">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">ซ่อมเสร็จทั้งหมด</CardTitle>
            <CheckCircle2 className="h-4 w-4 text-blue-500" />
          </CardHeader>
          <CardContent>
            {statsLoading ? <Skeleton className="h-8 w-20" /> : (
              <div className="text-2xl font-bold text-foreground">{stats?.byStatus?.['repaired'] || 0}</div>
            )}
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card className="shadow-sm flex flex-col">
          <CardHeader>
            <CardTitle>สถานะงานซ่อม</CardTitle>
          </CardHeader>
          <CardContent className="flex-1 flex items-center justify-center min-h-[200px]">
            {statsLoading ? <Skeleton className="w-full h-full" /> : (
              <div className="w-full space-y-4">
                {Object.entries(STATUS_MAP).map(([key, config]) => {
                  const count = stats?.byStatus?.[key] || 0;
                  if (count === 0) return null;
                  const total = stats?.total || 1;
                  const percentage = Math.round((count / total) * 100);
                  return (
                    <div key={key} className="space-y-1">
                      <div className="flex items-center justify-between text-sm">
                        <span className="font-medium">{config.label}</span>
                        <span className="text-muted-foreground">{count} ({percentage}%)</span>
                      </div>
                      <div className="h-2 w-full bg-secondary rounded-full overflow-hidden">
                        <div className={`h-full ${config.color.split(' ')[0]}`} style={{ width: `${percentage}%` }} />
                      </div>
                    </div>
                  );
                })}
                {stats?.total === 0 && (
                  <div className="text-center text-muted-foreground py-8">ไม่มีข้อมูล</div>
                )}
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="shadow-sm flex flex-col">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>รายการล่าสุด</CardTitle>
            <Link href="/repairs" className="text-sm text-primary hover:underline">ดูทั้งหมด</Link>
          </CardHeader>
          <CardContent className="p-0">
            {repairsLoading ? (
              <div className="p-6 space-y-4">
                {[1,2,3].map(i => <Skeleton key={i} className="h-16 w-full" />)}
              </div>
            ) : (
              <div className="divide-y">
                {recentRepairs?.slice(0, 5).map(repair => {
                  const statusConfig = STATUS_MAP[repair.status] || { label: repair.status, color: "bg-gray-100 text-gray-800" };
                  return (
                    <Link key={repair.id} href={`/repairs/${repair.id}`}>
                      <div className="flex items-center justify-between p-4 hover:bg-muted/50 transition-colors cursor-pointer">
                        <div className="space-y-1">
                          <p className="font-medium leading-none text-foreground">{repair.jobNumber} - {repair.customerName}</p>
                          <p className="text-sm text-muted-foreground">{repair.phoneModel}</p>
                        </div>
                        <div className="flex flex-col items-end gap-2">
                          <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium border ${statusConfig.color}`}>
                            {statusConfig.label}
                          </span>
                          <span className="text-sm font-medium">฿{repair.price?.toLocaleString() || '-'}</span>
                        </div>
                      </div>
                    </Link>
                  );
                })}
                {(!recentRepairs || recentRepairs.length === 0) && (
                  <div className="text-center text-muted-foreground p-8">ไม่มีรายการล่าสุด</div>
                )}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
