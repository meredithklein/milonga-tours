// The two links this form uses:
const SHEET_URL = 'https://script.google.com/macros/s/AKfycby5iWJ17byow2mFZr3GiQYBvew35Ccz_cHXiQbXi19OnWeoYSQqRzxUZhqNYc_D6dzM/exec';      // web address of the Google script that saves sign-ups (ends in /exec)
const LONG_FORM_URL = 'https://docs.google.com/forms/d/e/1FAIpQLSc633J2Tl13vUJiK8KFfdgbSMNBNuq7lH_m_kdlQXcO9fFFxA/viewform';  // the longer August Google Form

const form = document.getElementById('sign-up');
const status = document.getElementById('form-status');
const thanks = document.getElementById('thanks');
form.addEventListener('submit', async (event) => {
  event.preventDefault();
  if (!SHEET_URL) { status.textContent = 'Preview only: this form is not connected yet, so nothing was sent.'; return; }
  const button = form.querySelector('button');
  button.disabled = true;
  status.textContent = 'Sending...';
  try {
    const reply = await fetch(SHEET_URL, { method: 'POST', body: new URLSearchParams(new FormData(form)) });
    const result = await reply.json();
    if (!result.ok) throw new Error('not saved');
    if (LONG_FORM_URL) {
      document.getElementById('long-form-link').href = LONG_FORM_URL;
      document.getElementById('long-form').hidden = false;
    }
    form.hidden = true;
    document.getElementById('form-intro').hidden = true;
    thanks.hidden = false;
    thanks.focus();
  } catch {
    status.textContent = 'Sorry, your sign-up did not go through. Please try again, or email info@milongatours.com.';
    button.disabled = false;
  }
});
