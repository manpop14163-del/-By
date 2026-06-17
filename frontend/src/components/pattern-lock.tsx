import { useState, useRef, useEffect } from "react";

interface PatternLockProps {
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
}

export function PatternLock({ value, onChange, disabled }: PatternLockProps) {
  const [pattern, setPattern] = useState<number[]>(value ? value.split("-").map(Number) : []);
  const [isDrawing, setIsDrawing] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setPattern(value ? value.split("-").map(Number) : []);
  }, [value]);

  const handleStart = (dot: number) => {
    if (disabled) return;
    setIsDrawing(true);
    setPattern([dot]);
  };

  const handleEnter = (dot: number) => {
    if (disabled || !isDrawing) return;
    if (!pattern.includes(dot)) {
      setPattern((prev) => [...prev, dot]);
    }
  };

  const handleEnd = () => {
    if (disabled) return;
    setIsDrawing(false);
    onChange(pattern.join("-"));
  };

  const handleReset = () => {
    if (disabled) return;
    setPattern([]);
    onChange("");
  };

  return (
    <div className="flex flex-col items-center gap-4">
      <div 
        ref={containerRef}
        className="relative grid grid-cols-3 gap-6 bg-muted p-8 rounded-xl w-64 h-64 select-none touch-none"
        onMouseLeave={handleEnd}
        onMouseUp={handleEnd}
        onTouchEnd={handleEnd}
      >
        {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((dot) => {
          const isSelected = pattern.includes(dot);
          const index = pattern.indexOf(dot);
          
          return (
            <div
              key={dot}
              className="relative flex items-center justify-center w-full h-full"
              onMouseDown={() => handleStart(dot)}
              onMouseEnter={() => handleEnter(dot)}
              onTouchStart={() => handleStart(dot)}
              onTouchMove={(e) => {
                if (!containerRef.current || disabled) return;
                const touch = e.touches[0];
                const element = document.elementFromPoint(touch.clientX, touch.clientY);
                if (element?.getAttribute("data-dot")) {
                  handleEnter(Number(element.getAttribute("data-dot")));
                }
              }}
              data-dot={dot}
            >
              <div 
                className={`w-4 h-4 rounded-full transition-all duration-200 pointer-events-none ${
                  isSelected ? "bg-primary scale-150" : "bg-muted-foreground/30"
                }`} 
              />
              {isSelected && (
                <div className="absolute -top-6 text-xs font-bold text-primary pointer-events-none">
                  {index + 1}
                </div>
              )}
            </div>
          );
        })}
      </div>
      <div className="flex justify-between w-64 px-2">
        <span className="text-sm text-muted-foreground">
          {pattern.length > 0 ? `รหัส: ${pattern.join("-")}` : "วาดรหัสผ่าน"}
        </span>
        <button 
          type="button"
          className="text-sm text-destructive hover:underline"
          onClick={handleReset}
          disabled={disabled}
        >
          ล้าง
        </button>
      </div>
    </div>
  );
}
