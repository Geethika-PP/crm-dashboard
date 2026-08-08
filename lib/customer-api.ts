import { customers, Customer } from "@/data/customers";

let customerData = [...customers];

export const getCustomers = async (): Promise<Customer[]> => {
  return [...customerData];
};

export const addCustomer = async (
  customer: Customer
): Promise<Customer> => {
  customerData = [...customerData, customer];
  return customer;
};

export const updateCustomer = async (
  updatedCustomer: Customer
): Promise<Customer> => {
  customerData = customerData.map((customer) =>
    customer.id === updatedCustomer.id
      ? updatedCustomer
      : customer
  );

  return updatedCustomer;
};

export const deleteCustomer = async (
  id: number
): Promise<void> => {
  customerData = customerData.filter(
    (customer) => customer.id !== id
  );
};

export const reorderCustomers = async (
  reorderedCustomers: Customer[]
): Promise<Customer[]> => {
  customerData = [...reorderedCustomers];
  return [...customerData];
};
