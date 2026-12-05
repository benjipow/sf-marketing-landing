import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogDescription,
} from "@/components/ui/dialog";
import { Loader2 } from "lucide-react";

// Salonwell Marketing booking calendar
const BOOKING_URL =
  "https://api.aiforbusiness.com/widget/bookings/salonwell-marketing";

export function BookingDialog({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const [loaded, setLoaded] = useState(false);

  return (
    <Dialog
      open={open}
      onOpenChange={(o) => {
        setOpen(o);
        if (!o) setLoaded(false);
      }}
    >
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="max-w-[900px] w-[95vw] max-h-[92vh] border-border bg-card text-card-foreground p-0 overflow-hidden flex flex-col">
        <DialogHeader className="px-6 pt-6 md:px-8 md:pt-8 pb-2">
          <DialogTitle className="text-3xl font-serif">
            Book a Strategy Call
          </DialogTitle>
          <DialogDescription className="text-base mt-2">
            Pick a date and time that works for you.
          </DialogDescription>
        </DialogHeader>

        <div className="relative flex-1 min-h-[600px] overflow-y-auto">
          {!loaded && (
            <div className="absolute inset-0 flex items-center justify-center">
              <Loader2 className="w-6 h-6 animate-spin text-primary" />
            </div>
          )}
          {open && (
            <iframe
              src={BOOKING_URL}
              title="Book a Strategy Call"
              onLoad={() => setLoaded(true)}
              className="w-full h-[75vh] min-h-[600px] border-0 bg-[#1F1F1F]"
              id="salonwell-marketing-booking"
            />
          )}
        </div>

        <div className="px-6 py-3 text-center text-xs text-muted-foreground border-t border-border/40">
          Calendar not loading?{" "}
          <a
            href={BOOKING_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="underline hover:text-primary"
          >
            Open it in a new tab
          </a>
        </div>
      </DialogContent>
    </Dialog>
  );
}
