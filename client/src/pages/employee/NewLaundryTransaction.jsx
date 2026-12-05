import { useState, useEffect } from "react";
import EmployeeSidebar from "../../components/EmployeeSidebar";
import api from "../../services/api";

export default function NewLaundryTransaction() {
  const username = sessionStorage.getItem("username") || "User";
  const role = sessionStorage.getItem("role") || "Employee";

  const [services, setServices] = useState([]);
  const [loadingServices, setLoadingServices] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const [formData, setFormData] = useState({
    customerName: "",
    phone: "",
    address: "",
    service: "",
    quantity: "",
    paymentMethod: "Cash",
    notes: "",
  });

  // FETCH ACTIVE SERVICES
  useEffect(() => {
    const fetchActiveServices = async () => {
      try {
        setLoadingServices(true);
        const response = await api.get("/services/active");
        const activeList = response.data.services || response.data || [];
        setServices(activeList);

        if (activeList.length > 0) {
          setFormData((prev) => ({
            ...prev,
            service: activeList[0].name,
          }));
        }
      } catch (error) {
        console.error("Fetch active services error:", error);
        setErrorMessage(
          error.response?.data?.message ||
            "Failed to load laundry services."
        );
      } finally {
        setLoadingServices(false);
      }
    };

    fetchActiveServices();
  }, []);

  const selectedServiceObj = services.find(
    (item) => item.name === formData.service
  );
  const unitPrice = selectedServiceObj ? Number(selectedServiceObj.price) : 0;
  const unitLabel = selectedServiceObj ? selectedServiceObj.unit : "kg";
  const parsedQuantity = Number(formData.quantity) || 0;
  const totalAmount = parsedQuantity > 0 ? parsedQuantity * unitPrice : 0;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage("");
    setSuccessMessage("");

    try {
      setSubmitting(true);

      const response = await api.post("/transactions", {
        customerName: formData.customerName,
        phone: formData.phone,
        address: formData.address,
        service: formData.service,
        quantity: Number(formData.quantity),
        paymentMethod: formData.paymentMethod,
        notes: formData.notes,
      });

      setSuccessMessage(
        response.data.message || "Laundry transaction saved successfully!"
      );

      setFormData({
        customerName: "",
        phone: "",
        address: "",
        service: services.length > 0 ? services[0].name : "",
        quantity: "",
        paymentMethod: "Cash",
        notes: "",
      });
    } catch (error) {
      console.error("Create transaction error:", error);
      setErrorMessage(
        error.response?.data?.message ||
          "Failed to save laundry transaction."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen bg-[#F4F1EA] font-['Fredoka'] text-[#1C1B18]">
      {/* SIDEBAR */}
      <EmployeeSidebar />

      {/* MAIN CONTENT */}
      <main className="min-w-0 flex-1 p-8">
        {/* HEADER */}
        <div className="mb-8 flex items-center justify-between rounded-lg border-2 border-[#1C1B18] bg-[#FFFDF9] p-6 shadow-[2px_2px_0_0_#1C1B18]">
          <div>
            <h1 className="text-3xl font-bold text-[#1C1B18]">
              New Laundry Transaction
            </h1>
            <p className="mt-1 text-[#5C5A54]">
              Welcome back, {username}!
            </p>
          </div>

          <div className="text-right">
            <p className="font-semibold text-[#1C1B18]">{role}</p>
            <p className="text-sm text-[#5C5A54]">Laundry Staff</p>
          </div>
        </div>

        {/* ALERTS */}
        {errorMessage && (
          <div className="mb-6 rounded-lg border border-[#C2410C] bg-[#FDF0EB] p-4 text-[#C2410C]">
            {errorMessage}
          </div>
        )}

        {successMessage && (
          <div className="mb-6 rounded-lg border border-[#0F766E] bg-[#E6F4F1] p-4 font-medium text-[#0F766E]">
            {successMessage}
          </div>
        )}

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
          {/* TRANSACTION FORM */}
          <form
            onSubmit={handleSubmit}
            className="rounded-lg border-2 border-[#1C1B18] bg-[#FFFDF9] p-8 shadow-[2px_2px_0_0_#1C1B18] lg:col-span-2"
          >
            <h2 className="mb-1 text-2xl font-bold text-[#1C1B18]">
              Order & Customer Details
            </h2>
            <p className="mb-6 text-[#5C5A54]">
              Fill out customer information and select a laundry service.
            </p>

            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-sm font-semibold text-[#1C1B18]">
                  Customer Name
                </label>
                <input
                  type="text"
                  required
                  placeholder="Enter full name"
                  value={formData.customerName}
                  onChange={(e) =>
                    setFormData({ ...formData, customerName: e.target.value })
                  }
                  className="w-full rounded-lg border border-[#1C1B18] bg-[#FFFDF9] p-3 text-[#1C1B18] placeholder-[#5C5A54] focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-semibold text-[#1C1B18]">
                  Contact Number
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. 09171234567"
                  value={formData.phone}
                  onChange={(e) =>
                    setFormData({ ...formData, phone: e.target.value })
                  }
                  className="w-full rounded-lg border border-[#1C1B18] bg-[#FFFDF9] p-3 text-[#1C1B18] placeholder-[#5C5A54] focus:outline-none"
                />
              </div>

              <div className="md:col-span-2">
                <label className="mb-1.5 block text-sm font-semibold text-[#1C1B18]">
                  Address
                </label>
                <input
                  type="text"
                  required
                  placeholder="Enter customer address"
                  value={formData.address}
                  onChange={(e) =>
                    setFormData({ ...formData, address: e.target.value })
                  }
                  className="w-full rounded-lg border border-[#1C1B18] bg-[#FFFDF9] p-3 text-[#1C1B18] placeholder-[#5C5A54] focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-semibold text-[#1C1B18]">
                  Laundry Service
                </label>
                <select
                  required
                  disabled={loadingServices}
                  value={formData.service}
                  onChange={(e) =>
                    setFormData({ ...formData, service: e.target.value })
                  }
                  className="w-full rounded-lg border border-[#1C1B18] bg-[#FFFDF9] p-3 text-[#1C1B18] focus:outline-none"
                >
                  {loadingServices ? (
                    <option value="">Loading services...</option>
                  ) : services.length > 0 ? (
                    services.map((service) => (
                      <option key={service.id} value={service.name}>
                        {service.name} — ₱{Number(service.price).toFixed(2)} /{" "}
                        {service.unit}
                      </option>
                    ))
                  ) : (
                    <option value="">No active services available</option>
                  )}
                </select>
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-semibold text-[#1C1B18]">
                  Quantity ({unitLabel})
                </label>
                <input
                  type="number"
                  required
                  min="0.1"
                  step="0.1"
                  placeholder={`Enter ${unitLabel}`}
                  value={formData.quantity}
                  onChange={(e) =>
                    setFormData({ ...formData, quantity: e.target.value })
                  }
                  className="w-full rounded-lg border border-[#1C1B18] bg-[#FFFDF9] p-3 text-[#1C1B18] placeholder-[#5C5A54] focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-semibold text-[#1C1B18]">
                  Payment Method
                </label>
                <select
                  value={formData.paymentMethod}
                  onChange={(e) =>
                    setFormData({ ...formData, paymentMethod: e.target.value })
                  }
                  className="w-full rounded-lg border border-[#1C1B18] bg-[#FFFDF9] p-3 text-[#1C1B18] focus:outline-none"
                >
                  <option value="Cash">Cash</option>
                  <option value="GCash">GCash</option>
                  <option value="Bank Transfer">Bank Transfer</option>
                </select>
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-semibold text-[#1C1B18]">
                  Notes (Optional)
                </label>
                <input
                  type="text"
                  placeholder="e.g. Separate white clothes"
                  value={formData.notes}
                  onChange={(e) =>
                    setFormData({ ...formData, notes: e.target.value })
                  }
                  className="w-full rounded-lg border border-[#1C1B18] bg-[#FFFDF9] p-3 text-[#1C1B18] placeholder-[#5C5A54] focus:outline-none"
                />
              </div>
            </div>

            <div className="mt-6 flex gap-3">
              <button
                type="submit"
                disabled={submitting || loadingServices || services.length === 0}
                className="rounded-lg border-2 border-[#1C1B18] bg-[#0F766E] px-6 py-3 font-semibold text-[#FFFDF9] shadow-[2px_2px_0_0_#1C1B18] transition-colors hover:bg-[#115E59] disabled:opacity-60"
              >
                {submitting ? "Saving..." : "Submit Transaction"}
              </button>

              <button
                type="button"
                onClick={() => {
                  setErrorMessage("");
                  setSuccessMessage("");
                  setFormData({
                    customerName: "",
                    phone: "",
                    address: "",
                    service: services.length > 0 ? services[0].name : "",
                    quantity: "",
                    paymentMethod: "Cash",
                    notes: "",
                  });
                }}
                className="rounded-lg border-2 border-[#1C1B18] bg-[#EAE6DC] px-5 py-3 font-semibold text-[#1C1B18] transition-colors hover:bg-[#DDD7C8]"
              >
                Clear Form
              </button>
            </div>
          </form>

          {/* ORDER SUMMARY CARD */}
          <div className="h-fit rounded-lg border-2 border-[#1C1B18] bg-[#FBF3D5] p-8 shadow-[2px_2px_0_0_#1C1B18]">
            <h2 className="mb-1 text-xl font-bold text-[#1C1B18]">
              Order Summary
            </h2>
            <p className="mb-6 text-sm text-[#5C5A54]">
              Review computed charges before saving.
            </p>

            <div className="space-y-3 border-b-2 border-[#1C1B18] pb-5 text-sm">
              <div className="flex justify-between">
                <span className="text-[#5C5A54]">Customer:</span>
                <span className="font-semibold">
                  {formData.customerName || "—"}
                </span>
              </div>

              <div className="flex justify-between">
                <span className="text-[#5C5A54]">Service:</span>
                <span className="font-semibold">
                  {formData.service || "—"}
                </span>
              </div>

              <div className="flex justify-between">
                <span className="text-[#5C5A54]">Rate:</span>
                <span className="font-semibold">
                  ₱{unitPrice.toFixed(2)} / {unitLabel}
                </span>
              </div>

              <div className="flex justify-between">
                <span className="text-[#5C5A54]">Quantity:</span>
                <span className="font-semibold">
                  {parsedQuantity > 0 ? `${parsedQuantity} ${unitLabel}` : "—"}
                </span>
              </div>

              <div className="flex justify-between">
                <span className="text-[#5C5A54]">Payment Method:</span>
                <span className="font-semibold">{formData.paymentMethod}</span>
              </div>
            </div>

            <div className="mt-5 flex items-center justify-between">
              <span className="text-base font-bold text-[#1C1B18]">
                Total Amount
              </span>
              <span className="text-2xl font-bold text-[#0F766E]">
                ₱{totalAmount.toLocaleString("en-PH", {
                  minimumFractionDigits: 2,
                })}
              </span>
            </div>
          </div>
        </div>

        {/* FOOTER */}
        <div className="mt-8 rounded-lg border-2 border-[#1C1B18] bg-[#FFFDF9] p-4 text-center shadow-[2px_2px_0_0_#1C1B18]">
          <p className="text-sm text-[#5C5A54]">
            Management System © 2026. All Rights Reserved.
          </p>
        </div>
      </main>
    </div>
  );
}