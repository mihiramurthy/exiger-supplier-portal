import React from "react";
import { Link } from "react-router-dom";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import {
  Table,
  TableHeader,
  TableRow,
  TableHead,
  TableBody,
  TableCell,
} from "@/components/ui/table";
import { buttonVariants } from "../ui/button";

interface PurchaseOrder {
  order: string;
  status: "Not Started" | "In-Progress" | "Completed" | "Delayed";
}

const mockOrders: PurchaseOrder[] = [
  { order: "Part F95-OT65", status: "Not Started" },
  { order: "Part AD1-2-12", status: "In-Progress" },
  { order: "Part ZX3-4-56", status: "In-Progress" },
  { order: "Part QW7-8-90", status: "Completed" },
];

const getStatusClasses = (status: PurchaseOrder["status"]) => {
  switch (status) {
    case "Not Started":
      return "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-100";
    case "In-Progress":
      return "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-100";
    case "Completed":
      return "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-100";
    case "Delayed":
      return "bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-100";
    default:
      return "bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-100";
  }
};

const PurchaseOrdersCard: React.FC = () => {
  return (
    <Card className="flex-1 gap-2">
      <CardHeader>
        <CardTitle>
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-2xl font-semibold text-foreground">Purchase Orders</h2>

            <Link to="/orders" className={buttonVariants({ variant: "link" })}>
              View All
            </Link>
          </div>
        </CardTitle>
      </CardHeader>

      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="text-xs text-muted-foreground">Order</TableHead>
              <TableHead className="text-xs text-muted-foreground text-right pr-10">
                Status
              </TableHead>
            </TableRow>
          </TableHeader>

          <TableBody>
            {mockOrders.map((order, idx) => (
              <TableRow key={idx}>
                <TableCell>
                  <span className="text-blue-600 font-medium hover:text-blue-700 cursor-pointer">
                    {order.order}
                  </span>
                </TableCell>

                <TableCell className="text-right">
                  <span
                    className={`py-1 px-3 rounded-full text-xs font-semibold ${getStatusClasses(
                      order.status
                    )}`}
                  >
                    {order.status}
                  </span>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
};

export default PurchaseOrdersCard;
