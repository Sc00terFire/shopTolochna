import Link from "next/link";

export default function CheckoutCancelPage() {
  return (
    <div className="mx-auto max-w-xl rounded-xl border bg-white p-6 text-center">
      <h1 className="text-3xl font-bold text-rose-600">Оплата не завершена</h1>
      <p className="mt-3">Вы можете повторить оплату из корзины.</p>
      <Link href="/cart" className="mt-4 inline-block rounded bg-indigo-600 px-4 py-2 text-white">
        Вернуться в корзину
      </Link>
    </div>
  );
}
