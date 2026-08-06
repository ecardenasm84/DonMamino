import { Clock, HelpCircle, MapPin, User } from "lucide-react";

function TopBar() {
  return (
    <div className="bg-verde text-xs text-white sm:text-sm">
      <div className="mx-auto flex max-w-7xl flex-col gap-1 px-4 py-2 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 sm:gap-x-4">
          <span className="flex items-center gap-1">
            <MapPin size={14} /> Lima, Peru
          </span>

          <span className="hidden text-white/60 sm:inline">|</span>

          <span className="flex items-center gap-1">
            <Clock size={14} /> Lun - Dom: 8:00 am - 8:00 pm
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] sm:text-xs md:text-sm">
          <span className="flex items-center gap-1">
            <User size={13} /> Quiénes somos?
          </span>

          <span className="flex items-center gap-1">
            <HelpCircle size={13} /> Preguntas frecuentes
          </span>
        </div>
      </div>
    </div>
  );
}

export default TopBar;
