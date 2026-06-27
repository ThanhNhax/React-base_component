import React, { useState, useMemo, useEffect } from "react";
import { DataTable } from "@/components/ui/data-table";

// Demo data generator
const generateData = () => {
  return Array.from({ length: 50 }).map((_, i) => ({
    id: `USER-${1000 + i}`,
    name: `Test User ${i + 1}`,
    email: `user${i + 1}@example.com`,
    role: i % 3 === 0 ? "Admin" : "User",
    status: i % 5 === 0 ? "Inactive" : "Active",
  }));
};

export default function DemoUsersPage() {
  const [data, setData] = useState([]);

  useEffect(() => {
    // Simulate API fetch
    setTimeout(() => {
      setData(generateData());
    }, 500);
  }, []);

  const columns = useMemo(
    () => [
      {
        accessorKey: "id",
        header: "User ID",
      },
      {
        accessorKey: "name",
        header: "Name",
      },
      {
        accessorKey: "email",
        header: "Email",
      },
      {
        accessorKey: "role",
        header: "Role",
        cell: ({ row }) => (
          <span
            className={`px-2 py-1 rounded text-xs font-medium ${
              row.original.role === "Admin"
                ? "bg-purple-100 text-purple-700"
                : "bg-blue-100 text-blue-700"
            }`}
          >
            {row.original.role}
          </span>
        ),
      },
      {
        accessorKey: "status",
        header: "Status",
        cell: ({ row }) => (
          <span
            className={`px-2 py-1 rounded text-xs font-medium ${
              row.original.status === "Active"
                ? "bg-green-100 text-green-700"
                : "bg-red-100 text-red-700"
            }`}
          >
            {row.original.status}
          </span>
        ),
      },
    ],
    []
  );

  return (
    <div className="flex flex-col gap-4">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">User Management</h2>
          <p className="text-slate-500 text-sm">
            This is a demo page to show how TanStack Table replaces DevExtreme DataGrid.
          </p>
        </div>
      </div>
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
        <DataTable columns={columns} data={data} searchKey="name" />
      </div>
    </div>
  );
}
