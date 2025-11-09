"use client";
import React from "react";
import { useRouter } from "next/navigation";
import { Card, CardHeader, CardTitle, CardContent } from "../ui/card";
import Link from "next/link"

function Tasks() {
  return (
    <Link href="/tasks">
      <Card className="cursor-pointer hover:bg-gray-50 transition">
        <CardHeader>
          <CardTitle>
            <h1 className="text-2xl font-semibold">My Tasks</h1>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ul className="pl-8 mb-5 space-y-4">
            <li><h4>Purchase order details</h4></li>
            <li><h4>Legal agreement</h4></li>
            <li><h4>Supplier onboarding questionnaire</h4></li>
            <li><h4>Required documents</h4></li>
          </ul>
        </CardContent>
      </Card>
    </Link>
  );
}

export default Tasks;