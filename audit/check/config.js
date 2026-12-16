/* The Audit, Look E. This is the only file to edit.

   1. The details form before the result. Make a free access key at https://web3forms.com with the email address that
      should receive the details, and put it between the quotes after accessKey. With no key the form runs in test mode:
      it says so on the page and sends nothing.
      sendResult: true also sends the percent and the four areas. If you set it to false, change the line under the
      button of the form ("we receive it with your result") in audit/check/index.html and check/end/index.html.

   2. The CRM.
   Put the address of the CRM's web form between the quotes after endpoint. Until then the page still works:
   the visitor's tap opens WhatsApp to 780-209-1000 with the result written in. */
window.AUDIT_LEADS = {
  accessKey: "84066087-32de-47e0-a697-7dd0b1f350af",
  sendResult: true,
  required: false   /* true: name, company, email and phone must all be filled in before the result */
};
window.AUDIT_CRM = {
  endpoint: "",
  /* "form" sends like a normal web form (most CRMs). Use "json" only if the CRM asks for JSON. */
  as: "form",
  /* The CRM's own names for the three fields the page sends. Change the right side only. */
  names: { phone: "Phone", email: "Email", result: "Description" },
  /* Hidden fields the CRM's form code carries, copied exactly as they are, for example "Last Name": "Audit visitor". */
  fixed: {}
};
