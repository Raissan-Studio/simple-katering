import { DemoNotice } from "@/components/DemoNotice";
import { OrderForm } from "@/components/OrderForm";

export default function Home() {
  return (
    <div className="min-h-screen bg-bg text-text has-[#order-form]:pb-40">
      <header>
        <DemoNotice />
        <div className="px-4 pt-8 pb-6 md:px-6">
          <div className="mx-auto w-full max-w-[560px]">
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
          </div>
        </div>
      </header>

      <main className="px-4 md:px-6">
        <div className="mx-auto w-full max-w-[560px]">
          <OrderForm />
        </div>
      </main>

      <footer className="mt-12 px-4 text-sm leading-5 text-muted md:px-6">
        <div className="mx-auto w-full max-w-[560px] border-t border-line py-6">
          Proyek mandiri oleh Raissan Studio
        </div>
      </footer>
    </div>
  );
}
