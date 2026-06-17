import { useCreateRepair, getListRepairsQueryKey, getGetRepairStatsQueryKey, RepairInput } from "@workspace/api-client-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useLocation } from "wouter";
import { STATUS_MAP, LOCK_TYPES } from "@/lib/constants";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowLeft, Loader2, Save } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { PatternLock } from "@/components/pattern-lock";
import { PinPad } from "@/components/pin-pad";
import { useState } from "react";
import { Checkbox } from "@/components/ui/checkbox";

const formSchema = z.object({
  customerName: z.string().min(1, "กรุณากรอกชื่อลูกค้า"),
  customerPhone: z.string().optional(),
  phoneModel: z.string().min(1, "กรุณากรอกรุ่นมือถือ"),
  imei: z.string().optional(),
  lockType: z.string().default("none"),
  lockCode: z.string().optional(),
  symptoms: z.string().min(1, "กรุณากรอกอาการเสีย"),
  parts: z.string().optional(),
  repairDetail: z.string().optional(),
  cost: z.coerce.number().min(0).optional(),
  price: z.coerce.number().min(0).optional().nullable(),
  priceUnknown: z.boolean().optional(),
  status: z.string().default("received"),
  technicianNote: z.string().optional(),
});

export default function RepairNew() {
  const [, setLocation] = useLocation();
  const queryClient = useQueryClient();
  const { toast } = useToast();
  
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      customerName: "",
      customerPhone: "",
      phoneModel: "",
      imei: "",
      lockType: "none",
      lockCode: "",
      symptoms: "",
      parts: "",
      repairDetail: "",
      cost: 0,
      price: 0,
      priceUnknown: false,
      status: "received",
      technicianNote: "",
    },
  });

  const createRepair = useCreateRepair();
  const lockType = form.watch("lockType");

  const priceUnknown = form.watch("priceUnknown");

  const onSubmit = (values: z.infer<typeof formSchema>) => {
    const submitData: RepairInput = {
      ...values,
      price: values.priceUnknown ? undefined : (values.price ?? undefined),
    };
    createRepair.mutate(
      { data: submitData },
      {
        onSuccess: (data) => {
          queryClient.invalidateQueries({ queryKey: getListRepairsQueryKey() });
          queryClient.invalidateQueries({ queryKey: getGetRepairStatsQueryKey() });
          toast({ title: "บันทึกสำเร็จ", description: "เพิ่มรายการรับซ่อมเรียบร้อยแล้ว" });
          setLocation(`/repairs/${data.id}`);
        },
        onError: () => {
          toast({ title: "เกิดข้อผิดพลาด", description: "ไม่สามารถบันทึกข้อมูลได้", variant: "destructive" });
        }
      }
    );
  };

  return (
    <div className="p-4 sm:p-6 max-w-3xl mx-auto pb-24">
      <div className="flex items-center gap-4 mb-6">
        <Button variant="ghost" size="icon" onClick={() => setLocation("/repairs")}>
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <h1 className="text-2xl font-bold tracking-tight">รับเครื่องซ่อมใหม่</h1>
      </div>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">ข้อมูลลูกค้า</CardTitle>
            </CardHeader>
            <CardContent className="grid gap-4 sm:grid-cols-2">
              <FormField
                control={form.control}
                name="customerName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>ชื่อลูกค้า *</FormLabel>
                    <FormControl>
                      <Input placeholder="ชื่อ-นามสกุล" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="customerPhone"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>เบอร์โทรศัพท์</FormLabel>
                    <FormControl>
                      <Input placeholder="08xxxxxxxx" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-lg">ข้อมูลอุปกรณ์และอาการเสีย</CardTitle>
            </CardHeader>
            <CardContent className="grid gap-4 sm:grid-cols-2">
              <FormField
                control={form.control}
                name="phoneModel"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>รุ่นมือถือ *</FormLabel>
                    <FormControl>
                      <Input placeholder="เช่น iPhone 13 Pro Max" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="imei"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>IMEI / Serial Number</FormLabel>
                    <FormControl>
                      <Input placeholder="15 หลัก" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <div className="sm:col-span-2 grid gap-4 sm:grid-cols-2 bg-muted/50 p-4 rounded-lg border">
                <FormField
                  control={form.control}
                  name="lockType"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>ประเภทการล็อคหน้าจอ</FormLabel>
                      <Select onValueChange={(val) => { field.onChange(val); form.setValue("lockCode", ""); }} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger className="bg-card">
                            <SelectValue placeholder="เลือกประเภทการล็อค" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {LOCK_TYPES.map(type => (
                            <SelectItem key={type.value} value={type.value}>{type.label}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                {lockType !== "none" && (
                  <FormField
                    control={form.control}
                    name="lockCode"
                    render={({ field }) => (
                      <FormItem className="sm:col-span-2 flex flex-col items-center">
                        <FormLabel className="w-full">รหัสผ่าน</FormLabel>
                        <FormControl>
                          <div className="mt-2 w-full flex justify-center">
                            {lockType === "pattern" ? (
                              <PatternLock value={field.value || ""} onChange={field.onChange} />
                            ) : (
                              <PinPad value={field.value || ""} onChange={field.onChange} />
                            )}
                          </div>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                )}
              </div>

              <FormField
                control={form.control}
                name="symptoms"
                render={({ field }) => (
                  <FormItem className="sm:col-span-2">
                    <FormLabel>อาการเสีย *</FormLabel>
                    <FormControl>
                      <Textarea placeholder="ระบุอาการเสียอย่างละเอียด" className="min-h-[100px]" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-lg">ข้อมูลการซ่อมและราคา</CardTitle>
            </CardHeader>
            <CardContent className="grid gap-4 sm:grid-cols-2">
              <FormField
                control={form.control}
                name="status"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>สถานะเริ่มต้น</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="เลือกสถานะ" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {Object.entries(STATUS_MAP).map(([key, config]) => (
                          <SelectItem key={key} value={key}>{config.label}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <div className="hidden sm:block"></div>
              
              <FormField
                control={form.control}
                name="cost"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>ต้นทุนโดยประมาณ (บาท)</FormLabel>
                    <FormControl>
                      <Input type="number" min="0" placeholder="0" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="price"
                render={({ field }) => (
                  <FormItem>
                    <div className="flex items-center justify-between mb-1">
                      <FormLabel className="mb-0">ราคาลูกค้า (บาท)</FormLabel>
                      <FormField
                        control={form.control}
                        name="priceUnknown"
                        render={({ field: chkField }) => (
                          <label className="flex items-center gap-1.5 cursor-pointer text-sm text-muted-foreground select-none">
                            <Checkbox
                              checked={!!chkField.value}
                              onCheckedChange={chkField.onChange}
                            />
                            รอแจ้งราคา
                          </label>
                        )}
                      />
                    </div>
                    <FormControl>
                      <Input
                        type="number"
                        min="0"
                        placeholder={priceUnknown ? "รอแจ้งราคา" : "0"}
                        disabled={!!priceUnknown}
                        className={priceUnknown ? "bg-muted text-muted-foreground italic" : ""}
                        {...field}
                        value={priceUnknown ? "" : (field.value ?? "")}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </CardContent>
          </Card>

          <div className="fixed bottom-0 left-0 right-0 p-4 bg-background border-t flex justify-end gap-4 z-10 sm:static sm:bg-transparent sm:border-0 sm:p-0">
            <Button type="button" variant="outline" onClick={() => setLocation("/repairs")}>ยกเลิก</Button>
            <Button type="submit" disabled={createRepair.isPending}>
              {createRepair.isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
              บันทึกการรับซ่อม
            </Button>
          </div>
        </form>
      </Form>
    </div>
  );
}
