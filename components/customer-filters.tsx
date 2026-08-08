"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

type FilterValues = {
  status: string;
  companies: string[];
  fromDate: string;
  toDate: string;
  phone: string;
  email: string;
};

type CustomerFiltersProps = {
  companies: string[];
  onApply: (filters: FilterValues) => void;
};

export default function CustomerFilters({
  companies,
  onApply,
}: CustomerFiltersProps) {
  const [open, setOpen] = useState(false);

  const [filters, setFilters] = useState<FilterValues>({
    status: "All",
    companies: [],
    fromDate: "",
    toDate: "",
    phone: "",
    email: "",
  });

  const [savedFilters, setSavedFilters] = useState<
    { name: string; filters: FilterValues }[]
  >([]);

  const [filterName, setFilterName] = useState("");

  const activeFilterCount =
    (filters.status !== "All" ? 1 : 0) +
    filters.companies.length +
    (filters.fromDate ? 1 : 0) +
    (filters.toDate ? 1 : 0) +
    (filters.phone ? 1 : 0) +
    (filters.email ? 1 : 0);

  const toggleCompany = (company: string) => {
    setFilters((current) => ({
      ...current,
      companies: current.companies.includes(company)
        ? current.companies.filter(
            (item) => item !== company
          )
        : [...current.companies, company],
    }));
  };

  const clearFilters = () => {
    const emptyFilters: FilterValues = {
      status: "All",
      companies: [],
      fromDate: "",
      toDate: "",
      phone: "",
      email: "",
    };

    setFilters(emptyFilters);
    onApply(emptyFilters);
  };

  const saveCurrentFilter = () => {
    if (!filterName.trim()) {
      return;
    }

    setSavedFilters((current) => [
      ...current,
      {
        name: filterName.trim(),
        filters: { ...filters },
      },
    ]);

    setFilterName("");
  };

  const loadSavedFilter = (
    savedFilter: FilterValues
  ) => {
    setFilters(savedFilter);
    onApply(savedFilter);
    setOpen(false);
  };

  // Pre-built filters
  const applyPreset = (preset: string) => {
    let presetFilters: FilterValues = {
      status: "All",
      companies: [],
      fromDate: "",
      toDate: "",
      phone: "",
      email: "",
    };

    if (preset === "Active Customers") {
      presetFilters.status = "Active";
    }

    if (preset === "Pending Customers") {
      presetFilters.status = "Pending";
    }

    if (preset === "Inactive Leads") {
      presetFilters.status = "Inactive";
    }

    if (preset === "Recent Contacts") {
      const date = new Date();

      date.setDate(date.getDate() - 7);

      presetFilters.fromDate = date
        .toISOString()
        .split("T")[0];
    }

    setFilters(presetFilters);
    onApply(presetFilters);
    setOpen(false);
  };

  return (
    <div className="relative">

      {/* Filter Button */}
      <Button
        variant="outline"
        onClick={() => setOpen(!open)}
      >
        Filters

        {activeFilterCount > 0 && (
          <span className="ml-2 rounded-full bg-primary px-2 py-0.5 text-xs text-primary-foreground">
            {activeFilterCount}
          </span>
        )}
      </Button>

      {/* Filter Panel */}
      {open && (
        <div className="absolute left-0 z-50 mt-2 w-[min(380px,calc(100vw-2rem))] rounded-2xl border border-primary/20 bg-popover p-5 text-popover-foreground shadow-2xl shadow-primary/15">

          {/* Header */}
          <div className="mb-5 flex items-center justify-between">
            <div>
              <h2 className="font-semibold">
                Advanced Filters
              </h2>

              <p className="text-sm text-muted-foreground">
                Filter your customers
              </p>
            </div>

            <Button
              variant="ghost"
              size="sm"
              onClick={clearFilters}
            >
              Clear All
            </Button>
          </div>

          {/* Pre-built Filters */}
          <div className="mb-6">
            <label className="mb-2 block text-sm font-medium">
              Quick Filters
            </label>

            <div className="grid grid-cols-2 gap-2">
              <Button
                variant="secondary"
                size="sm"
                className="border border-primary/20 hover:bg-accent"
                onClick={() =>
                  applyPreset("Active Customers")
                }
              >
                Active Customers
              </Button>

              <Button
                variant="secondary"
                size="sm"
                className="border border-primary/20 hover:bg-accent"
                onClick={() =>
                  applyPreset("Pending Customers")
                }
              >
                Pending Customers
              </Button>

              <Button
                variant="secondary"
                size="sm"
                className="border border-primary/20 hover:bg-accent"
                onClick={() =>
                  applyPreset("Inactive Leads")
                }
              >
                Inactive Leads
              </Button>

              <Button
                variant="secondary"
                size="sm"
                className="border border-primary/20 hover:bg-accent"
                onClick={() =>
                  applyPreset("Recent Contacts")
                }
              >
                Recent Contacts
              </Button>
            </div>
          </div>

          {/* Status */}
          <div className="mb-5">
            <label className="mb-2 block text-sm font-medium">
              Status
            </label>

            <select
              value={filters.status}
              onChange={(e) =>
                setFilters({
                  ...filters,
                  status: e.target.value,
                })
              }
              className="h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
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
          </div>

          {/* Company */}
          <div className="mb-5">
            <label className="mb-2 block text-sm font-medium">
              Company
            </label>

            <div className="max-h-32 space-y-2 overflow-y-auto rounded-xl border border-border bg-muted/40 p-3">
              {companies.map((company) => (
                <label
                  key={company}
                    className="flex cursor-pointer items-center gap-2 rounded-md px-1 py-0.5 text-sm hover:bg-accent"
                >
                  <input
                    type="checkbox"
                    className="accent-primary"
                    checked={filters.companies.includes(
                      company
                    )}
                    onChange={() =>
                      toggleCompany(company)
                    }
                  />

                  {company}
                </label>
              ))}
            </div>
          </div>

          {/* Last Contact Date */}
          <div className="mb-5">
            <label className="mb-2 block text-sm font-medium">
              Last Contact Date
            </label>

            <div className="grid grid-cols-2 gap-2">
              <Input
                type="date"
                value={filters.fromDate}
                onChange={(e) =>
                  setFilters({
                    ...filters,
                    fromDate: e.target.value,
                  })
                }
              />

              <Input
                type="date"
                value={filters.toDate}
                onChange={(e) =>
                  setFilters({
                    ...filters,
                    toDate: e.target.value,
                  })
                }
              />
            </div>
          </div>

          {/* Phone */}
          <div className="mb-5">
            <label className="mb-2 block text-sm font-medium">
              Phone
            </label>

            <Input
              placeholder="Search phone..."
              value={filters.phone}
              onChange={(e) =>
                setFilters({
                  ...filters,
                  phone: e.target.value,
                })
              }
            />
          </div>

          {/* Email */}
          <div className="mb-5">
            <label className="mb-2 block text-sm font-medium">
              Email
            </label>

            <Input
              placeholder="Search email..."
              value={filters.email}
              onChange={(e) =>
                setFilters({
                  ...filters,
                  email: e.target.value,
                })
              }
            />
          </div>

          {/* Apply */}
          <Button
            className="w-full"
            onClick={() => {
              onApply(filters);
              setOpen(false);
            }}
          >
            Apply Filters
          </Button>

          {/* Save Custom Filter */}
          <div className="mt-6 border-t pt-5">
            <label className="mb-2 block text-sm font-medium">
              Save Custom Filter
            </label>

            <div className="flex gap-2">
              <Input
                placeholder="Filter name"
                value={filterName}
                onChange={(e) =>
                  setFilterName(e.target.value)
                }
              />

              <Button
                variant="secondary"
                onClick={saveCurrentFilter}
              >
                Save
              </Button>
            </div>
          </div>

          {/* Saved Filters */}
          {savedFilters.length > 0 && (
            <div className="mt-5 border-t pt-5">
              <label className="mb-2 block text-sm font-medium">
                Saved Filters
              </label>

              <div className="space-y-2">
                {savedFilters.map(
                  (savedFilter, index) => (
                    <Button
                      key={`${savedFilter.name}-${index}`}
                      variant="outline"
                      className="w-full justify-start"
                      onClick={() =>
                        loadSavedFilter(
                          savedFilter.filters
                        )
                      }
                    >
                      {savedFilter.name}
                    </Button>
                  )
                )}
              </div>
            </div>
          )}

        </div>
      )}
    </div>
  );
}
