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

// Interactive demo map: place the origin and destination pins, then draw a route.
const pinMap = document.querySelector('#pin-map');
if (pinMap) {
  let activePin = 'origin';
  const pins = { origin: null, destination: null };
  const modeButtons = [...document.querySelectorAll('.pin-mode')];
  const markers = {
    origin: document.querySelector('#origin-marker'),
    destination: document.querySelector('#destination-marker'),
  };
  const status = document.querySelector('#pin-status');
  const coordinateReadout = document.querySelector('#pin-coordinates');
  const routeSummary = document.querySelector('#route-summary');
  const routeDistance = document.querySelector('#route-distance');
  const path = document.querySelector('#pin-route-path');

  function selectPin(type) {
    activePin = type;
    modeButtons.forEach((button) => {
      const selected = button.dataset.pin === type;
      button.classList.toggle('active', selected);
      button.setAttribute('aria-pressed', String(selected));
    });
    status.textContent = `เลือก${type === 'origin' ? 'ต้นทาง' : 'ปลายทาง'} แล้วแตะตำแหน่งบนแผนที่`;
  }

  function renderPins() {
    for (const type of ['origin', 'destination']) {
      const point = pins[type];
      const marker = markers[type];
      marker.hidden = !point;
      if (point) {
        marker.style.left = `${point.x}%`;
        marker.style.top = `${point.y}%`;
      }
      const dot = document.querySelector(type === 'origin' ? '#pin-origin-dot' : '#pin-destination-dot');
      if (point) {
        dot.setAttribute('cx', String(point.x * 5));
        dot.setAttribute('cy', String(point.y * 3));
      }
    }

    if (pins.origin && pins.destination) {
      const a = pins.origin;
      const b = pins.destination;
      const distance = Math.round(Math.hypot((b.x - a.x) * 1.1, (b.y - a.y) * 1.35) * 0.42 * 10) / 10;
      path.setAttribute('d', `M ${a.x * 5} ${a.y * 3} Q ${(a.x + b.x) * 2.5} ${Math.min(a.y, b.y) * 3 - 38} ${b.x * 5} ${b.y * 3}`);
      coordinateReadout.textContent = `ต้นทาง ${a.x.toFixed(1)}%, ${a.y.toFixed(1)}% → ปลายทาง ${b.x.toFixed(1)}%, ${b.y.toFixed(1)}%`;
      routeSummary.textContent = 'ปักหมุดครบแล้ว · พร้อมวางแผนบิน';
      routeDistance.textContent = `ประมาณ ${distance} กม.`;
      status.textContent = 'เส้นทางพร้อมแล้ว เลือกหมุดเพื่อย้ายตำแหน่ง';
    } else {
      path.setAttribute('d', '');
      const point = pins.origin || pins.destination;
      coordinateReadout.textContent = point ? `${pins.origin ? 'ต้นทาง' : 'ปลายทาง'} ${point.x.toFixed(1)}%, ${point.y.toFixed(1)}%` : 'ยังไม่ได้เลือกตำแหน่ง';
      routeSummary.textContent = 'ปักหมุดให้ครบเพื่อดูเส้นทาง';
      routeDistance.textContent = '—';
    }
  }

  modeButtons.forEach((button) => button.addEventListener('click', () => selectPin(button.dataset.pin)));
  pinMap.addEventListener('click', (event) => {
    if (event.target.closest('.pin-marker')) return;
    const bounds = pinMap.getBoundingClientRect();
    pins[activePin] = {
      x: Math.max(4, Math.min(96, ((event.clientX - bounds.left) / bounds.width) * 100)),
      y: Math.max(8, Math.min(92, ((event.clientY - bounds.top) / bounds.height) * 100)),
    };
    renderPins();
    if (!pins.origin || !pins.destination) selectPin(pins.origin ? 'destination' : 'origin');
  });
  document.querySelector('.pin-clear').addEventListener('click', () => {
    pins.origin = null;
    pins.destination = null;
    renderPins();
    selectPin('origin');
  });
}
