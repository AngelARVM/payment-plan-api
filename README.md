Payment Plans API – Technical Challenge

DESCRIPTION
This project implements a simple Payment Plans API as part of a technical challenge.

The API allows:
- Creating payment plans with installments
- Retrieving payment plans
- Paying installments sequentially

The solution is intentionally kept simple and in-memory, focusing on:
- Clear domain rules
- Correct validations
- Predictable behavior
- Clean and readable code

No database or external services are used.


TECH STACK
- Node.js
- TypeScript
- NestJS
- Swagger (OpenAPI)
- class-validator / class-transformer


BUSINESS RULES IMPLEMENTED
- A payment plan contains multiple installments.
- Installments are generated at plan creation time.
- Installment amounts are calculated in cents to avoid floating-point errors.
- Any remainder is added to the last installment.
- Installments must be paid in order.
- Paying an already paid installment returns 409 Conflict.
- When all installments are paid, the plan status changes to COMPLETED.
- All data is stored in memory.


API ENDPOINTS

Create Payment Plan
POST /payment-plans

Body example:
{
  "totalAmount": 1000,
  "downPayment": 200,
  "installmentsCount": 4
}


Get All Payment Plans
GET /payment-plans


Get Payment Plan by ID
GET /payment-plans/{id}


Pay Installment
POST /payment-plans/{id}/installments/{number}/pay

Rules:
- Installments must be paid sequentially.
- Paying the same installment twice returns 409 Conflict.


RUNNING THE PROJECT

Install dependencies:
npm install

Run in development mode:
npm run start:dev

The application will start on:
http://localhost:3000


API DOCUMENTATION
Swagger UI is available at:
http://localhost:3000/api


NOTES
- This project uses an in-memory repository (Map) by design.
- No authentication or persistence layer was implemented.
- The code favors clarity and correctness over over-engineering.


AUTHOR
Ángel Romero
Software Engineer
