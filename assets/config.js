// Your details for every page of the site. Edit only this file to change them.
window.COURSE = {
  faculty: "Dr. K. Revathi",
  designation: "Associate Professor, Department of Information Technology",
  college: "SRM Valliammai Engineering College",
  email: "neyadharshini@gmail.com",
  exitTicketLink: ""   // paste the Google Form link between the quotes
};
document.addEventListener("DOMContentLoaded", () => {
  document.querySelectorAll("[data-c]").forEach(e => { e.textContent = window.COURSE[e.dataset.c] || ""; });
  document.querySelectorAll("[data-form]").forEach(e => {
    if (window.COURSE.exitTicketLink) e.href = window.COURSE.exitTicketLink; else e.hidden = true;
  });
});
