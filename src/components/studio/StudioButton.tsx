import { useRef, type ReactNode } from "react";
import { ArrowUpRight } from "lucide-react";
import { Button } from "@/components/ui/button";

export function StudioButton({ children, onClick, outline = false, className = "" }: { children: ReactNode; onClick?: () => void; outline?: boolean; className?: string }) {
  const ref = useRef<HTMLButtonElement>(null);
  return <Button ref={ref} variant={outline ? "studioOutline" : "studio"} className={className} onClick={onClick}
    onPointerMove={(event) => {
      if (event.pointerType !== "mouse" || window.matchMedia("(prefers-reduced-motion: reduce)").matches || !ref.current) return;
      const rect = ref.current.getBoundingClientRect();
      ref.current.style.transform = `translate(${(event.clientX - rect.left - rect.width / 2) * 0.12}px, ${(event.clientY - rect.top - rect.height / 2) * 0.18}px)`;
    }} onPointerLeave={() => { if (ref.current) ref.current.style.transform = "translate(0,0)"; }}>
    {children}<ArrowUpRight size={17} />
  </Button>;
}