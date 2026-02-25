import Link from "next/link";

export default function CheckoutSuccessPage() {
  return (
    <div className="mx-auto max-w-xl rounded-xl border bg-white p-6 text-center">
      <h1 className="text-3xl font-bold text-emerald-600">Оплата прошла успешно</h1>
      <p className="mt-3">Спасибо за заказ! Статус обновится после webhook Stripe.</p>
      <Link href="/account" className="mt-4 inline-block rounded bg-indigo-600 px-4 py-2 text-white">
        Мои заказы
      </Link>
    </div>
  );
}
