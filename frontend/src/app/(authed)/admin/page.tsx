import { Card, CardContent, CardHeader } from "@/components/ui/card";
import React from "react";

const AdminPage = () => {
  return (
    <main className="p-4 mt-12">
      <h1 className="text-xl font-bold">User Management</h1>
      <Card>
        <CardHeader className="text-xl">User Management</CardHeader>
        <CardContent>
          <p>Admin-specific content goes here</p>
        </CardContent>
      </Card>
    </main>
  );
};

export default AdminPage;
