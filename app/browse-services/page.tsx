import { redirect } from "next/navigation";

// The public services page lives at /services.
// Keep this old URL working so any existing links do not break.
export default function BrowseServicesPage() {
  redirect("/services");
}
