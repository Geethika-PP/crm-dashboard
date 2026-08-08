"use client";

import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { deleteCustomer, getCustomers, updateCustomer } from "@/lib/customer-api";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import ThemeToggle from "@/components/theme-toggle";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";

export default function CustomerDetailsPage() {
  const params = useParams();
  const router = useRouter();
  const queryClient = useQueryClient();
  const id = Number(
    Array.isArray(params.id) ? params.id[0] : params.id
  );

  const {
    data: customers = [],
    isLoading,
    isError,
  } = useQuery({
    queryKey: ["customers"],
    queryFn: getCustomers,
  });

  const customer = customers.find(
    (customer) => customer.id === id
  );

  const updateMutation = useMutation({
    mutationFn: updateCustomer,
    onSuccess: (updatedCustomer) => {
      queryClient.setQueryData<typeof customers>(
        ["customers"],
        (currentCustomers = []) =>
          currentCustomers.map((currentCustomer) =>
            currentCustomer.id === updatedCustomer.id
              ? updatedCustomer
              : currentCustomer
          )
      );
      setIsEditing(false);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: deleteCustomer,
    onSuccess: (_, deletedCustomerId) => {
      queryClient.setQueryData<typeof customers>(
        ["customers"],
        (currentCustomers = []) =>
          currentCustomers.filter(
            (currentCustomer) =>
              currentCustomer.id !== deletedCustomerId
          )
      );
      router.push("/customers");
    },
  });

  const [isEditing, setIsEditing] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] =
    useState(false);

  const [name, setName] = useState(customer?.name || "");
  const [email, setEmail] = useState(customer?.email || "");
  const [phone, setPhone] = useState(customer?.phone || "");
  const [company, setCompany] = useState(customer?.company || "");
  const [lastContacted, setLastContacted] = useState(
    customer?.lastContacted || ""
  );
  const [notes, setNotes] = useState(customer?.notes || "");

  const [errors, setErrors] = useState({
    name: "",
    email: "",
    phone: "",
    company: "",
    lastContacted: "",
  });

  useEffect(() => {
    if (!customer || isEditing) {
      return;
    }

    setName(customer.name);
    setEmail(customer.email);
    setPhone(customer.phone);
    setCompany(customer.company);
    setLastContacted(customer.lastContacted);
    setNotes(customer.notes);
  }, [customer, isEditing]);

  if (isLoading) {
    return <main className="p-6">Loading customer...</main>;
  }

  if (isError) {
    return <main className="p-6">Failed to load customer.</main>;
  }

  if (!customer) {
    return (
      <main className="min-h-screen bg-[#f4f7fb] p-6 text-slate-950">
        <div className="mx-auto max-w-4xl">
          <div className="rounded-2xl border border-blue-950/8 bg-white p-10 text-center shadow-[0_8px_30px_rgb(15,44,83,0.06)]">
            <h1 className="text-2xl font-bold">
              Customer Not Found
            </h1>

            <p className="mt-2 text-gray-500">
              The customer you are looking for does not exist.
            </p>

            <Link href="/customers">
              <Button className="mt-6">
                Back to Customers
              </Button>
            </Link>
          </div>
        </div>
      </main>
    );
  }

  const validateForm = () => {
    const newErrors = {
      name: "",
      email: "",
      phone: "",
      company: "",
      lastContacted: "",
    };

    let isValid = true;

    if (!name.trim()) {
      newErrors.name = "Name is required.";
      isValid = false;
    }

    if (!email.trim()) {
      newErrors.email = "Email is required.";
      isValid = false;
    } else if (
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
    ) {
      newErrors.email = "Please enter a valid email.";
      isValid = false;
    }

    if (!phone.trim()) {
      newErrors.phone = "Phone number is required.";
      isValid = false;
    } else if (!/^[+]?[0-9\s()-]{7,20}$/.test(phone)) {
      newErrors.phone = "Please enter a valid phone number.";
      isValid = false;
    }

    if (!company.trim()) {
      newErrors.company = "Company is required.";
      isValid = false;
    }

    if (!lastContacted) {
      newErrors.lastContacted =
        "Last contact date is required.";
      isValid = false;
    } else if (new Date(lastContacted) > new Date()) {
      newErrors.lastContacted =
        "Last contact date cannot be in the future.";
      isValid = false;
    }

    setErrors(newErrors);

    return isValid;
  };

  const handleSave = () => {
    if (!validateForm()) {
      return;
    }

    updateMutation.mutate({
      ...customer,
      name,
      email,
      phone,
      company,
      lastContacted,
      notes,
    });
  };

  const handleDelete = () => {
    deleteMutation.mutate(customer.id);
  };

  return (
    <main className="min-h-screen bg-background p-4 text-foreground sm:p-6">
      <div className="mx-auto max-w-4xl">

        {/* Back Button */}
        <div className="mb-6 flex items-center justify-between">
          <Link href="/customers">
            <Button variant="outline">
              ← Back to Customers
            </Button>
          </Link>
          <ThemeToggle />
        </div>

        {/* Customer Header */}
        <div className="rounded-2xl border border-blue-950/8 bg-primary p-6 text-primary-foreground shadow-[0_12px_36px_rgb(15,44,83,0.2)]">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">

            <div>
              <h1 className="text-3xl font-bold">
                {customer.name}
              </h1>

              <p className="mt-1 text-blue-200">
                {customer.company}
              </p>
            </div>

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

          </div>
        </div>

        {/* Customer Information */}
        <div className="mt-6 rounded-2xl border border-blue-950/8 bg-white p-6 shadow-[0_8px_30px_rgb(15,44,83,0.06)]">

          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold">
              Customer Information
            </h2>

            {!isEditing && (
              <Button
                variant="outline"
                onClick={() => setIsEditing(true)}
              >
                Edit Customer
              </Button>
            )}
          </div>

          {!isEditing ? (
            <div className="mt-6 grid gap-6 sm:grid-cols-2">

              <div>
                <p className="text-sm text-gray-500">
                  Full Name
                </p>

                <p className="mt-1 font-medium">
                  {customer.name}
                </p>
              </div>

              <div>
                <p className="text-sm text-gray-500">
                  Email
                </p>

                <p className="mt-1 font-medium">
                  {customer.email}
                </p>
              </div>

              <div>
                <p className="text-sm text-gray-500">
                  Phone
                </p>

                <p className="mt-1 font-medium">
                  {customer.phone}
                </p>
              </div>

              <div>
                <p className="text-sm text-gray-500">
                  Company
                </p>

                <p className="mt-1 font-medium">
                  {customer.company}
                </p>
              </div>

              <div>
                <p className="text-sm text-gray-500">
                  Status
                </p>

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
              </div>

              <div>
                <p className="text-sm text-gray-500">
                  Last Contacted
                </p>

                <p className="mt-1 font-medium">
                  {customer.lastContacted}
                </p>
              </div>

            </div>
          ) : (
            <div className="mt-6 space-y-5">

              {/* Name */}
              <div>
                <label className="text-sm font-medium">
                  Full Name
                </label>

                <Input
                  className="mt-1"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Customer name"
                />

                {errors.name && (
                  <p className="mt-1 text-sm text-red-500">
                    {errors.name}
                  </p>
                )}
              </div>

              {/* Email */}
              <div>
                <label className="text-sm font-medium">
                  Email
                </label>

                <Input
                  className="mt-1"
                  type="email"
                  value={email}
                  onChange={(e) =>
                    setEmail(e.target.value)
                  }
                  placeholder="Email"
                />

                {errors.email && (
                  <p className="mt-1 text-sm text-red-500">
                    {errors.email}
                  </p>
                )}
              </div>

              {/* Phone */}
              <div>
                <label className="text-sm font-medium">
                  Phone
                </label>

                <Input
                  className="mt-1"
                  value={phone}
                  onChange={(e) =>
                    setPhone(e.target.value)
                  }
                  placeholder="Phone"
                />

                {errors.phone && (
                  <p className="mt-1 text-sm text-red-500">
                    {errors.phone}
                  </p>
                )}
              </div>

              {/* Company */}
              <div>
                <label className="text-sm font-medium">
                  Company
                </label>

                <Input
                  className="mt-1"
                  value={company}
                  onChange={(e) =>
                    setCompany(e.target.value)
                  }
                  placeholder="Company"
                />

                {errors.company && (
                  <p className="mt-1 text-sm text-red-500">
                    {errors.company}
                  </p>
                )}
              </div>

              {/* Last Contact Date */}
              <div>
                <label className="text-sm font-medium">
                  Last Contact Date
                </label>

                <Input
                  className="mt-1"
                  type="date"
                  value={lastContacted}
                  onChange={(e) =>
                    setLastContacted(e.target.value)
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
                <label className="text-sm font-medium">
                  Customer Notes
                </label>

                <Textarea
                  className="mt-1"
                  value={notes}
                  onChange={(e) =>
                    setNotes(e.target.value)
                  }
                  placeholder="Add notes about this customer..."
                  rows={4}
                />
              </div>

              {/* Save / Cancel */}
              <div className="flex gap-2">

                <Button
                  onClick={handleSave}
                  disabled={updateMutation.isPending}
                >
                  {updateMutation.isPending
                    ? "Saving..."
                    : "Save Changes"}
                </Button>

                <Button
                  variant="outline"
                  onClick={() => {
                    setIsEditing(false);
                    setErrors({
                      name: "",
                      email: "",
                      phone: "",
                      company: "",
                      lastContacted: "",
                    });
                  }}
                >
                  Cancel
                </Button>

              </div>

            </div>
          )}

        </div>

        {/* Notes */}
        {!isEditing && (
          <div className="mt-6 rounded-2xl border border-blue-950/8 bg-white p-6 shadow-[0_8px_30px_rgb(15,44,83,0.06)]">

            <h2 className="text-xl font-semibold">
              Customer Notes
            </h2>

            <p className="mt-4 text-gray-600">
              {customer.notes || "No notes available."}
            </p>

          </div>
        )}

        {/* Activity */}
        <div className="mt-6 rounded-2xl border border-blue-950/8 bg-white p-6 shadow-[0_8px_30px_rgb(15,44,83,0.06)]">

          <h2 className="text-xl font-semibold">
            Activity
          </h2>

          <p className="mt-1 text-sm text-gray-500">
            Recent customer activity
          </p>

          <div className="mt-6 space-y-4">

            <div className="border-b pb-4">
              <p className="font-medium">
                Customer profile created
              </p>

              <p className="text-sm text-gray-500">
                {customer.createdAt}
              </p>
            </div>

            <div>
              <p className="font-medium">
                Last contacted
              </p>

              <p className="text-sm text-gray-500">
                {customer.lastContacted}
              </p>
            </div>

          </div>

        </div>

        {/* Delete Section */}
        <div className="mt-6 rounded-xl border border-red-200 bg-white p-6 shadow-sm">

          <h2 className="text-xl font-semibold text-red-600">
            Delete Customer
          </h2>

          <p className="mt-1 text-sm text-gray-500">
            This action cannot be undone.
          </p>

          <Button
            variant="destructive"
            className="mt-4"
            onClick={() =>
              setIsDeleteDialogOpen(true)
            }
          >
            Delete Customer
          </Button>

        </div>

        {/* Delete Confirmation */}
        {isDeleteDialogOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">

            <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-lg">

              <h2 className="text-xl font-semibold">
                Delete Customer?
              </h2>

              <p className="mt-2 text-sm text-gray-500">
                Are you sure you want to delete{" "}
                <span className="font-medium text-gray-900">
                  {customer.name}
                </span>
                ? This action cannot be undone.
              </p>

              <div className="mt-6 flex justify-end gap-2">

                <Button
                  variant="outline"
                  onClick={() =>
                    setIsDeleteDialogOpen(false)
                  }
                >
                  Cancel
                </Button>

                <Button
                  variant="destructive"
                  onClick={handleDelete}
                  disabled={deleteMutation.isPending}
                >
                  {deleteMutation.isPending
                    ? "Deleting..."
                    : "Delete"}
                </Button>

              </div>

            </div>

          </div>
        )}

      </div>
    </main>
  );
}
