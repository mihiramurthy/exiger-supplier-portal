import Link from "next/link";
import React from "react";
import { buttonVariants } from "../ui/button";

interface PurchaseOrder {
  order: string;
  status: "Not started" | "In Progress" | "Completed" | "Delayed";
}

const mockOrders: PurchaseOrder[] = [
  { order: "Part F95-OT65", status: "Not started" },
  { order: "Part AD1-2-12", status: "In Progress" },
];

const getStatusClasses = (status: PurchaseOrder["status"]) => {
  switch (status) {
    case "Not started":
      return "bg-gray-100 text-gray-600";
    case "In Progress":
      return "bg-amber-100 text-amber-600";
    case "Completed":
      return "bg-green-100 text-green-600";
    case "Delayed":
      return "bg-red-100 text-red-600";
    default:
      return "bg-gray-100 text-gray-600";
  }
};

const PurchaseOrdersCard: React.FC = () => {
  return (
    <div className="w-full flex-1 flex flex-col min-h-[200px] shadow-md rounded-xl border bg-card px-6 py-5">
      {/* Header */}
      <div className="flex items-center justify-between mb-3">
        <h2 className="text-lg font-semibold text-foreground">Purchase Orders</h2>

        <Link href="/orders" className={buttonVariants({ variant: "link" })}>
          View All
        </Link>
      </div>

      {/* Table Header */}
      <div className="flex justify-between text-xs font-medium text-gray-500 border-b pr-7">
        <span className="w-[60%]">Order</span>
        <span className="w-[40%] text-right">Status</span>
      </div>

      {/* Order List */}
      <div className="flex flex-col gap-2 py-3">
        {mockOrders.map((order, idx) => (
          <div key={idx} className="flex justify-between items-center text-[15px] py-1">
            <span className="w-[60%] text-blue-600 font-medium hover:text-blue-700 cursor-pointer">
              {order.order}
            </span>
            <span className="w-[40%] flex justify-end">
              <span
                className={`py-1 px-3 rounded-full text-xs font-semibold ${getStatusClasses(order.status)}`}
              >
                {order.status}
              </span>
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};

export default PurchaseOrdersCard;
