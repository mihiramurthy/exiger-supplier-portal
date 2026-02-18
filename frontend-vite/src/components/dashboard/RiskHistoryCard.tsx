import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { getInsightScoreShape } from "@/app/(authed)/about/page";
import { Link } from "react-router-dom"
import { buttonVariants } from "../ui/button";

const RiskHistoryCard = () => {
  return (
    <Card className="flex-1 gap-2">
      <CardHeader>
        <CardTitle>
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-lg font-semibold text-foreground">Risk Analysis</h2>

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
              <TableCell className="text-xs text-muted-foreground">Dimensions</TableCell>
              <TableCell className="text-xs text-muted-foreground">Weight</TableCell>
              <TableCell className="text-xs text-muted-foreground">Risk Level</TableCell>
            </TableRow>
          </TableHeader>
          <TableBody>
            <TableRow>
              <TableCell>Financial Health</TableCell>
              <TableCell>10%</TableCell>
              <TableCell className="flex items-center gap-2">
                <div className="flex flex-col items-center flex-shrink-0">
                  <div
                    className={`w-3 h-3 flex items-center justify-center text-white font-bold text-2xl ${getInsightScoreShape("Low")}`}
                  ></div>
                </div>
                <p>2.9 · Low</p>
              </TableCell>
            </TableRow>
            <TableRow>
              <TableCell>Foreign Ownership, Control or Influence</TableCell>
              <TableCell>40%</TableCell>
              <TableCell className="flex items-center gap-2">
                <div className="flex flex-col items-center flex-shrink-0">
                  <div
                    className={`w-3 h-3 flex items-center justify-center text-white font-bold text-2xl ${getInsightScoreShape("High")}`}
                  ></div>
                </div>
                <p>8.9 · High</p>
              </TableCell>
            </TableRow>
            <TableRow>
              <TableCell>Operational</TableCell>
              <TableCell>25%</TableCell>
              <TableCell className="flex items-center gap-2">
                <div className="flex flex-col items-center flex-shrink-0">
                  <div
                    className={`w-3 h-3 flex items-center justify-center text-white font-bold text-2xl ${getInsightScoreShape("Medium")}`}
                  ></div>
                </div>
                <p>4.9 · Medium</p>
              </TableCell>
            </TableRow>
            <TableRow>
              <TableCell>Compliance</TableCell>
              <TableCell>25%</TableCell>
              <TableCell className="flex items-center gap-2">
                <div className="flex flex-col items-center flex-shrink-0">
                  <div
                    className={`w-3 h-3 flex items-center justify-center text-white font-bold text-2xl ${getInsightScoreShape("Low")}`}
                  ></div>
                </div>
                <p>1.6 · Low</p>
              </TableCell>
            </TableRow>
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
};

export default RiskHistoryCard;
