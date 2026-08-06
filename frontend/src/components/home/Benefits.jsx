import { CalendarDays, Medal, ShieldCheck, Truck } from "lucide-react";

const benefits = [
  { title: "Delivery rapido", text: "Llevamos tu pedido hasta la puerta de tu casa.", icon: Truck },
  { title: "Pagos seguros", text: "Compra con confianza con metodos 100% seguros.", icon: ShieldCheck },
  { title: "Pedidos programados", text: "Programa tu pedido para la fecha que necesites.", icon: CalendarDays },
  { title: "Calidad garantizada", text: "Ingredientes frescos y de la mejor calidad.", icon: Medal },
];

function Benefits() {
  return (
    <section className="bg-verde py-7 text-white">
      <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
        {benefits.map((item) => {
          const Icon = item.icon;
          return (
            <div key={item.title} className="flex items-center gap-5">
              <Icon size={52} className="text-dorado" strokeWidth={1.8} />
              <div>
                <h3 className="font-titulo text-xl font-bold">{item.title}</h3>
                <p className="text-sm text-white/85 leading-relaxed">{item.text}</p>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

export default Benefits;
