Project Theme: On-demand Device & Home Appliance Repair Service Booking Platform.
What is the Project: FixMate is a full-stack, role-based repair service platform built with Next.js, Express, MongoDB, BetterAuth, JWT, and Stripe. Verified Technicians list the repair services they offer (smartphone screen replacement, laptop servicing, AC servicing, refrigerator, TV, washing machine, electrical wiring, etc.). Customers browse those services, send a repair request with a problem description, track the job step by step, and pay online only after the job is completed. Admins approve service listings, manage users, monitor all repair jobs, and track Stripe revenue.
Why We Should Develop the Project: In Bangladesh and worldwide, people struggle to find a trustworthy repair technician. After handing over a device, they have no idea what is happening with the job and often pay before any work is done. On the other side, skilled technicians have no structured place to show their services and manage incoming jobs. FixMate solves both problems: every job has a clear, trackable status, and payment happens only after the work is delivered.
How the System Works:
A user registers as a Customer or a Technician.
A Technician adds a repair service (with an image uploaded through ImgBB). The service stays pending until an Admin approves it.
Customers browse approved services, search/filter/sort them, open the details page, and send a Repair Request (phone, address, preferred date, problem description).
The Technician moves the job through a status pipeline: Requested → Accepted → In Progress → Completed (or Rejected). When completing, the Technician sets the final amount.
Once the job is Completed, a Pay Now button appears for the Customer. The Customer pays with Stripe, the payment is saved, and the job is marked Paid.
The Admin approves/rejects services, manages user roles, monitors all repair jobs, and sees every transaction.
