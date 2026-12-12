"use client";

import { useEffect, useState } from "react";
import {
  CircleDollarSign,
  Plus,
  Trash2,
  UtensilsCrossed,
  X,
} from "lucide-react";

const menuItems = [
  { id: "chicken-biryani", name: "Chicken Biryani", price: 950 },
  { id: "beef-burger", name: "Beef Burger", price: 850 },
  { id: "zinger-burger", name: "Zinger Burger", price: 750 },
  { id: "chicken-karahi", name: "Chicken Karahi", price: 1800 },
  { id: "french-fries", name: "French Fries", price: 350 },
  { id: "chicken-tikka", name: "Chicken Tikka", price: 650 },
];

const inputClassName =
  "mt-2 h-11 w-full rounded-xl border border-[#e8e8e3] bg-white px-3.5 text-sm text-[#171717] outline-none transition placeholder:text-gray-400 focus:border-[#d5a72f] focus:ring-2 focus:ring-[#f4c542]/20";

const formatCurrency = (amount) =>
  `Rs. ${Number(amount).toLocaleString("en-PK")}`;

function createEmptyItem() {
  return { menuItemId: "", quantity: 1 };
}

export default function CreateOrderDialog({
  onClose,
  onCreate,
  error,
}) {
  const [customerName, setCustomerName] = useState("");
  const [phone, setPhone] = useState("");
  const [orderType, setOrderType] = useState("Dine In");
  const [paymentStatus, setPaymentStatus] = useState("Paid");
  const [lineItems, setLineItems] = useState([createEmptyItem()]);

  useEffect(() => {
    function handleKeyDown(event) {
      if (event.key === "Escape") onClose();
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  const total = lineItems.reduce((sum, lineItem) => {
    const menuItem = menuItems.find((item) => item.id === lineItem.menuItemId);
    return sum + (menuItem?.price ?? 0) * (Number(lineItem.quantity) || 0);
  }, 0);

  function updateLineItem(index, updates) {
    setLineItems((currentItems) =>
      currentItems.map((lineItem, itemIndex) =>
        itemIndex === index ? { ...lineItem, ...updates } : lineItem
      )
    );
  }

  function handleSubmit(event) {
    event.preventDefault();

    const items = lineItems.map((lineItem) => {
      const menuItem = menuItems.find((item) => item.id === lineItem.menuItemId);
      return {
        name: menuItem.name,
        price: menuItem.price,
        quantity: Number(lineItem.quantity),
      };
    });

    const saved = onCreate({
      customerName: customerName.trim(),
      phone: phone.trim(),
      orderType,
      paymentStatus,
      items,
      total,
    });

    if (saved) onClose();
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#171717]/45 p-3 backdrop-blur-[2px] sm:p-6"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section
        aria-labelledby="create-order-title"
        aria-modal="true"
        className="flex max-h-[calc(100dvh-1.5rem)] w-full max-w-2xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl sm:max-h-[calc(100dvh-3rem)]"
        role="dialog"
      >
        <div className="flex items-start justify-between border-b border-[#eeeeea] px-5 py-5 sm:px-7">
          <div className="flex gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#fff5d6] text-[#9a7415]">
              <UtensilsCrossed size={20} />
            </div>
            <div>
              <h2
                className="text-lg font-extrabold tracking-tight"
                id="create-order-title"
              >
                Create New Order
              </h2>
              <p className="mt-1 text-xs text-gray-500">
                Add customer details and choose order items.
              </p>
            </div>
          </div>
          <button
            aria-label="Close create order dialog"
            className="rounded-lg p-2 text-gray-400 transition hover:bg-gray-100 hover:text-gray-700"
            onClick={onClose}
            type="button"
          >
            <X size={18} />
          </button>
        </div>

        <form className="flex min-h-0 flex-1 flex-col" onSubmit={handleSubmit}>
          <div className="min-h-0 flex-1 space-y-6 overflow-y-auto px-5 py-5 sm:px-7 sm:py-6">
            <section>
              <h3 className="text-sm font-bold">Customer information</h3>
              <div className="mt-1 grid gap-4 sm:grid-cols-2">
                <label className="text-xs font-semibold text-gray-600">
                  Customer name
                  <input
                    autoComplete="name"
                    className={inputClassName}
                    onChange={(event) => setCustomerName(event.target.value)}
                    placeholder="e.g. Ahmed Khan"
                    required
                    value={customerName}
                  />
                </label>
                <label className="text-xs font-semibold text-gray-600">
                  Phone number
                  <input
                    autoComplete="tel"
                    className={inputClassName}
                    onChange={(event) => setPhone(event.target.value)}
                    placeholder="e.g. 0300 1234567"
                    required
                    type="tel"
                    value={phone}
                  />
                </label>
              </div>
            </section>

            <section>
              <div className="flex items-center justify-between gap-3">
                <div>
                  <h3 className="text-sm font-bold">Food items</h3>
                  <p className="mt-1 text-xs text-gray-500">
                    Choose menu items and quantities.
                  </p>
                </div>
                <button
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-[#eadcae] px-3 py-2 text-xs font-bold text-[#8b6810] transition hover:bg-[#fffaf0]"
                  onClick={() =>
                    setLineItems((currentItems) => [
                      ...currentItems,
                      createEmptyItem(),
                    ])
                  }
                  type="button"
                >
                  <Plus size={14} />
                  Add item
                </button>
              </div>

              <div className="mt-4 space-y-3">
                {lineItems.map((lineItem, index) => {
                  const selectedItem = menuItems.find(
                    (item) => item.id === lineItem.menuItemId
                  );

                  return (
                    <div
                      className="grid grid-cols-[minmax(0,1fr)_84px_36px] items-end gap-2 rounded-xl border border-[#eeeeea] bg-[#fcfcfa] p-3 sm:grid-cols-[minmax(0,1fr)_110px_100px_36px] sm:gap-3"
                      key={index}
                    >
                      <label className="min-w-0 text-xs font-semibold text-gray-600">
                        {index === 0 ? "Menu item" : `Item ${index + 1}`}
                        <select
                          className={inputClassName}
                          onChange={(event) =>
                            updateLineItem(index, {
                              menuItemId: event.target.value,
                            })
                          }
                          required
                          value={lineItem.menuItemId}
                        >
                          <option disabled value="">
                            Select an item
                          </option>
                          {menuItems.map((item) => (
                            <option key={item.id} value={item.id}>
                              {item.name} — {formatCurrency(item.price)}
                            </option>
                          ))}
                        </select>
                      </label>

                      <div className="text-xs font-semibold text-gray-600">
                        <span className="hidden sm:inline">Unit price</span>
                        <span className="sm:hidden">Price</span>
                        <p className="mt-2 flex h-11 items-center whitespace-nowrap text-sm font-bold text-[#171717]">
                          {selectedItem
                            ? formatCurrency(selectedItem.price)
                            : "—"}
                        </p>
                      </div>

                      <label className="text-xs font-semibold text-gray-600">
                        Qty
                        <input
                          className={`${inputClassName} px-2 text-center`}
                          min="1"
                          onChange={(event) =>
                            updateLineItem(index, {
                              quantity: event.target.value,
                            })
                          }
                          required
                          type="number"
                          value={lineItem.quantity}
                        />
                      </label>

                      <button
                        aria-label={`Remove item ${index + 1}`}
                        className="mb-1 flex h-9 w-9 items-center justify-center rounded-lg text-gray-400 transition hover:bg-red-50 hover:text-red-600 disabled:cursor-not-allowed disabled:opacity-40"
                        disabled={lineItems.length === 1}
                        onClick={() =>
                          setLineItems((currentItems) =>
                            currentItems.filter(
                              (_, itemIndex) => itemIndex !== index
                            )
                          )
                        }
                        type="button"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  );
                })}
              </div>
            </section>

            <div className="grid gap-5 sm:grid-cols-2">
              <fieldset>
                <legend className="text-xs font-semibold text-gray-600">
                  Order type
                </legend>
                <div className="mt-2 grid grid-cols-3 gap-2">
                  {["Dine In", "Takeaway", "Delivery"].map((type) => (
                    <label className="cursor-pointer" key={type}>
                      <input
                        checked={orderType === type}
                        className="peer sr-only"
                        name="orderType"
                        onChange={() => setOrderType(type)}
                        type="radio"
                        value={type}
                      />
                      <span className="flex min-h-10 items-center justify-center rounded-lg border border-[#e8e8e3] px-2 text-center text-[11px] font-semibold text-gray-600 transition peer-checked:border-[#d5a72f] peer-checked:bg-[#fff8e4] peer-checked:text-[#72540d] peer-focus-visible:ring-2 peer-focus-visible:ring-[#f4c542]/40 sm:text-xs">
                        {type}
                      </span>
                    </label>
                  ))}
                </div>
              </fieldset>

              <fieldset>
                <legend className="text-xs font-semibold text-gray-600">
                  Payment status
                </legend>
                <div className="mt-2 grid grid-cols-2 gap-2">
                  {["Paid", "Pending"].map((status) => (
                    <label className="cursor-pointer" key={status}>
                      <input
                        checked={paymentStatus === status}
                        className="peer sr-only"
                        name="paymentStatus"
                        onChange={() => setPaymentStatus(status)}
                        type="radio"
                        value={status}
                      />
                      <span className="flex min-h-10 items-center justify-center gap-2 rounded-lg border border-[#e8e8e3] text-xs font-semibold text-gray-600 transition peer-checked:border-[#d5a72f] peer-checked:bg-[#fff8e4] peer-checked:text-[#72540d] peer-focus-visible:ring-2 peer-focus-visible:ring-[#f4c542]/40">
                        <span
                          className={`h-1.5 w-1.5 rounded-full ${
                            status === "Paid" ? "bg-green-500" : "bg-amber-500"
                          }`}
                        />
                        {status}
                      </span>
                    </label>
                  ))}
                </div>
              </fieldset>
            </div>

            <div className="flex items-center justify-between rounded-xl bg-[#fff8e4] px-4 py-3.5">
              <div className="flex items-center gap-2 text-sm font-semibold text-gray-700">
                <CircleDollarSign className="text-[#9a7415]" size={18} />
                Order total
              </div>
              <p className="text-lg font-extrabold tracking-tight">
                {formatCurrency(total)}
              </p>
            </div>

            {error && (
              <p
                className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-700"
                role="alert"
              >
                {error}
              </p>
            )}
          </div>

          <div className="flex flex-col-reverse gap-2 border-t border-[#eeeeea] bg-white px-5 py-4 sm:flex-row sm:justify-end sm:px-7">
            <button
              className="h-11 rounded-xl border border-[#e8e8e3] px-5 text-sm font-semibold text-gray-600 transition hover:bg-gray-50"
              onClick={onClose}
              type="button"
            >
              Cancel
            </button>
            <button
              className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-[#f4c542] px-5 text-sm font-bold text-[#171717] shadow-sm transition hover:bg-[#e8bb43] disabled:cursor-not-allowed disabled:opacity-50"
              disabled={total <= 0}
              type="submit"
            >
              <Plus size={16} />
              Create Order
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
