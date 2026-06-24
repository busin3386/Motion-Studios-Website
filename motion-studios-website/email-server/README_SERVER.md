# Motion Studios Email Server

This small Node.js service sends automated application notification emails using SendGrid.

Prerequisites
- Node 18+ / npm
- A SendGrid API key

Setup
1. Copy the example env file and set your keys:

   cp .env.example .env
   # edit .env and set SENDGRID_API_KEY and SENDER_EMAIL

2. Install dependencies:

   npm install

3. Start the server (development):

   npm run dev

Or start production:

   npm start

Endpoint
- POST /api/send-application — accepts JSON payload:

  {
    "fullName": "Jane Doe",
    "email": "jane@example.com",
    "role": "Animator",
    "portfolio": "https://...",
    "message": "..."
  }

The server will send an email to the site owner and a confirmation email to the applicant with an attached text file named `The information to keep in mind.txt`.

Deployment
- This can be deployed to Heroku, Render, Vercel Serverless Functions (adapt required), or any Node host. Ensure environment variables are configured.

Client-side automatic email (no server)
-------------------------------------
If you prefer not to run the server, you can use EmailJS to send emails directly from the browser (no backend required). Steps:

1. Create an EmailJS account at https://www.emailjs.com/
2. Add an email `Service` (e.g., Gmail, SMTP) in EmailJS dashboard.
3. Create a `Template` with fields matching the template params: `fullName`, `email`, `role`, `portfolio`, `message`.
4. Note your `Service ID`, `Template ID`, and `User ID` (public key).
5. In `Application.html` set the constants at the top of the file:

   const EMAILJS_USER_ID = 'your_user_id';
   const EMAILJS_SERVICE_ID = 'your_service_id';
   const EMAILJS_TEMPLATE_ID = 'your_template_id';

6. EmailJS REST API accepts attachments as base64 data URIs. The client code attempts to fetch `email-server/README_SERVER.md` and attach it to the outgoing emails if present.

Notes:
- Sending from the client exposes your public EmailJS user ID (designed for client use). Do NOT commit private SMTP passwords.
- This method avoids hosting a server but requires the EmailJS account setup.
