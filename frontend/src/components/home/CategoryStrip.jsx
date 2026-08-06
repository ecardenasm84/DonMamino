import { Cake, CalendarDays, Cookie, CupSoda, Gift, IceCreamBowl } from "lucide-react";

const categories = [
  { title: "Pasteles", text: "Para toda ocasión", icon: Cake },
  { title: "Cupcakes", text: "Pequeños detalles", icon: CupSoda },
  { title: "Postres", text: "Dulces momentos", icon: IceCreamBowl },
  { title: "Galletas", text: "Artesanales", icon: Cookie },
  { title: "Desayunos", text: "Sorprende a alguien", icon: Gift },
  { title: "Por fechas", text: "Cumpleaños y más", icon: CalendarDays },
];

function CategoryStrip() {
  return (
    <section className="border-b border-[#eadcc9] bg-cremaClaro py-5 sm:py-7 lg:py-8">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="flex gap-4 overflow-x-auto pb-2 lg:grid lg:grid-cols-6 lg:gap-0 lg:overflow-visible lg:pb-0">
          {categories.map((cat, index) => {
            const Icon = cat.icon;

            return (
              <div
                key={cat.title}
                className={`flex min-w-[185px] items-center justify-center gap-3 rounded-xl bg-white/40 px-3 py-3 sm:min-w-[210px] lg:min-w-0 lg:rounded-none lg:bg-transparent lg:px-2 ${
                  index !== categories.length - 1
                    ? "lg:border-r lg:border-[#dbc8aa]"
                    : ""
                }`}
              >
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#f2e6d2] text-verde sm:h-14 sm:w-14 lg:h-16 lg:w-16">
                  <Icon size={28} strokeWidth={1.5} />
                </div>

                <div>
                  <h3 className="text-sm font-bold text-verde">{cat.title}</h3>
                  <p className="text-xs text-gray-600">{cat.text}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export default CategoryStrip;
