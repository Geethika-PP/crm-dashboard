"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Customer } from "@/data/customers";
import CustomerFilters from "@/components/customer-filters";
import ThemeToggle from "@/components/theme-toggle";

import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import {
  getCustomers,
  addCustomer,
  updateCustomer,
  deleteCustomer,
  reorderCustomers,
} from "@/lib/customer-api";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

import {
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  GripVertical,
} from "lucide-react";

/* dnd-kit */
import {
  DndContext,
  closestCenter,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from "@dnd-kit/core";

import {
  SortableContext,
  verticalListSortingStrategy,
  useSortable,
  arrayMove,
} from "@dnd-kit/sortable";

import { CSS } from "@dnd-kit/utilities";

/* ------------------------------------------------ */
/* Sortable Customer Row                            */
/* ------------------------------------------------ */

function SortableCustomerRow({
  customer,
  onEdit,
  onDelete,
  onView,
}: {
  customer: Customer;
  onEdit: (customer: Customer) => void;
  onDelete: (id: number) => void;
  onView: (customer: Customer) => void;
}) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: customer.id,
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  return (
    <TableRow
      ref={setNodeRef}
      style={style}
      className={isDragging ? "bg-muted" : ""}
    >
      {/* Drag Handle + Customer */}
      <TableCell>
        <div className="flex items-center gap-2">
          <button
            type="button"
            {...attributes}
            {...listeners}
            className="cursor-grab touch-none rounded p-1 text-muted-foreground hover:bg-muted hover:text-foreground active:cursor-grabbing"
            title="Drag to reorder customer"
          >
            <GripVertical className="h-4 w-4" />
          </button>

          <div>
            <button
              type="button"
              onClick={() => onView(customer)}
              className="font-medium hover:underline"
            >
              {customer.name}
            </button>

            <p className="text-sm text-muted-foreground">
              {customer.email}
            </p>
          </div>
        </div>
      </TableCell>

      {/* Company */}
      <TableCell>{customer.company}</TableCell>

      {/* Phone */}
      <TableCell>{customer.phone}</TableCell>

      {/* Status */}
      <TableCell>
        <Badge
          variant={
            customer.status === "Active"
              ? "default"
              : customer.status === "Pending"
                ? "secondary"
                : "outline"
          }
        >
          {customer.status}
        </Badge>
      </TableCell>

      {/* Last Contacted */}
      <TableCell>{customer.lastContacted}</TableCell>

      {/* Actions */}
      <TableCell>
        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => onEdit(customer)}
          >
            Edit
          </Button>

          <Button
            variant="destructive"
            size="sm"
            onClick={() => onDelete(customer.id)}
          >
            Delete
          </Button>
        </div>
      </TableCell>
    </TableRow>
  );
}

/* ------------------------------------------------ */
/* Customers Page                                   */
/* ------------------------------------------------ */

export default function CustomersPage() {
  const [search, setSearch] = useState("");
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [statusFilter, setStatusFilter] = useState("All");
  const [notification, setNotification] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  // TanStack Query
  const queryClient = useQueryClient();

  const {
    data: customerList = [],
    isLoading,
    isError,
  } = useQuery({
    queryKey: ["customers"],
    queryFn: getCustomers,
  });

  const addMutation = useMutation({
    mutationFn: addCustomer,
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["customers"],
      });
      setNotification({
        type: "success",
        message: "Customer added successfully.",
      });
    },
    onError: () => setNotification({
      type: "error",
      message: "Could not add the customer. Please try again.",
    }),
  });

  const updateMutation = useMutation({
    mutationFn: updateCustomer,
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["customers"],
      });
      setNotification({
        type: "success",
        message: "Customer updated successfully.",
      });
    },
    onError: () => setNotification({
      type: "error",
      message: "Could not update the customer. Please try again.",
    }),
  });

  const deleteMutation = useMutation({
    mutationFn: deleteCustomer,
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["customers"],
      });
      setNotification({
        type: "success",
        message: "Customer deleted successfully.",
      });
    },
    onError: () => setNotification({
      type: "error",
      message: "Could not delete the customer. Please try again.",
    }),
  });

  const reorderMutation = useMutation({
    mutationFn: reorderCustomers,
    onSuccess: (reorderedCustomers) => {
      queryClient.setQueryData<Customer[]>(
        ["customers"],
        reorderedCustomers
      );
      setNotification({
        type: "success",
        message: "Customer order updated.",
      });
    },
    onError: () => setNotification({
      type: "error",
      message: "Could not update customer order. Please try again.",
    }),
  });

  const [newCustomer, setNewCustomer] = useState({
    name: "",
    email: "",
    phone: "",
    company: "",
    lastContacted: "",
    notes: "",
  });

  const [editingCustomer, setEditingCustomer] =
    useState<Customer | null>(null);
  const [selectedCustomer, setSelectedCustomer] =
    useState<Customer | null>(null);

  // Form validation errors
  const [errors, setErrors] = useState({
    name: "",
    email: "",
    phone: "",
    company: "",
    lastContacted: "",
  });

  // Delete confirmation
  const [deleteCustomerId, setDeleteCustomerId] =
    useState<number | null>(null);

  const [sortField, setSortField] = useState("name");

  const [sortDirection, setSortDirection] =
    useState<"asc" | "desc">("asc");

  // Advanced Filters
  const [advancedFilters, setAdvancedFilters] =
    useState({
      status: "All",
      companies: [] as string[],
      fromDate: "",
      toDate: "",
      phone: "",
      email: "",
    });

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const [customersPerPage, setCustomersPerPage] =
    useState(10);

  /* ------------------------------------------------ */
  /* dnd-kit Sensors                                  */
  /* ------------------------------------------------ */

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 5,
      },
    })
  );

  /* ------------------------------------------------ */
  /* Company list                                     */
  /* ------------------------------------------------ */

  const companies = Array.from(
    new Set(
      customerList.map(
        (customer) => customer.company
      )
    )
  );

  /* ------------------------------------------------ */
  /* Filtering + Sorting                              */
  /* ------------------------------------------------ */

  const filteredCustomers = customerList
    .filter((customer) => {
      const searchTerm = search.toLowerCase();

      const matchesSearch =
        customer.name
          .toLowerCase()
          .includes(searchTerm) ||
        customer.email
          .toLowerCase()
          .includes(searchTerm) ||
        customer.company
          .toLowerCase()
          .includes(searchTerm);

      const matchesStatus =
        statusFilter === "All" ||
        customer.status === statusFilter;

      const matchesAdvancedStatus =
        advancedFilters.status === "All" ||
        customer.status ===
          advancedFilters.status;

      const matchesCompany =
        advancedFilters.companies.length === 0 ||
        advancedFilters.companies.includes(
          customer.company
        );

      const matchesPhone =
        !advancedFilters.phone ||
        customer.phone
          .toLowerCase()
          .includes(
            advancedFilters.phone.toLowerCase()
          );

      const matchesEmail =
        !advancedFilters.email ||
        customer.email
          .toLowerCase()
          .includes(
            advancedFilters.email.toLowerCase()
          );

      const matchesFromDate =
        !advancedFilters.fromDate ||
        customer.lastContacted >=
          advancedFilters.fromDate;

      const matchesToDate =
        !advancedFilters.toDate ||
        customer.lastContacted <=
          advancedFilters.toDate;

      return (
        matchesSearch &&
        matchesStatus &&
        matchesAdvancedStatus &&
        matchesCompany &&
        matchesPhone &&
        matchesEmail &&
        matchesFromDate &&
        matchesToDate
      );
    })
    .sort((a, b) => {
      /* IMPORTANT:
         When sortField is empty, keep the
         manually dragged order.
      */
      if (!sortField) {
        return 0;
      }

      const first = String(
        a[sortField as keyof Customer]
      ).toLowerCase();

      const second = String(
        b[sortField as keyof Customer]
      ).toLowerCase();

      if (first < second) {
        return sortDirection === "asc" ? -1 : 1;
      }

      if (first > second) {
        return sortDirection === "asc" ? 1 : -1;
      }

      return 0;
    });

  /* ------------------------------------------------ */
  /* Pagination                                       */
  /* ------------------------------------------------ */

  const totalPages = Math.ceil(
    filteredCustomers.length / customersPerPage
  );

  const startIndex =
    (currentPage - 1) * customersPerPage;

  const paginatedCustomers =
    filteredCustomers.slice(
      startIndex,
      startIndex + customersPerPage
    );

  useEffect(() => {
    if (
      totalPages > 0 &&
      currentPage > totalPages
    ) {
      setCurrentPage(totalPages);
    }
  }, [currentPage, totalPages]);

  useEffect(() => {
    if (!notification) {
      return;
    }

    const timeoutId = window.setTimeout(
      () => setNotification(null),
      4000
    );

    return () => window.clearTimeout(timeoutId);
  }, [notification]);

  /* ------------------------------------------------ */
  /* Sorting                                          */
  /* ------------------------------------------------ */

  const handleSort = (
    field: keyof Customer
  ) => {
    if (sortField === field) {
      setSortDirection(
        sortDirection === "asc"
          ? "desc"
          : "asc"
      );
    } else {
      setSortField(field);
      setSortDirection("asc");
    }
  };

  /* ------------------------------------------------ */
  /* Drag & Drop                                      */
  /* ------------------------------------------------ */

  const handleDragEnd = (
    event: DragEndEvent
  ) => {
    const { active, over } = event;

    if (!over || active.id === over.id) {
      return;
    }

    const oldIndex =
      paginatedCustomers.findIndex(
        (customer) =>
          customer.id === active.id
      );

    const newIndex =
      paginatedCustomers.findIndex(
        (customer) =>
          customer.id === over.id
      );

    if (
      oldIndex === -1 ||
      newIndex === -1
    ) {
      return;
    }

    // Reorder the filtered list, not just object values in the existing
    // array. Mapping the old array keeps every item in its original slot.
    const reorderedFilteredCustomers = arrayMove(
      filteredCustomers,
      startIndex + oldIndex,
      startIndex + newIndex
    );

    // Keep customers excluded by the current filters in place while updating
    // the relative order of the visible customers.
    const reorderedCustomerIds = new Set(
      reorderedFilteredCustomers.map(
        (customer) => customer.id
      )
    );
    const reorderedVisibleCustomers = [
      ...reorderedFilteredCustomers,
    ];

    const reorderedCustomers = customerList.map(
      (customer) => {
        if (!reorderedCustomerIds.has(customer.id)) {
          return customer;
        }

        return reorderedVisibleCustomers.shift()!;
      }
    );

    setSortField("");
    reorderMutation.mutate(reorderedCustomers);
  };

  /* ------------------------------------------------ */
  /* Form validation                                  */
  /* ------------------------------------------------ */

  const validateForm = () => {
    const newErrors = {
      name: "",
      email: "",
      phone: "",
      company: "",
      lastContacted: "",
    };

    let isValid = true;

    // Name validation
    const name =
      newCustomer.name.trim();

    if (!name) {
      newErrors.name =
        "Name is required.";
      isValid = false;
    } else if (name.length < 2) {
      newErrors.name =
        "Name must be at least 2 characters.";
      isValid = false;
    } else if (
      !/^[a-zA-Z\s.'-]+$/.test(name)
    ) {
      newErrors.name =
        "Name can only contain letters and spaces.";
      isValid = false;
    }

    // Email validation
    const email =
      newCustomer.email.trim();

    if (!email) {
      newErrors.email =
        "Email is required.";
      isValid = false;
    } else if (
      !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(
        email
      )
    ) {
      newErrors.email =
        "Please enter a valid email address.";
      isValid = false;
    }

    // Phone validation
    const phone =
      newCustomer.phone.trim();

    if (!phone) {
      newErrors.phone =
        "Phone number is required.";
      isValid = false;
    } else if (
      !/^[+]?[0-9\s()-]{7,20}$/.test(
        phone
      )
    ) {
      newErrors.phone =
        "Please enter a valid phone number.";
      isValid = false;
    }

    // Company validation
    const company =
      newCustomer.company.trim();

    if (!company) {
      newErrors.company =
        "Company is required.";
      isValid = false;
    } else if (company.length < 2) {
      newErrors.company =
        "Company name must be at least 2 characters.";
      isValid = false;
    }

    // Last Contacted validation
    if (newCustomer.lastContacted) {
      const selectedDate = new Date(
        newCustomer.lastContacted
      );

      const today = new Date();

      today.setHours(
        23,
        59,
        59,
        999
      );

      if (selectedDate > today) {
        newErrors.lastContacted =
          "Last contacted date cannot be in the future.";
        isValid = false;
      }
    }

    setErrors(newErrors);

    return isValid;
  };

  /* ------------------------------------------------ */
  /* Save Customer                                    */
  /* ------------------------------------------------ */

  const handleSaveCustomer = () => {
    if (!validateForm()) {
      return;
    }

    if (editingCustomer) {
      updateMutation.mutate({
        ...editingCustomer,
        name: newCustomer.name,
        email: newCustomer.email,
        phone: newCustomer.phone,
        company: newCustomer.company,
        lastContacted:
          newCustomer.lastContacted ||
          editingCustomer.lastContacted,
        notes: newCustomer.notes,
      });
    } else {
      const customer: Customer = {
        id:
          customerList.length > 0
            ? Math.max(
                ...customerList.map(
                  (customer) =>
                    customer.id
                )
              ) + 1
            : 1,

        name: newCustomer.name,
        email: newCustomer.email,
        phone: newCustomer.phone,
        company: newCustomer.company,
        status: "Pending",

        createdAt: new Date()
          .toISOString()
          .split("T")[0],

        lastContacted:
          newCustomer.lastContacted ||
          "Not contacted",

        notes: newCustomer.notes,
      };

      addMutation.mutate(customer);
    }

    setNewCustomer({
      name: "",
      email: "",
      phone: "",
      company: "",
      lastContacted: "",
      notes: "",
    });

    setErrors({
      name: "",
      email: "",
      phone: "",
      company: "",
      lastContacted: "",
    });

    setEditingCustomer(null);
    setIsDialogOpen(false);
  };

  /* ------------------------------------------------ */
  /* Edit Customer                                    */
  /* ------------------------------------------------ */

  const handleEditCustomer = (
    customer: Customer
  ) => {
    setEditingCustomer(customer);

    setNewCustomer({
      name: customer.name,
      email: customer.email,
      phone: customer.phone,
      company: customer.company,

      lastContacted:
        customer.lastContacted ===
        "Not contacted"
          ? ""
          : customer.lastContacted,

      notes: customer.notes,
    });

    setErrors({
      name: "",
      email: "",
      phone: "",
      company: "",
      lastContacted: "",
    });

    setIsDialogOpen(true);
  };

  /* ------------------------------------------------ */
  /* Delete Customer                                  */
  /* ------------------------------------------------ */

  const handleDeleteCustomer = () => {
    if (deleteCustomerId === null) {
      return;
    }

    deleteMutation.mutate(
      deleteCustomerId
    );

    setDeleteCustomerId(null);
  };

  /* ------------------------------------------------ */
  /* Loading                                          */
  /* ------------------------------------------------ */

  if (isLoading) {
    return (
      <div>Loading customers...</div>
    );
  }

  /* ------------------------------------------------ */
  /* Error                                            */
  /* ------------------------------------------------ */

  if (isError) {
    return (
      <div>Failed to load customers.</div>
    );
  }

  /* ------------------------------------------------ */
  /* UI                                               */
  /* ------------------------------------------------ */

  return (
    <main className="min-h-screen bg-background p-4 text-foreground sm:p-6 lg:p-8">
      {notification && (
        <div
          role="status"
          className={`fixed right-4 bottom-4 z-50 rounded-lg px-4 py-3 text-sm font-medium text-white shadow-lg ${
            notification.type === "success"
              ? "bg-emerald-600"
              : "bg-destructive"
          }`}
        >
          {notification.message}
        </div>
      )}

      {/* Header */}
      <div className="mb-7 flex flex-col gap-4 rounded-2xl border border-primary/15 bg-gradient-to-br from-blue-100 via-card to-sky-100 px-5 py-5 shadow-[0_12px_32px_rgb(15,44,83,0.09)] dark:from-card dark:via-card dark:to-card sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">CRM workspace</p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight">Customers</h1>
          <p className="mt-1 text-sm text-muted-foreground">Manage relationships, follow-ups, and account details.</p>
        </div>
        <div className="flex items-center gap-2">
          <Link href="/" className="inline-flex h-8 items-center rounded-lg border border-border bg-background px-3 text-sm font-medium transition-colors hover:bg-muted">Dashboard</Link>
          <ThemeToggle />
        </div>
      </div>

      {/* Search + Add Customer */}
      <div className="mb-6 flex flex-col gap-3 rounded-2xl border border-primary/12 bg-blue-50/75 p-4 shadow-[0_8px_30px_rgb(15,44,83,0.05)] dark:bg-card sm:flex-row sm:items-center sm:justify-between">
        <div className="flex w-full flex-col gap-3 sm:flex-row sm:max-w-2xl">
          <Input
            placeholder="Search by name, email or company..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setCurrentPage(1);
            }}
            className="w-full sm:max-w-md"
          />

          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(
                e.target.value
              );
              setCurrentPage(1);
            }}
            className="h-10 rounded-md border border-input bg-background px-3 py-2 text-sm"
          >
            <option value="All">
              All Statuses
            </option>

            <option value="Active">
              Active
            </option>

            <option value="Pending">
              Pending
            </option>

            <option value="Inactive">
              Inactive
            </option>
          </select>

          {/* Advanced Filters */}
          <CustomerFilters
            companies={companies}
            onApply={(filters) => {
              setAdvancedFilters(
                filters
              );
              setCurrentPage(1);
            }}
          />
        </div>

        {/* Add/Edit Dialog */}
        <Dialog
          open={isDialogOpen}
          onOpenChange={(open) => {
            setIsDialogOpen(open);

            if (!open) {
              setEditingCustomer(null);

              setNewCustomer({
                name: "",
                email: "",
                phone: "",
                company: "",
                lastContacted: "",
                notes: "",
              });

              setErrors({
                name: "",
                email: "",
                phone: "",
                company: "",
                lastContacted: "",
              });
            }
          }}
        >
          <DialogTrigger>
            + Add Customer
          </DialogTrigger>

          <DialogContent>
            <DialogHeader>
              <DialogTitle>
                {editingCustomer
                  ? "Edit Customer"
                  : "Add Customer"}
              </DialogTitle>

              <DialogDescription>
                {editingCustomer
                  ? "Update the customer's information below."
                  : "Enter the customer's information below."}
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-4">
              {/* Name */}
              <div>
                <Input
                  placeholder="Customer name"
                  value={
                    newCustomer.name
                  }
                  onChange={(e) =>
                    setNewCustomer({
                      ...newCustomer,
                      name: e.target.value,
                    })
                  }
                />

                {errors.name && (
                  <p className="mt-1 text-sm text-red-500">
                    {errors.name}
                  </p>
                )}
              </div>

              {/* Email */}
              <div>
                <Input
                  type="email"
                  placeholder="Email"
                  value={
                    newCustomer.email
                  }
                  onChange={(e) =>
                    setNewCustomer({
                      ...newCustomer,
                      email:
                        e.target.value,
                    })
                  }
                />

                {errors.email && (
                  <p className="mt-1 text-sm text-red-500">
                    {errors.email}
                  </p>
                )}
              </div>

              {/* Phone */}
              <div>
                <Input
                  placeholder="Phone"
                  value={
                    newCustomer.phone
                  }
                  onChange={(e) =>
                    setNewCustomer({
                      ...newCustomer,
                      phone:
                        e.target.value,
                    })
                  }
                />

                {errors.phone && (
                  <p className="mt-1 text-sm text-red-500">
                    {errors.phone}
                  </p>
                )}
              </div>

              {/* Company */}
              <div>
                <Input
                  placeholder="Company"
                  value={
                    newCustomer.company
                  }
                  onChange={(e) =>
                    setNewCustomer({
                      ...newCustomer,
                      company:
                        e.target.value,
                    })
                  }
                />

                {errors.company && (
                  <p className="mt-1 text-sm text-red-500">
                    {errors.company}
                  </p>
                )}
              </div>

              {/* Last Contacted */}
              <div>
                <label className="mb-1 block text-sm font-medium">
                  Last Contacted
                </label>

                <Input
                  type="date"
                  value={
                    newCustomer.lastContacted
                  }
                  onChange={(e) =>
                    setNewCustomer({
                      ...newCustomer,
                      lastContacted:
                        e.target.value,
                    })
                  }
                />

                {errors.lastContacted && (
                  <p className="mt-1 text-sm text-red-500">
                    {errors.lastContacted}
                  </p>
                )}
              </div>

              {/* Notes */}
              <div>
                <label className="mb-1 block text-sm font-medium">
                  Notes
                </label>

                <Textarea
                  placeholder="Add customer notes..."
                  value={
                    newCustomer.notes
                  }
                  onChange={(e) =>
                    setNewCustomer({
                      ...newCustomer,
                      notes: e.target.value,
                    })
                  }
                />
              </div>

              <Button
                className="w-full"
                onClick={
                  handleSaveCustomer
                }
                disabled={
                  addMutation.isPending ||
                  updateMutation.isPending
                }
              >
                {addMutation.isPending ||
                updateMutation.isPending
                  ? "Saving..."
                  : editingCustomer
                    ? "Save Changes"
                    : "Save Customer"}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Drag instruction */}
      <div className="mb-3 flex items-center gap-2 text-sm text-muted-foreground">
        <GripVertical className="h-4 w-4" />
        <span>
          Drag customers using the handle to reorder them.
        </span>
      </div>

      {/* Customer Table */}
      <div className="overflow-hidden rounded-2xl border border-blue-950/8 bg-card shadow-[0_10px_36px_rgb(15,44,83,0.07)]">
        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragEnd={handleDragEnd}
        >
          <div className="overflow-x-auto">
          <Table className="min-w-[760px]">
            <TableHeader>
              <TableRow>
                {/* Customer */}
                <TableHead>
                  <div className="flex items-center gap-1">
                    <span>
                      Customer
                    </span>

                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-7 w-7"
                      title="Sort by customer name"
                      onClick={() =>
                        handleSort(
                          "name"
                        )
                      }
                    >
                      {sortField ===
                      "name" ? (
                        sortDirection ===
                        "asc" ? (
                          <ArrowUp className="h-4 w-4" />
                        ) : (
                          <ArrowDown className="h-4 w-4" />
                        )
                      ) : (
                        <ArrowUpDown className="h-4 w-4" />
                      )}
                    </Button>
                  </div>
                </TableHead>

                {/* Company */}
                <TableHead>
                  <div className="flex items-center gap-1">
                    <span>
                      Company
                    </span>

                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-7 w-7"
                      title="Sort by company"
                      onClick={() =>
                        handleSort(
                          "company"
                        )
                      }
                    >
                      {sortField ===
                      "company" ? (
                        sortDirection ===
                        "asc" ? (
                          <ArrowUp className="h-4 w-4" />
                        ) : (
                          <ArrowDown className="h-4 w-4" />
                        )
                      ) : (
                        <ArrowUpDown className="h-4 w-4" />
                      )}
                    </Button>
                  </div>
                </TableHead>

                <TableHead>
                  Phone
                </TableHead>

                {/* Status */}
                <TableHead>
                  <div className="flex items-center gap-1">
                    <span>
                      Status
                    </span>

                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-7 w-7"
                      title="Sort by status"
                      onClick={() =>
                        handleSort(
                          "status"
                        )
                      }
                    >
                      {sortField ===
                      "status" ? (
                        sortDirection ===
                        "asc" ? (
                          <ArrowUp className="h-4 w-4" />
                        ) : (
                          <ArrowDown className="h-4 w-4" />
                        )
                      ) : (
                        <ArrowUpDown className="h-4 w-4" />
                      )}
                    </Button>
                  </div>
                </TableHead>

                {/* Last Contacted */}
                <TableHead>
                  <div className="flex items-center gap-1">
                    <span>
                      Last Contacted
                    </span>

                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-7 w-7"
                      title="Sort by last contacted"
                      onClick={() =>
                        handleSort(
                          "lastContacted"
                        )
                      }
                    >
                      {sortField ===
                      "lastContacted" ? (
                        sortDirection ===
                        "asc" ? (
                          <ArrowUp className="h-4 w-4" />
                        ) : (
                          <ArrowDown className="h-4 w-4" />
                        )
                      ) : (
                        <ArrowUpDown className="h-4 w-4" />
                      )}
                    </Button>
                  </div>
                </TableHead>

                <TableHead>
                  Actions
                </TableHead>
              </TableRow>
            </TableHeader>

            <SortableContext
              items={paginatedCustomers.map(
                (customer) =>
                  customer.id
              )}
              strategy={
                verticalListSortingStrategy
              }
            >
              <TableBody>
                {paginatedCustomers.map(
                  (customer) => (
                    <SortableCustomerRow
                      key={customer.id}
                      customer={customer}
                      onEdit={
                        handleEditCustomer
                      }
                      onDelete={
                        setDeleteCustomerId
                      }
                      onView={setSelectedCustomer}
                    />
                  )
                )}
              </TableBody>
            </SortableContext>
          </Table>
          </div>
        </DndContext>

        {/* Pagination */}
        {filteredCustomers.length >
          0 && (
          <div className="flex flex-col gap-3 border-t px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-muted-foreground">
              Showing{" "}
              {startIndex + 1}–
              {Math.min(
                startIndex +
                  customersPerPage,
                filteredCustomers.length
              )}{" "}
              of{" "}
              {
                filteredCustomers.length
              }{" "}
              customers
            </p>

            <div className="flex flex-wrap items-center gap-2">
              <label
                htmlFor="customers-per-page"
                className="text-sm text-muted-foreground"
              >
                Rows per page
              </label>
              <select
                id="customers-per-page"
                value={customersPerPage}
                onChange={(event) => {
                  setCustomersPerPage(Number(event.target.value));
                  setCurrentPage(1);
                }}
                className="h-8 rounded-md border border-input bg-background px-2 text-sm"
              >
                {[10, 25, 50].map((pageSize) => (
                  <option key={pageSize} value={pageSize}>
                    {pageSize}
                  </option>
                ))}
              </select>
              <Button
                variant="outline"
                size="sm"
                disabled={
                  currentPage <= 1
                }
                onClick={() => {
                  setCurrentPage(
                    (page) =>
                      Math.max(
                        1,
                        page - 1
                      )
                  );
                }}
              >
                Previous
              </Button>

              <span className="text-sm font-medium">
                Page{" "}
                {currentPage} of{" "}
                {totalPages}
              </span>

              <Button
                variant="outline"
                size="sm"
                disabled={
                  currentPage >=
                  totalPages
                }
                onClick={() => {
                  setCurrentPage(
                    (page) =>
                      Math.min(
                        totalPages,
                        page + 1
                      )
                  );
                }}
              >
                Next
              </Button>
            </div>
          </div>
        )}

        {/* Empty State */}
        {filteredCustomers.length ===
          0 && (
          <div className="p-10 text-center text-muted-foreground">
            No customers found.
          </div>
        )}
      </div>

      <Dialog
        open={selectedCustomer !== null}
        onOpenChange={(open) => {
          if (!open) {
            setSelectedCustomer(null);
          }
        }}
      >
        <DialogContent className="max-w-lg overflow-hidden border-blue-950/10 p-0">
          {selectedCustomer && (
            <>
              <div className="bg-primary px-6 py-7 text-primary-foreground">
                <div className="flex items-start gap-4 pr-8">
                  <span className="flex size-14 shrink-0 items-center justify-center rounded-2xl bg-white/15 text-lg font-semibold">{selectedCustomer.name.split(" ").map((part) => part[0]).join("").slice(0, 2)}</span>
                  <DialogHeader className="gap-1 text-left">
                    <DialogTitle className="text-xl text-primary-foreground">{selectedCustomer.name}</DialogTitle>
                    <DialogDescription className="text-blue-100">{selectedCustomer.company}</DialogDescription>
                  </DialogHeader>
                </div>
              </div>
              <div className="space-y-5 p-6">
                <dl className="grid gap-3 text-sm sm:grid-cols-2">
                  <div className="rounded-xl bg-muted/70 p-3"><dt className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Email</dt><dd className="mt-1 truncate font-medium">{selectedCustomer.email}</dd></div>
                  <div className="rounded-xl bg-muted/70 p-3"><dt className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Phone</dt><dd className="mt-1 font-medium">{selectedCustomer.phone}</dd></div>
                  <div className="rounded-xl bg-muted/70 p-3"><dt className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Status</dt><dd className="mt-1 font-medium text-primary">{selectedCustomer.status}</dd></div>
                  <div className="rounded-xl bg-muted/70 p-3"><dt className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Last contacted</dt><dd className="mt-1 font-medium">{selectedCustomer.lastContacted}</dd></div>
                  <div className="rounded-xl bg-muted/70 p-3 sm:col-span-2"><dt className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Notes</dt><dd className="mt-1 leading-6">{selectedCustomer.notes || "No notes available."}</dd></div>
                </dl>
                <div className="flex flex-col-reverse gap-2 border-t pt-4 sm:flex-row sm:justify-end">
                  <Button variant="outline" onClick={() => setSelectedCustomer(null)}>Close</Button>
                  <Button onClick={() => { setSelectedCustomer(null); handleEditCustomer(selectedCustomer); }}>Edit customer</Button>
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog
        open={
          deleteCustomerId !== null
        }
        onOpenChange={(open) => {
          if (!open) {
            setDeleteCustomerId(null);
          }
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              Delete Customer
            </DialogTitle>

            <DialogDescription>
              Are you sure you want to
              delete this customer? This
              action cannot be undone.
            </DialogDescription>
          </DialogHeader>

          <div className="flex justify-end gap-2 pt-4">
            <Button
              variant="outline"
              onClick={() =>
                setDeleteCustomerId(
                  null
                )
              }
            >
              Cancel
            </Button>

            <Button
              variant="destructive"
              onClick={
                handleDeleteCustomer
              }
              disabled={
                deleteMutation.isPending
              }
            >
              {deleteMutation.isPending
                ? "Deleting..."
                : "Delete"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </main>
  );
}
