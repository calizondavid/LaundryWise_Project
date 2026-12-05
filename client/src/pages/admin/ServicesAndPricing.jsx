import { useState, useEffect } from "react";
import AdminSidebar from "../../components/AdminSidebar";
import api from "../../services/api";

export default function ServicesAndPricing() {
  const username = sessionStorage.getItem("username") || "User";
  const role = sessionStorage.getItem("role") || "Admin";

  const [services, setServices] = useState([]);

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);

  const [newService, setNewService] = useState({
    name: "",
    price: "",
    unit: "kg",
  });

  // FETCH SERVICES
  const fetchServices = async () => {
    try {
      const response = await api.get("/services");

      setServices(response.data);
    } catch (error) {
      console.error("Fetch services error:", error);

      alert(
        error.response?.data?.message ||
        "Unable to retrieve services."
      );
    }
  };

  useEffect(() => {
    fetchServices();
  }, []);

  // ADD OR UPDATE SERVICE
  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      if (editingId) {
        await api.put(`/services/${editingId}`, {
          name: newService.name,
          price: Number(newService.price),
          unit: newService.unit,
        });

        alert("Service updated successfully.");
      } else {
        await api.post("/services", {
          name: newService.name,
          price: Number(newService.price),
          unit: newService.unit,
        });

        alert("Service added successfully.");
      }

      await fetchServices();

      setNewService({
        name: "",
        price: "",
        unit: "kg",
      });

      setEditingId(null);
      setShowForm(false);
    } catch (error) {
      console.error("Save service error:", error);

      alert(
        error.response?.data?.message ||
        "Unable to save service."
      );
    }
  };

  // EDIT SERVICE
  const handleEdit = (service) => {
    setNewService({
      name: service.name,
      price: service.price,
      unit: service.unit,
    });

    setEditingId(service.id);
    setShowForm(true);
  };

  // DELETE SERVICE
  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to delete this service?")) {
      try {
        await api.delete(`/services/${id}`);

        await fetchServices();

        alert("Service deleted successfully.");
      } catch (error) {
        console.error("Delete service error:", error);

        alert(
          error.response?.data?.message ||
          "Unable to delete service."
        );
      }
    }
  };

  // TOGGLE SERVICE STATUS
  const handleToggleStatus = async (id) => {
    try {
      const service = services.find((service) => service.id === id);

      const newStatus =
        service.status === "Active" ? "Inactive" : "Active";

      await api.patch(`/services/${id}/status`, {
        status: newStatus,
      });

      await fetchServices();
    } catch (error) {
      console.error("Update service status error:", error);

      alert(
        error.response?.data?.message ||
        "Unable to update service status."
      );
    }
  };

  return (
    <div className="flex min-h-screen bg-[#F4F1EA] font-['Fredoka'] text-[#1C1B18]">

      {/* SIDEBAR */}
      <AdminSidebar />

      {/* MAIN CONTENT */}
      <main className="min-w-0 flex-1 p-8">

        <div className="mb-8 flex items-center justify-between rounded-lg border-2 border-[#1C1B18] bg-[#FFFDF9] p-6 shadow-[2px_2px_0_0_#1C1B18]">

          <div>
            <h1 className="text-3xl font-bold text-[#1C1B18]">
              Services & Pricing
            </h1>

            <p className="mt-1 text-[#5C5A54]">
              Welcome back, {username}!
            </p>
          </div>

          <div className="text-right">
            <p className="font-semibold text-[#1C1B18]">{role}</p>

            <p className="text-sm text-[#5C5A54]">
              System Administrator
            </p>
          </div>

        </div>

        <div className="rounded-lg border-2 border-[#1C1B18] bg-[#FFFDF9] p-8 shadow-[2px_2px_0_0_#1C1B18]">

          <div className="mb-6 flex flex-wrap items-center justify-between gap-4">

            <div>
              <h2 className="text-2xl font-bold text-[#1C1B18]">
                Laundry Services
              </h2>

              <p className="text-[#5C5A54]">
                Manage available services and their prices.
              </p>
            </div>

            <button
              onClick={() => {
                setEditingId(null);
                setNewService({
                  name: "",
                  price: "",
                  unit: "kg",
                });
                setShowForm(!showForm);
              }}
              className="rounded-lg border-2 border-[#1C1B18] bg-[#0F766E] px-5 py-3 font-semibold text-[#FFFDF9] shadow-[2px_2px_0_0_#1C1B18] transition-colors hover:bg-[#115E59]"
            >
              + Add Service
            </button>

          </div>

          {showForm && (
            <form
              onSubmit={handleSubmit}
              className="mb-6 rounded-lg border-2 border-[#1C1B18] bg-[#FBF3D5] p-6 shadow-[2px_2px_0_0_#1C1B18]"
            >

              <h3 className="mb-4 text-lg font-bold text-[#1C1B18]">
                {editingId ? "Edit Service" : "Add New Service"}
              </h3>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-3">

                <input
                  required
                  placeholder="Service Name"
                  value={newService.name}
                  onChange={(e) =>
                    setNewService({
                      ...newService,
                      name: e.target.value,
                    })
                  }
                  className="rounded-lg border border-[#1C1B18] bg-[#FFFDF9] p-3 text-[#1C1B18] placeholder-[#5C5A54] focus:outline-none"
                />

                <input
                  required
                  type="number"
                  min="0.01"
                  step="0.01"
                  placeholder="Price"
                  value={newService.price}
                  onChange={(e) =>
                    setNewService({
                      ...newService,
                      price: e.target.value,
                    })
                  }
                  className="rounded-lg border border-[#1C1B18] bg-[#FFFDF9] p-3 text-[#1C1B18] placeholder-[#5C5A54] focus:outline-none"
                />

                <select
                  value={newService.unit}
                  onChange={(e) =>
                    setNewService({
                      ...newService,
                      unit: e.target.value,
                    })
                  }
                  className="rounded-lg border border-[#1C1B18] bg-[#FFFDF9] p-3 text-[#1C1B18] focus:outline-none"
                >
                  <option value="kg">Per Kilogram</option>
                  <option value="piece">Per Piece</option>
                  <option value="load">Per Load</option>
                </select>

              </div>

              <div className="mt-4 flex gap-3">

                <button
                  type="submit"
                  className="rounded-lg border-2 border-[#1C1B18] bg-[#0F766E] px-5 py-2 font-semibold text-[#FFFDF9] shadow-[2px_2px_0_0_#1C1B18] transition-colors hover:bg-[#115E59]"
                >
                  {editingId ? "Update Service" : "Save Service"}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setShowForm(false);
                    setEditingId(null);
                  }}
                  className="rounded-lg border-2 border-[#1C1B18] bg-[#EAE6DC] px-5 py-2 font-semibold text-[#1C1B18] transition-colors hover:bg-[#DDD7C8]"
                >
                  Cancel
                </button>

              </div>

            </form>
          )}

          <div className="overflow-x-auto">

            <table className="w-full text-left">

              <thead className="sticky top-0 z-10 bg-[#EAE6DC] text-[#5C5A54] shadow-[inset_0_-1px_0_black]">
                <tr>
                  <th className="p-4">Service ID</th>
                  <th className="p-4">Service Name</th>
                  <th className="p-4">Price</th>
                  <th className="p-4">Unit</th>
                  <th className="p-4">Status</th>
                  <th className="p-4">Actions</th>
                </tr>
              </thead>

              <tbody>

                {services.map((service) => (
                  <tr
                    key={service.id}
                    className="border-b border-[#D6D3CD] transition-colors hover:bg-[#F9F6EE]"
                  >
                    <td className="p-4">{service.id}</td>

                    <td className="p-4 font-medium">
                      {service.name}
                    </td>

                    <td className="p-4">
                      ₱{Number(service.price).toFixed(2)}
                    </td>

                    <td className="p-4">
                      Per {service.unit}
                    </td>

                    <td className="p-4">
                      <span
                        className={`rounded-sm border px-2.5 py-1 text-xs font-semibold ${
                          service.status === "Active"
                            ? "border-[#0F766E] bg-[#E6F4F1] text-[#0F766E]"
                            : "border-[#D6D3CD] bg-[#EAE6DC] text-[#5C5A54]"
                        }`}
                      >
                        {service.status}
                      </span>
                    </td>

                    <td className="p-4">
                      <div className="flex flex-wrap gap-2">

                        <button
                          onClick={() => handleEdit(service)}
                          className="rounded-lg border border-[#1C1B18] bg-[#0F766E] px-3 py-2 text-sm font-medium text-[#FFFDF9] transition-colors hover:bg-[#115E59]"
                        >
                          Edit
                        </button>

                        <button
                          onClick={() => handleToggleStatus(service.id)}
                          className="rounded-lg border border-[#1C1B18] bg-[#EAB308] px-3 py-2 text-sm font-medium text-[#1C1B18] transition-colors hover:bg-[#CA8A04]"
                        >
                          {service.status === "Active" ? "Deactivate" : "Activate"}
                        </button>

                        <button
                          onClick={() => handleDelete(service.id)}
                          className="rounded-lg border border-[#1C1B18] bg-[#C2410C] px-3 py-2 text-sm font-medium text-[#FFFDF9] transition-colors hover:bg-[#9A3412]"
                        >
                          Delete
                        </button>

                      </div>
                    </td>

                  </tr>
                ))}

                {services.length === 0 && (
                  <tr>
                    <td colSpan="6" className="p-4 text-center text-[#5C5A54]">
                      No services found.
                    </td>
                  </tr>
                )}

              </tbody>

            </table>

          </div>

          <p className="mt-4 text-sm text-[#5C5A54]">
            Total Services: {services.length}
          </p>

        </div>

        <div className="mt-8 rounded-lg border-2 border-[#1C1B18] bg-[#FFFDF9] p-4 text-center shadow-[2px_2px_0_0_#1C1B18]">
          <p className="text-sm text-[#5C5A54]">
            Management System © 2026. All Rights Reserved.
          </p>
        </div>

      </main>
    </div>
  );
}