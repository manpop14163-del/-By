import { Button } from "@/components/ui/button";
import { Delete } from "lucide-react";

interface PinPadProps {
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
}

export function PinPad({ value, onChange, disabled }: PinPadProps) {
  const handlePress = (num: string) => {
    if (disabled) return;
    onChange((value || "") + num);
  };

  const handleBackspace = () => {
    if (disabled || !value) return;
    onChange(value.slice(0, -1));
  };

  const handleClear = () => {
    if (disabled) return;
    onChange("");
  };

  return (
    <div className="flex flex-col items-center gap-4 w-64 max-w-full mx-auto">
      <div className="w-full bg-muted rounded-md h-12 flex items-center justify-center text-xl font-bold tracking-widest border border-border">
        {value || <span className="text-muted-foreground/50 text-sm tracking-normal font-normal">ใส่รหัส PIN</span>}
      </div>
      
      <div className="grid grid-cols-3 gap-3 w-full">
        {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((num) => (
          <Button
            key={num}
            type="button"
            variant="outline"
            className="h-14 text-xl font-medium"
            onClick={() => handlePress(num.toString())}
            disabled={disabled}
          >
            {num}
          </Button>
        ))}
        <Button
          type="button"
          variant="outline"
          className="h-14 text-sm text-destructive"
          onClick={handleClear}
          disabled={disabled}
        >
          ล้าง
        </Button>
        <Button
          type="button"
          variant="outline"
          className="h-14 text-xl font-medium"
          onClick={() => handlePress("0")}
          disabled={disabled}
        >
          0
        </Button>
        <Button
          type="button"
          variant="outline"
          className="h-14"
          onClick={handleBackspace}
          disabled={disabled}
        >
          <Delete className="h-5 w-5" />
        </Button>
      </div>
    </div>
  );
}
