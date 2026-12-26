import { DemoNotice } from "@/components/DemoNotice";
import { OrderForm } from "@/components/OrderForm";

export default function Home() {
  return (
    <main className="min-h-screen bg-bg text-text has-[#order-form]:pb-40">
      <DemoNotice />
      <div className="px-4 md:px-6">
        <div className="mx-auto w-full max-w-[560px]">
          <header className="pt-8 pb-6">
            <h1 className="text-[28px] leading-[34px] font-bold text-text">
              Dapur Contoh
            </h1>
            <p className="mt-1 text-base leading-6 text-muted">
              Katering untuk acara kecil.
            </p>
            <p className="mt-3 text-sm leading-5 text-muted">
              Min. 10 porsi <span aria-hidden="true">·</span> Pesan paling
              lambat H-2
            </p>
          </header>

          <OrderForm />

          <footer className="mt-12 border-t border-line py-6 text-sm leading-5 text-muted">
            Proyek mandiri oleh Raissan Studio
          </footer>
        </div>
      </div>
    </main>
  );
}
