import { useGetRepair, useUpdateRepair, useDeleteRepair, getListRepairsQueryKey, getGetRepairStatsQueryKey, getGetRepairQueryKey } from "@workspace/api-client-react";
import { useRoute, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { STATUS_MAP, LOCK_TYPES } from "@/lib/constants";
import { ArrowLeft, Printer, Trash2, Edit2, Loader2, Save, X, Phone, Smartphone, Hash, User, Calendar, CreditCard, PenTool, Wrench } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { 
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, 
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger 
} from "@/components/ui/alert-dialog";
import { useState, useEffect } from "react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { PatternLock } from "@/components/pattern-lock";
import { PinPad } from "@/components/pin-pad";
import { Checkbox } from "@/components/ui/checkbox";

export default function RepairDetail() {
  const [, params] = useRoute("/repairs/:id");
  const id = Number(params?.id);
  const [, setLocation] = useLocation();
  const queryClient = useQueryClient();
  const { toast } = useToast();
  
  const [isEditing, setIsEditing] = useState(false);
  const [priceUnknown, setPriceUnknown] = useState(false);
  
  const { data: repair, isLoading } = useGetRepair(id, { 
    query: { enabled: !!id, queryKey: getGetRepairQueryKey(id) } 
  });
  
  const updateRepair = useUpdateRepair();
  const deleteRepair = useDeleteRepair();

  // Edit form state
  const [formData, setFormData] = useState<any>({});

  useEffect(() => {
    if (repair) {
      const isPriceNull = repair.price === null || repair.price === undefined;
      setPriceUnknown(isPriceNull);
      setFormData({
        customerName: repair.customerName,
        customerPhone: repair.customerPhone || "",
        phoneModel: repair.phoneModel,
        imei: repair.imei || "",
        lockType: repair.lockType || "none",
        lockCode: repair.lockCode || "",
        symptoms: repair.symptoms,
        parts: repair.parts || "",
        repairDetail: repair.repairDetail || "",
        cost: repair.cost || 0,
        price: isPriceNull ? 0 : (repair.price || 0),
        status: repair.status,
        technicianNote: repair.technicianNote || "",
      });
    }
  }, [repair, isEditing]);

  const handleUpdate = () => {
    updateRepair.mutate({
      id,
      data: {
        ...formData,
        cost: Number(formData.cost),
        price: priceUnknown ? undefined : Number(formData.price),
      }
    }, {
      onSuccess: () => {
        setIsEditing(false);
        queryClient.invalidateQueries({ queryKey: getGetRepairQueryKey(id) });
        queryClient.invalidateQueries({ queryKey: getListRepairsQueryKey() });
        queryClient.invalidateQueries({ queryKey: getGetRepairStatsQueryKey() });
        toast({ title: "อัปเดตข้อมูลสำเร็จ" });
      },
      onError: () => {
        toast({ title: "เกิดข้อผิดพลาด", variant: "destructive" });
      }
    });
  };

  const handleDelete = () => {
    deleteRepair.mutate({ id }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListRepairsQueryKey() });
        queryClient.invalidateQueries({ queryKey: getGetRepairStatsQueryKey() });
        toast({ title: "ลบรายการสำเร็จ" });
        setLocation("/repairs");
      },
      onError: () => {
        toast({ title: "ลบรายการไม่สำเร็จ", variant: "destructive" });
      }
    });
  };

  const handlePrint = () => {
    window.print();
  };

  if (isLoading) {
    return <div className="p-6 space-y-4"><Skeleton className="h-10 w-1/3" /><Skeleton className="h-64 w-full" /></div>;
  }

  if (!repair) {
    return <div className="p-6 text-center text-muted-foreground">ไม่พบข้อมูลงานซ่อม</div>;
  }

  const statusConfig = STATUS_MAP[repair.status] || { label: repair.status, color: "bg-gray-100 text-gray-800" };

  return (
    <div className="p-4 sm:p-6 max-w-5xl mx-auto pb-24">
      {/* Header - Hidden in Print */}
      <div className="no-print flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => setLocation("/repairs")}>
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div>
            <h1 className="text-2xl font-bold tracking-tight">รายละเอียดงานซ่อม</h1>
            <p className="text-muted-foreground text-sm">{repair.jobNumber}</p>
          </div>
        </div>
        
        <div className="flex gap-2">
          {!isEditing ? (
            <>
              <Button variant="outline" onClick={handlePrint}>
                <Printer className="mr-2 h-4 w-4" /> พิมพ์ใบซ่อม
              </Button>
              <Button onClick={() => setIsEditing(true)}>
                <Edit2 className="mr-2 h-4 w-4" /> แก้ไขข้อมูล
              </Button>
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button variant="destructive" size="icon"><Trash2 className="h-4 w-4" /></Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>ยืนยันการลบ?</AlertDialogTitle>
                    <AlertDialogDescription>
                      คุณกำลังจะลบรายการซ่อม {repair.jobNumber} การกระทำนี้ไม่สามารถย้อนกลับได้
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>ยกเลิก</AlertDialogCancel>
                    <AlertDialogAction onClick={handleDelete} className="bg-destructive hover:bg-destructive/90">ลบรายการ</AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </>
          ) : (
            <>
              <Button variant="outline" onClick={() => setIsEditing(false)}>
                <X className="mr-2 h-4 w-4" /> ยกเลิก
              </Button>
              <Button onClick={handleUpdate} disabled={updateRepair.isPending}>
                {updateRepair.isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
                บันทึกการแก้ไข
              </Button>
            </>
          )}
        </div>
      </div>

      {/* ===== PRINT SLIP - only visible when printing ===== */}
      <div className="hidden print-only">
        {/* Shop Header */}
        <div className="slip-header text-center pb-3 mb-4" style={{borderBottom: "2px solid #000"}}>
          <div style={{fontSize:"18pt", fontWeight:"bold", letterSpacing:"0.5px"}}>ศูนย์ซ่อมมือถือรัตภูมิ</div>
          <div style={{fontSize:"12pt", fontWeight:"600", marginTop:"2px"}}>By ฟู่เฮงโมบาย</div>
          <div style={{fontSize:"9pt", marginTop:"4px", color:"#444"}}>ใบรับซ่อม / Receipt</div>
        </div>

        {/* Job Number + Date row */}
        <div style={{display:"flex", justifyContent:"space-between", marginBottom:"10px", fontSize:"9pt"}}>
          <div><strong>เลขที่งาน:</strong> {repair.jobNumber}</div>
          <div><strong>วันที่:</strong> {new Date(repair.createdAt).toLocaleDateString('th-TH', {day:'2-digit', month:'2-digit', year:'numeric'})}</div>
          <div><strong>สถานะ:</strong> {STATUS_MAP[repair.status]?.label || repair.status}</div>
        </div>

        {/* Two column info */}
        <div style={{display:"grid", gridTemplateColumns:"1fr 1fr", gap:"12px", marginBottom:"10px", fontSize:"9.5pt"}}>
          <div style={{border:"1px solid #ccc", borderRadius:"4px", padding:"8px"}}>
            <div style={{fontWeight:"bold", borderBottom:"1px solid #eee", paddingBottom:"4px", marginBottom:"6px", fontSize:"9pt"}}>ข้อมูลลูกค้า</div>
            <div><strong>ชื่อ:</strong> {repair.customerName}</div>
            <div><strong>โทร:</strong> {repair.customerPhone || "-"}</div>
          </div>
          <div style={{border:"1px solid #ccc", borderRadius:"4px", padding:"8px"}}>
            <div style={{fontWeight:"bold", borderBottom:"1px solid #eee", paddingBottom:"4px", marginBottom:"6px", fontSize:"9pt"}}>ข้อมูลอุปกรณ์</div>
            <div><strong>รุ่น:</strong> {repair.phoneModel}</div>
            <div><strong>IMEI:</strong> {repair.imei || "-"}</div>
          </div>
        </div>

        {/* Symptoms & Parts */}
        <div style={{border:"1px solid #ccc", borderRadius:"4px", padding:"8px", marginBottom:"10px", fontSize:"9.5pt"}}>
          <div style={{fontWeight:"bold", borderBottom:"1px solid #eee", paddingBottom:"4px", marginBottom:"6px", fontSize:"9pt"}}>อาการเสียที่แจ้ง</div>
          <div style={{whiteSpace:"pre-wrap", minHeight:"28px"}}>{repair.symptoms}</div>
        </div>

        {(repair.parts || repair.repairDetail) && (
          <div style={{display:"grid", gridTemplateColumns:"1fr 1fr", gap:"12px", marginBottom:"10px", fontSize:"9.5pt"}}>
            {repair.parts && (
              <div style={{border:"1px solid #ccc", borderRadius:"4px", padding:"8px"}}>
                <div style={{fontWeight:"bold", borderBottom:"1px solid #eee", paddingBottom:"4px", marginBottom:"6px", fontSize:"9pt"}}>อะไหล่ที่ใช้</div>
                <div style={{whiteSpace:"pre-wrap"}}>{repair.parts}</div>
              </div>
            )}
            {repair.repairDetail && (
              <div style={{border:"1px solid #ccc", borderRadius:"4px", padding:"8px"}}>
                <div style={{fontWeight:"bold", borderBottom:"1px solid #eee", paddingBottom:"4px", marginBottom:"6px", fontSize:"9pt"}}>รายละเอียดการซ่อม</div>
                <div style={{whiteSpace:"pre-wrap"}}>{repair.repairDetail}</div>
              </div>
            )}
          </div>
        )}

        {/* Price Summary */}
        <div style={{border:"2px solid #000", borderRadius:"4px", padding:"10px", marginBottom:"16px", fontSize:"10pt"}}>
          <div style={{display:"flex", justifyContent:"space-between", marginBottom:"4px"}}>
            <span>ราคาซ่อม</span>
            {repair.price === null || repair.price === undefined
              ? <span style={{color:"#b45309", fontWeight:"bold"}}>รอแจ้งราคา</span>
              : <strong>฿{repair.price?.toLocaleString()}</strong>
            }
          </div>
          <div style={{borderTop:"1px dashed #999", paddingTop:"6px", marginTop:"4px", fontSize:"9pt", color:"#555"}}>
            <em>ราคานี้รวม VAT แล้ว / ไม่รวมอะไหล่เพิ่มเติมที่ยังไม่ได้ระบุ</em>
          </div>
        </div>

        {/* Signatures */}
        <div style={{display:"flex", justifyContent:"space-around", marginTop:"20px", fontSize:"9pt"}}>
          <div style={{textAlign:"center", width:"160px"}}>
            <div style={{borderBottom:"1px solid #000", marginBottom:"4px", height:"28px"}}></div>
            <div>ผู้ส่งซ่อม (ลูกค้า)</div>
          </div>
          <div style={{textAlign:"center", width:"160px"}}>
            <div style={{borderBottom:"1px solid #000", marginBottom:"4px", height:"28px"}}></div>
            <div>ผู้รับซ่อม (ช่าง)</div>
          </div>
        </div>

        <div style={{textAlign:"center", marginTop:"14px", fontSize:"8.5pt", color:"#666", borderTop:"1px solid #ccc", paddingTop:"8px"}}>
          ขอบคุณที่ใช้บริการ ศูนย์ซ่อมมือถือรัตภูมิ By ฟู่เฮงโมบาย
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        {/* Main Content */}
        <div className="md:col-span-2 space-y-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between py-4">
              <CardTitle className="text-lg flex items-center gap-2"><User className="h-5 w-5 text-muted-foreground" /> ข้อมูลลูกค้าและอุปกรณ์</CardTitle>
              {!isEditing && (
                <span className={`no-print px-3 py-1 rounded-full text-xs font-medium border ${statusConfig.color}`}>
                  {statusConfig.label}
                </span>
              )}
            </CardHeader>
            <CardContent className="grid gap-4 sm:grid-cols-2">
              {isEditing ? (
                <>
                  <div className="space-y-1">
                    <label className="text-sm font-medium">ชื่อลูกค้า</label>
                    <Input value={formData.customerName} onChange={e => setFormData({...formData, customerName: e.target.value})} />
                  </div>
                  <div className="space-y-1">
                    <label className="text-sm font-medium">เบอร์โทร</label>
                    <Input value={formData.customerPhone} onChange={e => setFormData({...formData, customerPhone: e.target.value})} />
                  </div>
                  <div className="space-y-1">
                    <label className="text-sm font-medium">รุ่นมือถือ</label>
                    <Input value={formData.phoneModel} onChange={e => setFormData({...formData, phoneModel: e.target.value})} />
                  </div>
                  <div className="space-y-1">
                    <label className="text-sm font-medium">IMEI</label>
                    <Input value={formData.imei} onChange={e => setFormData({...formData, imei: e.target.value})} />
                  </div>
                </>
              ) : (
                <>
                  <div>
                    <p className="text-sm text-muted-foreground">ชื่อลูกค้า</p>
                    <p className="font-medium text-lg">{repair.customerName}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">เบอร์โทร</p>
                    <p className="font-medium">{repair.customerPhone || "-"}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">รุ่นมือถือ</p>
                    <p className="font-medium">{repair.phoneModel}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">IMEI</p>
                    <p className="font-medium">{repair.imei || "-"}</p>
                  </div>
                </>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="py-4">
              <CardTitle className="text-lg flex items-center gap-2"><PenTool className="h-5 w-5 text-muted-foreground" /> ข้อมูลการซ่อม</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {isEditing ? (
                <>
                  <div className="space-y-1">
                    <label className="text-sm font-medium">อาการเสีย</label>
                    <Textarea value={formData.symptoms} onChange={e => setFormData({...formData, symptoms: e.target.value})} />
                  </div>
                  <div className="space-y-1">
                    <label className="text-sm font-medium">อะไหล่ที่ใช้</label>
                    <Textarea value={formData.parts} onChange={e => setFormData({...formData, parts: e.target.value})} />
                  </div>
                  <div className="space-y-1">
                    <label className="text-sm font-medium">รายละเอียดการซ่อม</label>
                    <Textarea value={formData.repairDetail} onChange={e => setFormData({...formData, repairDetail: e.target.value})} />
                  </div>
                </>
              ) : (
                <>
                  <div>
                    <p className="text-sm text-muted-foreground font-medium mb-1">อาการเสียที่แจ้ง</p>
                    <div className="p-3 bg-muted/30 rounded-md whitespace-pre-wrap">{repair.symptoms}</div>
                  </div>
                  {(repair.parts || repair.repairDetail) && (
                    <div className="grid gap-4 sm:grid-cols-2 pt-2 border-t">
                      {repair.parts && (
                        <div>
                          <p className="text-sm text-muted-foreground font-medium mb-1">อะไหล่ที่ใช้</p>
                          <p className="whitespace-pre-wrap">{repair.parts}</p>
                        </div>
                      )}
                      {repair.repairDetail && (
                        <div>
                          <p className="text-sm text-muted-foreground font-medium mb-1">รายละเอียดการซ่อม</p>
                          <p className="whitespace-pre-wrap">{repair.repairDetail}</p>
                        </div>
                      )}
                    </div>
                  )}
                </>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          <Card className="no-print">
            <CardHeader className="py-4 bg-muted/30">
              <CardTitle className="text-base flex items-center gap-2">สถานะงาน</CardTitle>
            </CardHeader>
            <CardContent className="pt-4 space-y-4">
              {isEditing ? (
                <div className="space-y-1">
                  <label className="text-sm font-medium">สถานะ</label>
                  <Select value={formData.status} onValueChange={val => setFormData({...formData, status: val})}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {Object.entries(STATUS_MAP).map(([key, config]) => (
                        <SelectItem key={key} value={key}>{config.label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              ) : (
                <div className="space-y-3">
                  <div className="flex justify-between items-center text-sm">
                    <span className="text-muted-foreground">รับเครื่องเมื่อ</span>
                    <span>{new Date(repair.createdAt).toLocaleDateString('th-TH')}</span>
                  </div>
                  {repair.updatedAt && (
                    <div className="flex justify-between items-center text-sm">
                      <span className="text-muted-foreground">อัปเดตล่าสุด</span>
                      <span>{new Date(repair.updatedAt).toLocaleDateString('th-TH')}</span>
                    </div>
                  )}
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="py-4 bg-primary/10">
              <CardTitle className="text-base flex items-center gap-2"><CreditCard className="h-4 w-4" /> ค่าใช้จ่าย</CardTitle>
            </CardHeader>
            <CardContent className="pt-4 space-y-4">
              {isEditing ? (
                <div className="space-y-4">
                  <div className="space-y-1">
                    <label className="text-sm font-medium text-muted-foreground">ทุน (บาท)</label>
                    <Input type="number" value={formData.cost} onChange={e => setFormData({...formData, cost: e.target.value})} />
                  </div>
                  <div className="space-y-1">
                    <div className="flex items-center justify-between mb-1">
                      <label className="text-sm font-medium">ราคาลูกค้า (บาท)</label>
                      <label className="flex items-center gap-1.5 cursor-pointer text-sm text-muted-foreground select-none">
                        <Checkbox checked={priceUnknown} onCheckedChange={(v) => setPriceUnknown(!!v)} />
                        รอแจ้งราคา
                      </label>
                    </div>
                    <Input
                      type="number"
                      value={priceUnknown ? "" : formData.price}
                      onChange={e => setFormData({...formData, price: e.target.value})}
                      disabled={priceUnknown}
                      placeholder={priceUnknown ? "รอแจ้งราคา" : "0"}
                      className={priceUnknown ? "bg-muted text-muted-foreground italic" : ""}
                    />
                  </div>
                </div>
              ) : (
                <>
                  <div className="flex justify-between items-center no-print">
                    <span className="text-muted-foreground">ทุน</span>
                    <span>฿{repair.cost?.toLocaleString() || 0}</span>
                  </div>
                  <div className="flex justify-between items-center font-bold text-lg">
                    <span>ราคาสุทธิ</span>
                    {repair.price === null || repair.price === undefined ? (
                      <span className="text-amber-600 text-base font-semibold bg-amber-50 border border-amber-200 rounded px-2 py-0.5">รอแจ้งราคา</span>
                    ) : (
                      <span className="text-primary">฿{repair.price?.toLocaleString()}</span>
                    )}
                  </div>
                  {repair.price !== null && repair.price !== undefined && (
                    <div className="flex justify-between items-center border-t pt-2 mt-2 no-print text-sm">
                      <span className="text-muted-foreground">กำไรคาดการณ์</span>
                      <span className="text-green-600 font-medium">฿{repair.profit?.toLocaleString() || 0}</span>
                    </div>
                  )}
                </>
              )}
            </CardContent>
          </Card>

          <Card className="no-print">
            <CardHeader className="py-4">
              <CardTitle className="text-base">ข้อมูลเพิ่มเติม (สำหรับช่าง)</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {isEditing ? (
                <>
                  <div className="space-y-1">
                    <label className="text-sm font-medium">ประเภทรหัสผ่าน</label>
                    <Select value={formData.lockType} onValueChange={val => setFormData({...formData, lockType: val, lockCode: ""})}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {LOCK_TYPES.map(type => (
                          <SelectItem key={type.value} value={type.value}>{type.label}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  
                  {formData.lockType !== "none" && (
                    <div className="space-y-1">
                      <label className="text-sm font-medium">รหัสผ่าน</label>
                      <div className="scale-75 origin-top-left">
                        {formData.lockType === "pattern" ? (
                          <PatternLock value={formData.lockCode || ""} onChange={val => setFormData({...formData, lockCode: val})} />
                        ) : (
                          <PinPad value={formData.lockCode || ""} onChange={val => setFormData({...formData, lockCode: val})} />
                        )}
                      </div>
                    </div>
                  )}

                  <div className="space-y-1 mt-4">
                    <label className="text-sm font-medium">หมายเหตุภายใน</label>
                    <Textarea value={formData.technicianNote} onChange={e => setFormData({...formData, technicianNote: e.target.value})} placeholder="บันทึกช่วยจำสำหรับช่าง ไม่แสดงในใบเสร็จ" />
                  </div>
                </>
              ) : (
                <>
                  <div className="p-3 bg-amber-50 dark:bg-amber-950/30 rounded-md border border-amber-200 dark:border-amber-900/50">
                    <div className="text-xs font-medium text-amber-800 dark:text-amber-500 mb-1">รหัสหน้าจอ</div>
                    {repair.lockType === "none" || !repair.lockType ? (
                      <span className="text-sm text-muted-foreground">ไม่มีรหัสผ่าน</span>
                    ) : (
                      <div className="font-mono bg-background px-2 py-1 rounded inline-block text-sm border">
                        {repair.lockType === 'pattern' ? `Pattern: ${repair.lockCode}` : `PIN: ${repair.lockCode}`}
                      </div>
                    )}
                  </div>
                  {repair.technicianNote && (
                    <div>
                      <div className="text-xs font-medium text-muted-foreground mb-1">บันทึกภายใน</div>
                      <p className="text-sm p-2 bg-muted rounded-md whitespace-pre-wrap">{repair.technicianNote}</p>
                    </div>
                  )}
                </>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
      
    </div>
  );
}
