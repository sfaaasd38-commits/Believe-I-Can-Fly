const menuToggle = document.querySelector('.menu-toggle');
const navLinks = document.querySelector('.nav-links');

menuToggle.addEventListener('click', () => {
  const isOpen = navLinks.classList.toggle('open');
  menuToggle.setAttribute('aria-expanded', String(isOpen));
});

navLinks.querySelectorAll('a').forEach((link) => {
  link.addEventListener('click', () => {
    navLinks.classList.remove('open');
    menuToggle.setAttribute('aria-expanded', 'false');
  });
});

const trackForm = document.querySelector('#track-form');
trackForm.addEventListener('submit', (event) => {
  event.preventDefault();
  const trackingId = document.querySelector('#tracking-id').value.trim();
  const message = document.querySelector('#track-message');
  if (!trackingId) {
    message.textContent = 'กรุณากรอกหมายเลขติดตามพัสดุ';
    message.style.color = '#f0c48f';
    return;
  }
  message.textContent = `พบพัสดุ ${trackingId.toUpperCase()} · กำลังบินไปยังปลายทาง คาดว่าจะถึงใน 12 นาที`;
  message.style.color = '#c5e89a';
});

const bookingForm = document.querySelector('#booking-form');
bookingForm.addEventListener('submit', (event) => {
  event.preventDefault();
  const phone = document.querySelector('#booking-phone');
  const message = document.querySelector('#booking-message');
  if (!phone.checkValidity()) {
    phone.reportValidity();
    return;
  }
  message.textContent = 'รับข้อมูลแล้ว! ทีม SKYDROP จะติดต่อกลับเพื่อเปิดสิทธิ์ส่งฟรี';
  phone.value = '';
});

document.querySelectorAll('a[href^="#"]').forEach((link) => {
  link.addEventListener('click', (event) => {
    const target = document.querySelector(link.getAttribute('href'));
    if (target) {
      event.preventDefault();
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      history.replaceState(null, '', link.getAttribute('href'));
    }
  });
});
