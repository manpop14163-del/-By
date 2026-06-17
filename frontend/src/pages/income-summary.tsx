import { useGetDailySummary, useGetMonthlySummary, useGetYearlySummary } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { format } from "date-fns";
import { th } from "date-fns/locale";
import { Skeleton } from "@/components/ui/skeleton";
import { TrendingUp, TrendingDown, Coins } from "lucide-react";
import { useState } from "react";
import { Input } from "@/components/ui/input";

export default function IncomeSummary() {
  const today = new Date();
  
  // Date states
  const [dailyDate, setDailyDate] = useState(format(today, "yyyy-MM-dd"));
  const [monthlyMonth, setMonthlyMonth] = useState(today.getMonth() + 1);
  const [monthlyYear, setMonthlyYear] = useState(today.getFullYear());
  const [yearlyYear, setYearlyYear] = useState(today.getFullYear());

  // Queries
  const { data: dailyData, isLoading: dailyLoading } = useGetDailySummary({ date: dailyDate });
  const { data: monthlyData, isLoading: monthlyLoading } = useGetMonthlySummary({ year: monthlyYear, month: monthlyMonth });
  const { data: yearlyData, isLoading: yearlyLoading } = useGetYearlySummary({ year: yearlyYear });

  const SummaryCards = ({ data, loading }: { data: any, loading: boolean }) => (
    <div className="grid gap-4 sm:gap-6 grid-cols-1 sm:grid-cols-3 mb-6">
      <Card className="shadow-sm border-l-4 border-l-green-500">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium text-muted-foreground">รายรับรวม (Revenue)</CardTitle>
          <TrendingUp className="h-4 w-4 text-green-500" />
        </CardHeader>
        <CardContent>
          {loading ? <Skeleton className="h-8 w-24" /> : (
            <div className="text-2xl font-bold text-foreground">฿{data?.totalRevenue?.toLocaleString() || 0}</div>
          )}
        </CardContent>
      </Card>
      
      <Card className="shadow-sm border-l-4 border-l-red-500">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium text-muted-foreground">ต้นทุนรวม (Cost)</CardTitle>
          <TrendingDown className="h-4 w-4 text-red-500" />
        </CardHeader>
        <CardContent>
          {loading ? <Skeleton className="h-8 w-24" /> : (
            <div className="text-2xl font-bold text-foreground">฿{data?.totalCost?.toLocaleString() || 0}</div>
          )}
        </CardContent>
      </Card>
      
      <Card className="shadow-sm border-l-4 border-l-amber-500">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium text-muted-foreground">กำไรสุทธิ (Profit)</CardTitle>
          <Coins className="h-4 w-4 text-amber-500" />
        </CardHeader>
        <CardContent>
          {loading ? <Skeleton className="h-8 w-24" /> : (
            <div className="text-2xl font-bold text-foreground">฿{data?.totalProfit?.toLocaleString() || 0}</div>
          )}
        </CardContent>
      </Card>
    </div>
  );

  return (
    <div className="p-4 sm:p-6 space-y-6 max-w-7xl mx-auto">
      <div className="flex flex-col gap-2">
        <h1 className="text-2xl font-bold tracking-tight">สรุปรายได้ (Income Summary)</h1>
        <p className="text-muted-foreground text-sm">ดูสรุปยอดรายรับ ต้นทุน และกำไรจากการซ่อม</p>
      </div>

      <Tabs defaultValue="daily" className="w-full">
        <TabsList className="grid w-full grid-cols-3 max-w-md">
          <TabsTrigger value="daily">รายวัน</TabsTrigger>
          <TabsTrigger value="monthly">รายเดือน</TabsTrigger>
          <TabsTrigger value="yearly">รายปี</TabsTrigger>
        </TabsList>
        
        {/* DAILY */}
        <TabsContent value="daily" className="mt-6 space-y-6">
          <div className="flex items-center gap-4 max-w-xs">
            <div className="flex-1">
              <label className="text-sm font-medium mb-1 block">เลือกวันที่</label>
              <Input 
                type="date" 
                value={dailyDate} 
                onChange={(e) => setDailyDate(e.target.value)} 
                className="bg-card"
              />
            </div>
          </div>
          
          <SummaryCards data={dailyData} loading={dailyLoading} />
          
          <Card>
            <CardHeader>
              <CardTitle className="text-base">รายการซ่อมวันที่ {dailyDate && format(new Date(dailyDate), "dd MMMM yyyy", { locale: th })}</CardTitle>
            </CardHeader>
            <CardContent>
              {dailyLoading ? (
                <Skeleton className="w-full h-32" />
              ) : dailyData?.items?.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground border border-dashed rounded-lg">ไม่มีรายการซ่อมในวันนี้</div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm text-left">
                    <thead className="text-xs text-muted-foreground bg-muted/50 uppercase">
                      <tr>
                        <th className="px-4 py-3 font-medium">รายการ</th>
                        <th className="px-4 py-3 font-medium text-right">รายรับ</th>
                        <th className="px-4 py-3 font-medium text-right">ต้นทุน</th>
                        <th className="px-4 py-3 font-medium text-right">กำไร</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      {dailyData?.items?.map((item: any, i: number) => (
                        <tr key={i} className="hover:bg-muted/50 transition-colors">
                          <td className="px-4 py-3">{item.label}</td>
                          <td className="px-4 py-3 text-right text-green-600 font-medium">฿{item.revenue?.toLocaleString() || 0}</td>
                          <td className="px-4 py-3 text-right text-red-600">฿{item.cost?.toLocaleString() || 0}</td>
                          <td className="px-4 py-3 text-right text-amber-600 font-medium">฿{item.profit?.toLocaleString() || 0}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
        
        {/* MONTHLY */}
        <TabsContent value="monthly" className="mt-6 space-y-6">
          <div className="flex items-center gap-4 max-w-sm">
            <div className="flex-1">
              <label className="text-sm font-medium mb-1 block">เดือน</label>
              <select 
                className="flex h-10 w-full rounded-md border border-input bg-card px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                value={monthlyMonth}
                onChange={(e) => setMonthlyMonth(Number(e.target.value))}
              >
                {Array.from({ length: 12 }).map((_, i) => {
                  const d = new Date();
                  d.setMonth(i);
                  return <option key={i} value={i + 1}>{format(d, "MMMM", { locale: th })}</option>
                })}
              </select>
            </div>
            <div className="flex-1">
              <label className="text-sm font-medium mb-1 block">ปี (ค.ศ.)</label>
              <Input 
                type="number" 
                value={monthlyYear} 
                onChange={(e) => setMonthlyYear(Number(e.target.value))} 
                className="bg-card"
              />
            </div>
          </div>
          
          <SummaryCards data={monthlyData} loading={monthlyLoading} />
        </TabsContent>
        
        {/* YEARLY */}
        <TabsContent value="yearly" className="mt-6 space-y-6">
          <div className="flex items-center gap-4 max-w-xs">
            <div className="flex-1">
              <label className="text-sm font-medium mb-1 block">ปี (ค.ศ.)</label>
              <Input 
                type="number" 
                value={yearlyYear} 
                onChange={(e) => setYearlyYear(Number(e.target.value))} 
                className="bg-card"
              />
            </div>
          </div>
          
          <SummaryCards data={yearlyData} loading={yearlyLoading} />
        </TabsContent>
      </Tabs>
    </div>
  );
}
