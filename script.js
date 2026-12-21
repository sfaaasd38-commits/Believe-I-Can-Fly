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

// Real map pin planner: locations use latitude/longitude on OpenStreetMap.
const pinMap = document.querySelector('#pin-map');
if (pinMap) {
  let activePin = 'origin';
  const pins = { origin: null, destination: null };
  const map = L.map(pinMap, { scrollWheelZoom: false }).setView([13.7367, 100.5231], 13);
  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 19,
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">OpenStreetMap</a> contributors',
  }).addTo(map);
  const markerLayers = { origin: null, destination: null };
  let routeLayer = null;
  const modeButtons = [...document.querySelectorAll('.pin-mode')];
  const status = document.querySelector('#pin-status');
  const coordinateReadout = document.querySelector('#pin-coordinates');
  const routeSummary = document.querySelector('#route-tooltip');
  const routeDistance = document.querySelector('#route-distance');
  const addressInputs = {
    origin: document.querySelector('#origin-address'),
    destination: document.querySelector('#destination-address'),
  };

  function formatPoint(point) {
    return `${point.lat.toFixed(5)}, ${point.lng.toFixed(5)}`;
  }

  function selectPin(type) {
    activePin = type;
    modeButtons.forEach((button) => {
      const selected = button.dataset.pin === type;
      button.classList.toggle('active', selected);
      button.setAttribute('aria-pressed', String(selected));
    });
    status.textContent = `เลือก${type === 'origin' ? 'จุดรับของ' : 'จุดส่งของ'} แล้วแตะตำแหน่งจริงบนแผนที่`;
  }

  function renderPins() {
    for (const type of ['origin', 'destination']) {
      const point = pins[type];
      if (point) {
        const title = `${type === 'origin' ? 'จุดรับของ' : 'จุดส่งของ'}: ${addressInputs[type].value.trim() || formatPoint(point)}`;
        if (!markerLayers[type]) {
          markerLayers[type] = L.marker(point, { draggable: true, title, alt: title }).addTo(map);
          markerLayers[type].on('dragend', (event) => {
            pins[type] = event.target.getLatLng();
            renderPins();
          });
        } else {
          markerLayers[type].setLatLng(point);
          markerLayers[type].options.title = title;
          markerLayers[type].options.alt = title;
        }
        markerLayers[type].bindPopup(`<strong>${type === 'origin' ? 'จุดรับของ' : 'จุดส่งของ'}</strong><br>${formatPoint(point)}`);
      } else if (markerLayers[type]) {
        map.removeLayer(markerLayers[type]);
        markerLayers[type] = null;
      }
    }

    if (pins.origin && pins.destination) {
      const a = pins.origin;
      const b = pins.destination;
      const distance = map.distance(a, b) / 1000;
      if (routeLayer) map.removeLayer(routeLayer);
      routeLayer = L.polyline([a, b], { color: '#537b31', weight: 4, dashArray: '9 8' }).addTo(map);
      const originName = addressInputs.origin.value.trim() || formatPoint(a);
      const destinationName = addressInputs.destination.value.trim() || formatPoint(b);
      coordinateReadout.textContent = `${originName} → ${destinationName}`;
      routeSummary.textContent = `ระยะเส้นตรง ${distance.toFixed(2)} กม. · เส้นทางบินจริงอาจต่างออกไป`;
      routeDistance.textContent = `${distance.toFixed(2)} กม.`;
      status.textContent = 'ปักหมุดครบแล้ว · ลากหมุดเพื่อปรับตำแหน่งได้';
      map.fitBounds(routeLayer.getBounds().pad(0.2), { maxZoom: 16 });
    } else {
      const point = pins.origin || pins.destination;
      if (routeLayer) {
        map.removeLayer(routeLayer);
        routeLayer = null;
      }
      coordinateReadout.textContent = point ? `${pins.origin ? 'จุดรับ' : 'จุดส่ง'} ${formatPoint(point)}` : 'ยังไม่ได้เลือกตำแหน่ง';
      routeSummary.textContent = 'ปักหมุดจุดรับและจุดส่งเพื่อดูเส้นทาง';
      routeDistance.textContent = '—';
    }
  }

  modeButtons.forEach((button) => button.addEventListener('click', () => selectPin(button.dataset.pin)));
  map.on('click', (event) => {
    pins[activePin] = event.latlng;
    renderPins();
    if (!pins.origin || !pins.destination) selectPin(pins.origin ? 'destination' : 'origin');
  });
  Object.values(addressInputs).forEach((input) => input.addEventListener('input', renderPins));
  document.querySelector('.pin-clear').addEventListener('click', () => {
    pins.origin = null;
    pins.destination = null;
    Object.values(addressInputs).forEach((input) => { input.value = ''; });
    renderPins();
    selectPin('origin');
  });
  window.addEventListener('resize', () => map.invalidateSize());
}
